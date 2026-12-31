import { NotificationCode, type NotificationSettings } from '../types/Notification';

const knownCodes = new Set(Object.values(NotificationCode));

/** Localize the UTC timestamps included in event update messages on the receiving device. */
export function localizeNotificationBody(type: string | undefined, body: string): string {
    if (type !== NotificationCode.EVENT_UPDATED) return body;

    return body.replace(
        /(starts at |ends at |RSVP deadline is )(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) UTC/g,
        (match, prefix: string, date: string, time: string) => {
            const instant = new Date(`${date}T${time}:00Z`);
            if (Number.isNaN(instant.getTime())) return match;
            return `${prefix}${new Intl.DateTimeFormat(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short'
            }).format(instant)}`;
        }
    );
}

export function isKnownNotificationCode(value: unknown): value is NotificationCode {
    return typeof value === 'string' && knownCodes.has(value as NotificationCode);
}

export function shouldSuppressNotification(type: string | undefined, settings: NotificationSettings): boolean {
    if (!isKnownNotificationCode(type)) {
        return false;
    }

    return settings[type] === false;
}

export function resolveNotificationRoute(type: string | undefined, eventId: string | undefined): string {
    const trimmedEventId = eventId?.trim();

    if (!trimmedEventId) {
        return '/';
    }

    if (type === 'CHAT_NEW_MESSAGE') {
        return `/event/${encodeURIComponent(trimmedEventId)}/chat`;
    }

    if (isKnownNotificationCode(type)) {
        return `/event/${encodeURIComponent(trimmedEventId)}`;
    }

    return '/';
}
