import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import * as jwksRsa from 'jwks-rsa';
import { ApiTokenScope } from '../../prisma/generated/client.js';
import { UsersService } from '../users/users.service.js';
import { resolveAuthIssuer, resolveJwksUri } from '../config/jwks.js';

export type AuthTokenPayload = {
    sub: string;
    username?: string;
    // RFC 9068 scope string of tokens from the OpenID Provider ("calendar.read calendar.write").
    scope?: string;
    // Legacy Auth access token claims.
    type?: string;
    iss?: string;
    aud?: string | string[];
    exp?: number;
    scopes?: { calendar?: boolean };
};

// The `aud` (and `scopes` key) Legacy Auth uses for this app.
const CALENDAR_AUDIENCE = 'calendar';
// The OpenID Provider's scope for reading the calendar; every calendar grant includes it.
const CALENDAR_READ_SCOPE = 'calendar.read';

/** Reads the header of the same bearer token Passport has already verified. */
export function tokenType(rawToken: string | null): string | undefined {
    return rawToken ? jwt.decode(rawToken, { complete: true })?.header.typ : undefined;
}

export type AuthIdentity = {
    userId: number;
    username: string;
    isAdmin: boolean;
    tokenScope: ApiTokenScope;
};

/**
 * Single identity resolution path for HTTP and Socket.IO. It
 * owns token verification (ES256 against Legacy Auth's JWKS) and the local
 * account lookup. A token is accepted only when Legacy Auth issued it for the
 * calendar and grants access to it.
 */
@Injectable()
export class AuthIdentityService {
    private readonly jwksClient: jwksRsa.JwksClient;
    private readonly authIssuer: string;

    constructor(
        @Inject(ConfigService) private readonly configService: ConfigService,
        @Inject(UsersService) private readonly usersService: UsersService
    ) {
        this.jwksClient = new jwksRsa.JwksClient({
            cache: true,
            rateLimit: true,
            jwksRequestsPerMinute: 10,
            jwksUri: resolveJwksUri(this.configService)
        });
        this.authIssuer = resolveAuthIssuer(this.configService);
    }

    async resolveToken(token: string): Promise<AuthIdentity | null> {
        const key = await this.getVerificationKey(token);
        const { header, payload } = jwt.verify(token, key, { algorithms: ['ES256'], complete: true });
        if (typeof payload === 'string') return null;
        return this.resolvePayload(payload as AuthTokenPayload, header.typ);
    }

    /** Maps an ES256-verified Calendar token to an account and its delegated scope. */
    async resolvePayload(payload: AuthTokenPayload, type: string | undefined): Promise<AuthIdentity | null> {
        const username = typeof payload.username === 'string' ? payload.username.trim() : '';
        const tokenScope = this.calendarScope(payload, type);
        if (!username || typeof payload.sub !== 'string' || !payload.sub || !tokenScope) {
            return null;
        }

        const user = await this.usersService.syncFromAuth({ authId: payload.sub, username });
        if (!user) return null;

        return {
            userId: user.id,
            username: user.username,
            isAdmin: user.isAdmin,
            tokenScope
        };
    }

    private calendarScope(payload: AuthTokenPayload, type: string | undefined): ApiTokenScope | null {
        const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
        if (
            payload.iss !== this.authIssuer ||
            !audiences.includes(CALENDAR_AUDIENCE) ||
            !Number.isFinite(payload.exp)
        ) {
            return null;
        }

        const header = type?.toLowerCase();
        if (header === 'at+jwt' || header === 'application/at+jwt') {
            const scopes = typeof payload.scope === 'string' ? payload.scope.split(' ') : [];
            if (!scopes.includes(CALENDAR_READ_SCOPE)) return null;
            return scopes.includes('calendar.write') ? ApiTokenScope.write : ApiTokenScope.read;
        }

        // Password-login tokens predate read/write delegation and had full access.
        if (header === 'jwt' && payload.type === 'access' && payload.scopes?.calendar === true) {
            return ApiTokenScope.write;
        }
        return null;
    }

    /**
     * Resolve the key used to verify a token. Passport and the gateway both call
     * this so algorithm handling and JWKS lookups cannot drift.
     */
    async getVerificationKey(rawToken: string): Promise<string | Buffer> {
        const decoded = jwt.decode(rawToken, { complete: true }) as {
            header?: { alg?: string; kid?: string };
        } | null;
        const algorithm = decoded?.header?.alg;

        if (algorithm !== 'ES256') {
            throw new Error('Unsupported token algorithm');
        }

        const kid = decoded?.header?.kid;
        if (!kid) {
            throw new Error('Missing token key id');
        }

        const signingKey = await this.jwksClient.getSigningKey(kid);
        return signingKey.getPublicKey();
    }
}
