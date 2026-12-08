const PROVIDER_HOSTS = {
    paypal: /^(?:https?:\/\/)?(?:www\.)?paypal\.me(?:\/|[?#]|$)/i,
    revolut: /^(?:https?:\/\/)?(?:www\.)?revolut\.me(?:\/|[?#]|$)/i
} as const;

/**
 * Accepts a bare handle or a pasted profile URL and returns just the handle.
 * Anything after the first path/query segment (e.g. an amount) is dropped.
 */
export function normalizePaymentUsername(value: string, provider: keyof typeof PROVIDER_HOSTS): string {
    const trimmed = value.trim();
    const withoutHost = trimmed.replace(PROVIDER_HOSTS[provider], '');
    // Keep a pasted URL for another provider intact so validation rejects it
    // instead of silently storing its hostname as the handle.
    if (withoutHost === trimmed && /[/?#]/.test(trimmed)) {
        return trimmed;
    }

    return withoutHost.replace(/^@+/, '').split(/[/?#]/)[0] ?? '';
}
