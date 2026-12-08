export type PaymentProvider = 'paypal' | 'revolut';

const PROVIDER_HOSTS: Record<PaymentProvider, RegExp> = {
    paypal: /^(?:https?:\/\/)?(?:www\.)?paypal\.me(?:\/|[?#]|$)/i,
    revolut: /^(?:https?:\/\/)?(?:www\.)?revolut\.me(?:\/|[?#]|$)/i
};

/**
 * Accepts a bare handle or a pasted profile URL and returns just the handle.
 * Anything after the first path/query segment (e.g. an amount) is dropped.
 */
export function normalizePaymentUsername(value: string, provider: PaymentProvider): string {
    const trimmed = value.trim();
    const withoutHost = trimmed.replace(PROVIDER_HOSTS[provider], '');
    // Keep a pasted URL for another provider intact so the backend rejects it
    // instead of silently storing its hostname as the handle.
    if (withoutHost === trimmed && /[/?#]/.test(trimmed)) {
        return trimmed;
    }

    return withoutHost.replace(/^@+/, '').split(/[/?#]/)[0] ?? '';
}

/** PayPal.Me pre-fills the amount as a major-unit decimal plus currency code. */
export function buildPaypalMeUrl(username: string | null | undefined, amount?: number | null): string {
    const handle = username ? normalizePaymentUsername(username, 'paypal') : '';
    if (!handle) return '';

    const url = `https://paypal.me/${encodeURIComponent(handle)}`;
    return amount && amount > 0 ? `${url}/${amount.toFixed(2)}EUR` : url;
}

/** Revolut.Me expects the amount in minor units (cents) followed by the currency code. */
export function buildRevolutMeUrl(username: string | null | undefined, amount?: number | null): string {
    const handle = username ? normalizePaymentUsername(username, 'revolut') : '';
    if (!handle) return '';

    const url = `https://revolut.me/${encodeURIComponent(handle)}`;
    return amount && amount > 0 ? `${url}?amount=${Math.round(amount * 100)}EUR` : url;
}
