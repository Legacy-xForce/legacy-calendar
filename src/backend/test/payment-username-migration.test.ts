import { describe, expect, test } from 'bun:test';
import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('store_payment_usernames migration', () => {
    test('reduces existing PayPal/Revolut links to their handle', async () => {
        const db = await PGlite.create();
        const dir = join(import.meta.dir, '..', 'prisma', 'migrations');
        const names = readdirSync(dir)
            .filter((entry) => !entry.startsWith('.') && entry !== 'migration_lock.toml')
            .sort();
        const target = names.indexOf('20261208120000_store_payment_usernames');
        expect(target).toBeGreaterThan(0);

        const run = (name: string) => db.exec(readFileSync(join(dir, name, 'migration.sql'), 'utf8'));
        for (const name of names.slice(0, target)) await run(name);

        await db.exec(`
            INSERT INTO "User" ("username", "paypalLink", "revolutLink") VALUES
                ('alice', 'https://paypal.me/Alice', NULL),
                ('bob', 'paypal.me/bob/12.50EUR', 'revolut.me/bob?amount=1250EUR'),
                ('carol', 'https://www.paypal.me/carol/', 'https://www.revolut.me/carol/'),
                ('dave', '', 'dave'),
                ('erin', NULL, 'https://revolut.me/Erin?amount=1EUR');
        `);

        await run(names[target]);

        const migrated = await db.query<{
            username: string;
            paypalUsername: string | null;
            revolutUsername: string | null;
        }>(`SELECT "username", "paypalUsername", "revolutUsername" FROM "User" ORDER BY "id"`);

        expect(migrated.rows).toEqual([
            { username: 'alice', paypalUsername: 'Alice', revolutUsername: null },
            { username: 'bob', paypalUsername: 'bob', revolutUsername: 'bob' },
            { username: 'carol', paypalUsername: 'carol', revolutUsername: 'carol' },
            { username: 'dave', paypalUsername: null, revolutUsername: 'dave' },
            { username: 'erin', paypalUsername: null, revolutUsername: 'Erin' }
        ]);

        await db.close();
    });
});
