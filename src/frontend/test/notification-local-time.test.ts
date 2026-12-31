import { describe, expect, test } from 'bun:test';
import { localizeNotificationBody } from '../src/utils/notifications';

describe('event notification local times', () => {
    test('converts each changed time using the device timezone', () => {
        const format = (iso: string) =>
            new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
        const body =
            'Event "Dinner" has been updated: starts at 2026-12-01 18:30 UTC; ends at 2026-12-01 20:00 UTC; RSVP deadline is 2026-11-30 12:00 UTC.';
        expect(localizeNotificationBody('EVENT_UPDATED', body)).toBe(
            `Event "Dinner" has been updated: starts at ${format('2026-12-01T18:30:00Z')}; ends at ${format('2026-12-01T20:00:00Z')}; RSVP deadline is ${format('2026-11-30T12:00:00Z')}.`
        );
    });

    test('leaves other notification types and invalid timestamps alone', () => {
        const body = 'starts at 2026-99-01 18:30 UTC';
        expect(localizeNotificationBody('EVENT_UPDATED', body)).toBe(body);
        expect(localizeNotificationBody('CHAT_NEW_MESSAGE', 'starts at 2026-12-01 18:30 UTC')).toBe(
            'starts at 2026-12-01 18:30 UTC'
        );
    });
});
