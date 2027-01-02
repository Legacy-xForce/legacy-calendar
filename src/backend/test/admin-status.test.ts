import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { createUser, http, startTestApp, type TestApp, type TestUser } from './helpers.js';

describe('admin access changes', () => {
    let app: TestApp;
    let admin: TestUser;
    let user: TestUser;

    beforeAll(async () => {
        app = await startTestApp();
        admin = await createUser(app, 'admin', { admin: true });
        user = await createUser(app, 'member');
    }, 120_000);

    afterAll(async () => {
        await app.close();
    });

    test('persists access changes and applies them to subsequent requests', async () => {
        const path = `/users/${user.id}`;
        expect(
            (await http(app, 'POST', '/features', { bearer: user.token, body: { name: 'Test', emoji: '🎤' } })).status
        ).toBe(403);

        const granted = await http<{ isAdmin: boolean }>(app, 'PATCH', path, {
            bearer: admin.token,
            body: { isAdmin: true }
        });
        expect(granted.status).toBe(200);
        expect(granted.body.isAdmin).toBe(true);
        expect(
            (await http(app, 'POST', '/features', { bearer: user.token, body: { name: 'Test', emoji: '🎤' } })).status
        ).toBe(201);

        expect((await http(app, 'PATCH', path, { bearer: admin.token, body: { isAdmin: 'false' } })).status).toBe(400);
        const revoked = await http<{ isAdmin: boolean }>(app, 'PATCH', path, {
            bearer: admin.token,
            body: { isAdmin: false }
        });
        expect(revoked.status).toBe(200);
        expect(revoked.body.isAdmin).toBe(false);
        expect(
            (await http(app, 'POST', '/features', { bearer: user.token, body: { name: 'Other', emoji: '🎶' } })).status
        ).toBe(403);
    });
});
