import { describe, it, expect, vi, afterEach } from 'vitest';
import { buildRewardSwapAction, canSwapRewards, fetchRewardWaxBalance, validateRewardQuote } from '@/lib/rewardSwap';

afterEach(() => vi.unstubAllGlobals());
describe('reward conversion rules', () => {
  it('disables swaps below 50 WAX, including the smallest unit below', () => {
    expect(canSwapRewards('49.99999999 WAX', 'xcheeseliqst')).toBe(false);
  });
  it('enables swaps at exactly 50 WAX and above for the operator', () => {
    expect(canSwapRewards('50.00000000 WAX', 'xcheeseliqst')).toBe(true);
    expect(canSwapRewards('51.00000000 WAX', 'xcheeseliqst')).toBe(true);
  });
  it('never enables visitors or unknown balances', () => {
    expect(canSwapRewards('100.00000000 WAX', 'tester.wam')).toBe(false);
    expect(canSwapRewards('100.00000000 WAX', null)).toBe(false);
    expect(canSwapRewards(undefined, 'xcheeseliqst')).toBe(false);
  });
  it('preserves all eight WAX decimals and the connected operator permission', () => {
    expect(buildRewardSwapAction('50.15769407 WAX', '35.1499 CHEESE', 'xcheeseliqst', 'swapper')).toMatchObject({ authorization: [{ actor: 'xcheeseliqst', permission: 'swapper' }], data: { wax_to_swap: '50.15769407 WAX', min_cheese_out: '35.1499 CHEESE' } });
  });
  it('rejects a zero floor and a below-threshold action', () => {
    expect(() => buildRewardSwapAction('50.00000000 WAX', '0.0000 CHEESE', 'xcheeseliqst', 'active')).toThrow();
    expect(() => buildRewardSwapAction('49.99999999 WAX', '35.1499 CHEESE', 'xcheeseliqst', 'active')).toThrow();
  });
  it('accepts the configured direct pool with a positive 1% floor only', () => {
    expect(validateRewardQuote({ route: [1252], output: '35.5014', minReceived: '35.1499' }, 1252).minimum).toBe('35.1499 CHEESE');
    expect(() => validateRewardQuote({ route: [1252], output: '35.5014', minReceived: '0.0001' }, 1252)).toThrow();
    expect(() => validateRewardQuote({ route: [1253], output: '35.5014', minReceived: '35.1499' }, 1252)).toThrow();
  });
  it('falls back after an RPC failure and does not report an outage as zero', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ ok: true, json: async () => ['5.15769407 WAX'] }));
    expect(await fetchRewardWaxBalance()).toBe('5.15769407 WAX');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(fetchRewardWaxBalance()).rejects.toThrow('unavailable');
  });
});