import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Session, SessionKit } from '@wharfkit/session';
import { WalletPluginAnchor } from '@wharfkit/wallet-plugin-anchor';
import { WebRenderer } from '@wharfkit/web-renderer';

interface WalletContextType {
  session: Session | null;
  account: string | null;
  isConnecting: boolean;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  sessionKit: SessionKit | null;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const WAX_CHAIN = {
  id: '1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4',
  url: 'https://wax.greymass.com',
};

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionKit, setSessionKit] = useState<SessionKit | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const ui = new WebRenderer();
    const kit = new SessionKit({
      appName: 'xCHEESE',
      chains: [WAX_CHAIN],
      ui,
      walletPlugins: [new WalletPluginAnchor()],
    });
    setSessionKit(kit);

    // Restore previous session
    kit.restore().then((restored) => {
      if (restored) {
        setSession(restored);
      }
    }).catch(console.error);
  }, []);

  const connect = useCallback(async () => {
    if (!sessionKit) return;
    
    setIsConnecting(true);
    try {
      const response = await sessionKit.login();
      setSession(response.session);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  }, [sessionKit]);

  const disconnect = useCallback(async () => {
    if (!sessionKit || !session) return;
    
    try {
      await sessionKit.logout(session);
      setSession(null);
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  }, [sessionKit, session]);

  const account = session?.actor?.toString() ?? null;
  const isConnected = !!session;

  return (
    <WalletContext.Provider
      value={{
        session,
        account,
        isConnecting,
        isConnected,
        connect,
        disconnect,
        sessionKit,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
