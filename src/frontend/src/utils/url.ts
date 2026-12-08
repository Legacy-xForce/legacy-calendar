/** Whether a location string is an absolute http(s) URL (i.e. an online meeting). */
export function isOnlineLocation(location?: string | null): boolean {
    return /^https?:\/\//i.test(location ?? '');
}

/** Stored links may be bare (`example.com/foo`); make them absolute for `href`. */
export function toAbsoluteUrl(value: string): string {
    return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
