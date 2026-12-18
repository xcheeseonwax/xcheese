import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  HYPERION_ENDPOINTS,
  fetchIncrementalContribution,
  sumContributionUnits,
  type HyperionAction,
} from '@/lib/cheeseDappContributors';

const SINCE = '2026-12-18T22:57:48.000Z';

function transfer(over: Partial<HyperionAction['act']['data']> & { seq?: number; at?: string; contract?: string } = {}): HyperionAction {
  const { seq = 1, at = '2026-12-19T00:00:00.000', contract = 'cheeseburger', ...data } = over;
  return {
    global_sequence: seq,
    timestamp: at,
    act: {
      name: 'transfer',
      account: contract,
      data: { from: 'ram.chz', to: 'xcheeseliqst', quantity: '12.5000 CHEESE', memo: 'CHEESERam liquidity allocation', ...data },
    },
  };
}

function respond(actions: HyperionAction[]) {
  return { ok: true, json: async () => ({ actions }) };
}

afterEach(() => vi.unstubAllGlobals());

describe('protocol contribution totals', () => {
  it('adds new transfers from the dapp to the vault exactly, to four decimals', () => {
    const actions = [transfer({ seq: 1, quantity: '0.1000 CHEESE' }), transfer({ seq: 2, quantity: '0.2000 CHEESE' }), transfer({ seq: 3, quantity: '3.6358 CHEESE' })];
    expect(sumContributionUnits(actions, 'ram.chz', SINCE)).toBe(39358);
  });

  it('counts only transfers strictly after the baseline snapshot', () => {
    const actions = [
      transfer({ seq: 1, at: '2026-12-18T22:55:00.500' }),
      transfer({ seq: 2, at: '2026-12-18T22:57:48.000' }),
      transfer({ seq: 3, at: '2026-12-18T22:57:48.500' }),
    ];
    expect(sumContributionUnits(actions, 'ram.chz', SINCE)).toBe(125000);
  });

  it('counts each on-chain transfer once even if a service repeats it', () => {
    expect(sumContributionUnits([transfer({ seq: 7 }), transfer({ seq: 7 })], 'ram.chz', SINCE)).toBe(125000);
  });

  it('ignores mints, other senders, other recipients, other tokens and look-alike contracts', () => {
    const actions = [
      transfer({ seq: 1, memo: 'mint' }),
      transfer({ seq: 2, from: 'someoneelse1' }),
      transfer({ seq: 3, to: 'xcheesetoken' }),
      transfer({ seq: 4, quantity: '12.50000000 WAX' }),
      transfer({ seq: 5, contract: 'fakecheese11' }),
    ];
    expect(sumContributionUnits(actions, 'ram.chz', SINCE)).toBe(0);
  });

  it('uses the highest verified total when a history service is behind', async () => {
    const complete = [transfer({ seq: 1, quantity: '10.0000 CHEESE' }), transfer({ seq: 2, quantity: '5.0000 CHEESE' })];
    const fetchMock = vi.fn(async (url: string) => {
      if (url.startsWith(HYPERION_ENDPOINTS[0].url)) return respond([complete[0]]); // stale index
      if (url.startsWith(HYPERION_ENDPOINTS[1].url)) return respond(complete);
      throw new Error('offline');
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchIncrementalContribution(['ram.chz'], SINCE)).toBe(15);
  });

  it('adds up every account that belongs to the same dapp', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      const from = new URL(url).searchParams.get('transfer.from');
      return respond(from === 'rambo.chz' ? [transfer({ seq: 9, from: 'rambo.chz', quantity: '3.6358 CHEESE' })] : [transfer({ seq: 1, quantity: '10.0000 CHEESE' })]);
    }));
    expect(await fetchIncrementalContribution(['ram.chz', 'rambo.chz'], SINCE)).toBe(13.6358);
  });

  it('reports no new activity as zero but an outage as unknown, never as zero', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respond([])));
    expect(await fetchIncrementalContribution(['ram.chz'], SINCE)).toBe(0);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await fetchIncrementalContribution(['ram.chz'], SINCE)).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 403, json: async () => ({}) })));
    expect(await fetchIncrementalContribution(['ram.chz'], SINCE)).toBeNull();
  });
});
