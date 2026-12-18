import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import XCheese from '@/pages/XCheese';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { XCHEESE_ACKNOWLEDGMENTS } from '@/lib/xcheeseTerms';

const Page = () => <MemoryRouter><QueryClientProvider client={new QueryClient()}><XCheese /></QueryClientProvider></MemoryRouter>;
const renderPage = () => render(<Page />);
const acceptTerms = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Review & accept terms' }));
  for (const text of XCHEESE_ACKNOWLEDGMENTS) fireEvent.click(screen.getByRole('checkbox', { name: text }));
  fireEvent.click(screen.getByRole('button', { name: 'Accept terms' }));
};

const mocks = vi.hoisted(() => ({ transact: vi.fn(), config: vi.fn(), refetch: vi.fn(), account: 'tester.wam' as string | null }));
vi.mock('@/contexts/WalletContext', () => ({ useWallet: () => ({ account: mocks.account, session: mocks.account ? { transact: mocks.transact } : null }) }));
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
    mocks.account = 'tester.wam';
    mocks.config.mockResolvedValue({ cheese_backing: '9.9500 CHEESE', xcheese_supply: '9.8500 XCHEESE' });
    mocks.transact.mockResolvedValue({});
    mocks.refetch.mockResolvedValue(undefined);
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it.each([['Mint', 'cheeseburger', 'mint', '1.0000 CHEESE'], ['Redeem', 'x.cheese', 'redeem', '1.0000 XCHEESE']])('%s requests wallet approval without a browser confirmation', async (label, contract, memo, quantity) => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderPage();
    acceptTerms();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    await waitFor(() => expect(mocks.transact).toHaveBeenCalledWith({ actions: [expect.objectContaining({ account: contract, name: 'transfer', data: expect.objectContaining({ to: 'xcheeseliqst', memo, quantity }) })] }));
    expect(confirm).not.toHaveBeenCalled();
    expect(mocks.config.mock.invocationCallOrder[0]).toBeLessThan(mocks.transact.mock.invocationCallOrder[0]);
  });

  it.each(['Mint', 'Redeem'])('%s does not request approval when the fresh rate is unavailable', async (label) => {
    mocks.config.mockResolvedValue(null);
    renderPage();
    acceptTerms();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    await waitFor(() => expect(mocks.config).toHaveBeenCalled());
    expect(mocks.transact).not.toHaveBeenCalled();
  });

  it.each(['Mint', 'Redeem'])('%s is blocked until every acknowledgment is checked', async label => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept terms' })).toBeDisabled();
    expect(mocks.config).not.toHaveBeenCalled();
    expect(mocks.transact).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox', { name: XCHEESE_ACKNOWLEDGMENTS[0] }));
    fireEvent.click(screen.getByRole('checkbox', { name: XCHEESE_ACKNOWLEDGMENTS[1] }));
    expect(screen.getByRole('button', { name: 'Accept terms' })).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: XCHEESE_ACKNOWLEDGMENTS[2] }));
    fireEvent.click(screen.getByRole('button', { name: 'Accept terms' }));
    expect(mocks.transact).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}$`) }));
    await waitFor(() => expect(mocks.transact).toHaveBeenCalledTimes(1));
  });

  it('cancelling submits nothing and resets partial acknowledgments', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /^Mint$/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: XCHEESE_ACKNOWLEDGMENTS[0] }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mocks.transact).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /^Redeem$/ }));
    expect(screen.getByRole('checkbox', { name: XCHEESE_ACKNOWLEDGMENTS[0] })).not.toBeChecked();
  });

  it('requires new acceptance on wallet change, disconnect and return', () => {
    const page = renderPage();
    acceptTerms();
    mocks.account = 'other.wam';
    page.rerender(<Page />);
    fireEvent.click(screen.getByRole('button', { name: /^Redeem$/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(mocks.transact).not.toHaveBeenCalled();
    mocks.account = null;
    page.rerender(<Page />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    mocks.account = 'tester.wam';
    page.rerender(<Page />);
    fireEvent.click(screen.getByRole('button', { name: /^Mint$/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(mocks.transact).not.toHaveBeenCalled();
  });

  it('requires acceptance again on a new page visit', () => {
    const page = renderPage();
    acceptTerms();
    page.unmount();
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /^Mint$/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(mocks.transact).not.toHaveBeenCalled();
  });
});