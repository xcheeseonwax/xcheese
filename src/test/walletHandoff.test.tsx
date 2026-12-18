import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import XCheese from '@/pages/XCheese';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const renderPage = () => render(<QueryClientProvider client={new QueryClient()}><XCheese /></QueryClientProvider>);

const mocks = vi.hoisted(() => ({ transact: vi.fn(), config: vi.fn(), refetch: vi.fn() }));
vi.mock('@/contexts/WalletContext', () => ({ useWallet: () => ({ account: 'tester.wam', session: { transact: mocks.transact } }) }));
vi.mock('@/hooks/useXCheeseBalance', () => ({ useXCheeseBalance: () => ({ refetch: mocks.refetch }) }));
vi.mock('@/lib/xcheese', async (importOriginal) => ({ ...await importOriginal<typeof import('@/lib/xcheese')>(), fetchXCheeseConfig: mocks.config }));
vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/xcheese/XCheeseStats', () => ({ XCheeseStats: () => null }));
vi.mock('@/components/xcheese/ClaimRewards', () => ({ ClaimRewards: () => null }));
vi.mock('@/components/xcheese/RewardConversion', () => ({ RewardConversion: () => null }));
vi.mock('@/components/xcheese/ProtocolContributions', () => ({ ProtocolContributions: () => null }));
vi.mock('@/components/xcheese/XCheeseStaking', () => ({ XCheeseStaking: ({ onMint, onRedeem }: { onMint: (n: number) => void; onRedeem: (n: number) => void }) => <><button onClick={() => onMint(1)}>Mint</button><button onClick={() => onRedeem(1)}>Redeem</button></> }));

describe('direct Anchor handoff', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.config.mockResolvedValue({ cheese_backing: '9.9500 CHEESE', xcheese_supply: '9.8500 XCHEESE' });
    mocks.transact.mockResolvedValue({});
    mocks.refetch.mockResolvedValue(undefined);
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it.each([['Mint', 'cheeseburger', 'mint', '1.0000 CHEESE'], ['Redeem', 'x.cheese', 'redeem', '1.0000 XCHEESE']])('%s requests wallet approval without a browser confirmation', async (label, contract, memo, quantity) => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    await waitFor(() => expect(mocks.transact).toHaveBeenCalledWith({ actions: [expect.objectContaining({ account: contract, name: 'transfer', data: expect.objectContaining({ to: 'xcheeseliqst', memo, quantity }) })] }));
    expect(confirm).not.toHaveBeenCalled();
    expect(mocks.config.mock.invocationCallOrder[0]).toBeLessThan(mocks.transact.mock.invocationCallOrder[0]);
  });

  it.each(['Mint', 'Redeem'])('%s does not request approval when the fresh rate is unavailable', async (label) => {
    mocks.config.mockResolvedValue(null);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    await waitFor(() => expect(mocks.config).toHaveBeenCalled());
    expect(mocks.transact).not.toHaveBeenCalled();
  });
});