import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import jwt from 'jsonwebtoken';
import type { RideDraftDto } from '../src/events/dto/ride-draft.dto.js';
import {
    createUser,
    http,
    signSessionToken,
    startTestApp,
    TEST_ADDRESS,
    TEST_AUTH_ISSUER,
    type TestApp
} from './helpers.js';

function freshIdentity(label: string): { authId: string; username: string } {
    const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const username = `${label}${suffix}`.slice(0, 30);
    return { authId: `auth-${username}`, username };
}

describe('Legacy Auth token checks', () => {
    let app: TestApp;

    beforeAll(async () => {
        app = await startTestApp();
    }, 120_000);

    afterAll(async () => {
        await app.close();
    });

    async function profileStatus(token: string): Promise<number> {
        const response = await http(app, 'POST', '/auth/profile', { bearer: token });
        return response.status;
    }

    test('accepts a calendar access token', async () => {
        const { authId, username } = freshIdentity('ok');
        expect(await profileStatus(signSessionToken(authId, username))).toBe(201);
    });

    test('links a legacy mixed-case account instead of creating a duplicate', async () => {
        const { authId, username } = freshIdentity('legacy');
        const localUsername = `${username[0].toUpperCase()}${username.slice(1)}`;
        const local = await app.prisma.user.create({
            data: { username: localUsername }
        });

        const response = await http<{ id: number; username: string }>(app, 'POST', '/auth/profile', {
            bearer: signSessionToken(authId, username)
        });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ id: local.id, username: localUsername });

        const linked = await app.prisma.user.findUnique({ where: { id: local.id } });
        expect(linked?.authId).toBe(authId);
        expect(
            await app.prisma.user.count({
                where: { username: { equals: username, mode: 'insensitive' } }
            })
        ).toBe(1);
    });

    test('rejects an account without the calendar scope', async () => {
        const { authId, username } = freshIdentity('noscope');
        const token = signSessionToken(authId, username, '1h', { scopes: { calendar: false, tracker: true } });
        expect(await profileStatus(token)).toBe(401);
    });

    test('rejects a token issued for another app', async () => {
        const { authId, username } = freshIdentity('tracker');
        const token = signSessionToken(authId, username, '1h', { aud: ['tracker'] });
        expect(await profileStatus(token)).toBe(401);
    });

    test('rejects a token without an audience', async () => {
        const { authId, username } = freshIdentity('noaud');
        const token = signSessionToken(authId, username, '1h', { aud: undefined });
        expect(await profileStatus(token)).toBe(401);
    });

    test('rejects a token from another issuer', async () => {
        const { authId, username } = freshIdentity('iss');
        const token = signSessionToken(authId, username, '1h', { iss: 'https://elsewhere.invalid' });
        expect(await profileStatus(token)).toBe(401);
    });

    test('rejects a refresh token', async () => {
        const { authId, username } = freshIdentity('refresh');
        const token = signSessionToken(authId, username, '1h', { type: 'refresh' });
        expect(await profileStatus(token)).toBe(401);
    });

    test('rejects an HS256 token, whatever it claims', async () => {
        const { authId, username } = freshIdentity('hs');
        const token = jwt.sign(
            { sub: authId, username, type: 'access', iss: TEST_AUTH_ISSUER, aud: ['calendar'], scope: 'calendar.read' },
            'any-shared-secret',
            { algorithm: 'HS256' }
        );
        expect(await profileStatus(token)).toBe(401);
    });

    test('accepts an OIDC Calendar token without legacy claims and enforces its read-only scope', async () => {
        const { authId, username } = freshIdentity('op');
        const bearer = signSessionToken(
            authId,
            username,
            '1h',
            {
                type: undefined,
                scopes: undefined,
                scope: 'calendar.read',
                client_id: 'tracker-spa',
                aud: 'calendar'
            },
            'at+jwt'
        );
        expect(await profileStatus(bearer)).toBe(201);
        const events = await http(app, 'GET', '/events?start=2026-04-01T00:00:00.000Z&end=2026-05-01T00:00:00.000Z', {
            bearer
        });
        expect(events.status).toBe(200);
        expect(
            (
                await http(app, 'POST', '/api-tokens', {
                    bearer,
                    body: { scope: 'write', name: 'Write token' }
                })
            ).status
        ).toBe(403);
    });

    test('a Tracker calendar.read token loads both legs of a real event ride draft', async () => {
        const host = await createUser(app, 'ridehost');
        const driver = await createUser(app, 'ridedriver');
        const passenger = await createUser(app, 'ridepassenger');
        const created = await http<{ id: number }>(app, 'POST', '/events', {
            bearer: host.token,
            body: {
                title: 'Calendar dinner',
                startTime: new Date(Date.now() + 86_400_000).toISOString(),
                participants: [driver.id, passenger.id],
                isPrivate: true,
                ...TEST_ADDRESS
            }
        });
        expect(created.status).toBe(201);
        const eventPath = `/events/${created.body.id}`;
        const readToken = (aud: 'calendar' | 'tracker') =>
            signSessionToken(
                driver.authId,
                driver.username,
                '1h',
                {
                    type: undefined,
                    scopes: undefined,
                    scope: 'calendar.read',
                    client_id: 'tracker-mobile',
                    aud
                },
                'at+jwt'
            );
        const outboundPath = `${eventPath}/ride-draft?leg=outbound`;

        expect((await http(app, 'GET', outboundPath, { bearer: readToken('calendar') })).status).toBe(403);
        expect(
            (
                await http(app, 'POST', `${eventPath}/join`, {
                    bearer: driver.token,
                    body: { transportMode: 'DRIVER', vehicleSeatsOutbound: 4, vehicleSeatsReturn: 2 }
                })
            ).status
        ).toBe(201);
        expect(
            (
                await http(app, 'POST', `${eventPath}/join`, {
                    bearer: passenger.token,
                    body: { transportMode: 'NEEDS_RIDE' }
                })
            ).status
        ).toBe(201);
        expect(
            (
                await http(app, 'POST', `${eventPath}/assign-ride`, {
                    bearer: host.token,
                    body: { driverId: driver.id, passengerId: passenger.id, direction: 'OUTBOUND' }
                })
            ).status
        ).toBe(201);

        const outbound = await http<RideDraftDto>(app, 'GET', outboundPath, { bearer: readToken('calendar') });
        const returning = await http<RideDraftDto>(app, 'GET', `${eventPath}/ride-draft?leg=return`, {
            bearer: readToken('calendar')
        });
        expect(outbound.status).toBe(200);
        expect(returning.status).toBe(200);
        expect(outbound.body.point).toEqual({
            latitude: TEST_ADDRESS.locationDetails.lat,
            longitude: TEST_ADDRESS.locationDetails.lon
        });
        expect(outbound.body.participants.find((person) => person.id === driver.id)).toMatchObject({
            authId: driver.authId,
            passengerSeats: 3
        });
        expect(returning.body.participants.find((person) => person.id === driver.id)?.passengerSeats).toBe(1);
        expect(outbound.body.participants.find((person) => person.id === passenger.id)?.driverId).toBe(driver.id);
        expect(returning.body.participants.find((person) => person.id === passenger.id)?.driverId).toBeNull();
        expect((await http(app, 'GET', outboundPath, { bearer: readToken('tracker') })).status).toBe(401);
    });

    test('rejects an OIDC token whose legacy flag conflicts with its granted scope', async () => {
        const { authId, username } = freshIdentity('opnoscope');
        const token = signSessionToken(authId, username, '1h', { scope: 'openid profile' }, 'at+jwt');
        expect(await profileStatus(token)).toBe(401);
    });
});
