import { expect, test } from 'bun:test';
import { buildPaypalMeUrl, buildRevolutMeUrl, normalizePaymentUsername } from '../src/utils/paymentLinks';

test('handles are extracted from bare values and pasted profile URLs', () => {
    expect(normalizePaymentUsername('johndoe', 'paypal')).toBe('johndoe');
    expect(normalizePaymentUsername('@johndoe', 'paypal')).toBe('johndoe');
    expect(normalizePaymentUsername('https://paypal.me/johndoe', 'paypal')).toBe('johndoe');
    expect(normalizePaymentUsername('paypal.me/johndoe/9.23EUR', 'paypal')).toBe('johndoe');
    expect(normalizePaymentUsername('https://revolut.me/johndoe?amount=923EUR', 'revolut')).toBe('johndoe');
});

test('PayPal links use the major-unit amount', () => {
    expect(buildPaypalMeUrl('johndoe')).toBe('https://paypal.me/johndoe');
    expect(buildPaypalMeUrl('johndoe', 9.23)).toBe('https://paypal.me/johndoe/9.23EUR');
    expect(buildPaypalMeUrl('johndoe', 0)).toBe('https://paypal.me/johndoe');
});

test('Revolut links use the minor-unit amount', () => {
    expect(buildRevolutMeUrl('johndoe')).toBe('https://revolut.me/johndoe');
    expect(buildRevolutMeUrl('johndoe', 9.23)).toBe('https://revolut.me/johndoe?amount=923EUR');
    expect(buildRevolutMeUrl('johndoe', 0)).toBe('https://revolut.me/johndoe');
});
