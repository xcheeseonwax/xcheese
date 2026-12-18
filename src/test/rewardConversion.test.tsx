import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RewardConversion } from '@/components/xcheese/RewardConversion';

const mocks = vi.hoisted(() => ({ account: 'xcheeseliqst', balance: vi.fn(), quote: vi.fn(), transact: vi.fn() }));
vi.mock('@/contexts/WalletContext', () => ({ useWallet: () => ({ account: mocks.account, session: { permission: { toString: () => 'swapper' }, transact: mocks.transact } }) }));
vi.mock('@/lib/rewardSwap', async (original) => ({ ...await original<typeof import('@/lib/rewardSwap')>(), fetchRewardWaxBalance: mocks.balance, fetchRewardQuote: mocks.quote }));
let client: QueryClient;
const show = () => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><RewardConversion /></QueryClientProvider>);
};
beforeEach(() => {
  vi.clearAllMocks();
  mocks.account = 'xcheeseliqst';
  mocks.balance.mockResolvedValue('50.15769407 WAX');
  mocks.quote.mockResolvedValue({ output: '35.5014 CHEESE', minimum: '35.1499 CHEESE' });
  mocks.transact.mockRejectedValue(new Error('Signing cancelled'));
});
afterEach(() => { cleanup(); client.clear(); });

it('shows balances publicly but keeps visitor swap controls disabled', async () => {
  mocks.account = 'visitor.wam';
  show();
  await screen.findByText('50.15769407 WAX');
  expect(screen.getByRole('button', { name: 'SWAP WAX TO CHEESE' })).toBeDisabled();
});
it('keeps an operator below 50 WAX disabled without requesting a quote', async () => {
  mocks.balance.mockResolvedValue('49.99999999 WAX');
  show();
  await screen.findByText('49.99999999 WAX');
  expect(screen.getByRole('button', { name: 'SWAP WAX TO CHEESE' })).toBeDisabled();
  expect(mocks.quote).not.toHaveBeenCalled();
});
it('rechecks the balance and blocks signing if it falls below 50', async () => {
  show();
  const button = screen.getByRole('button', { name: 'SWAP WAX TO CHEESE' });
  await waitFor(() => expect(button).toBeEnabled());
  mocks.balance.mockResolvedValue('49.99999999 WAX');
  fireEvent.click(button);
  await waitFor(() => expect(mocks.balance).toHaveBeenCalledTimes(2));
  expect(mocks.transact).not.toHaveBeenCalled();
});
it('requests fresh quote and Anchor approval with the connected operator permission', async () => {
  show();
  const button = screen.getByRole('button', { name: 'SWAP WAX TO CHEESE' });
  await waitFor(() => expect(button).toBeEnabled());
  mocks.quote.mockResolvedValue({ output: '36.0000 CHEESE', minimum: '35.6400 CHEESE' });
  fireEvent.click(button);
  await waitFor(() => expect(mocks.transact).toHaveBeenCalledWith({ actions: [expect.objectContaining({ name: 'swaprewards', authorization: [{ actor: 'xcheeseliqst', permission: 'swapper' }], data: { wax_to_swap: '50.15769407 WAX', min_cheese_out: '35.6400 CHEESE' } })] }));
});
it('does not request approval if the fresh quote fails', async () => {
  show();
  const button = screen.getByRole('button', { name: 'SWAP WAX TO CHEESE' });
  await waitFor(() => expect(button).toBeEnabled());
  mocks.quote.mockRejectedValue(new Error('Quote unavailable'));
  fireEvent.click(button);
  await waitFor(() => expect(mocks.quote).toHaveBeenCalledTimes(2));
  expect(mocks.transact).not.toHaveBeenCalled();
});