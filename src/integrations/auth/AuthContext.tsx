/**
 * Client auth context. Wraps the dashboard with the current Supabase session
 * and an `signInWithWallet` helper that runs the SIWS flow end-to-end.
 *
 * NOTE: This context is for the *organizer* dashboard only. Donors never sign
 * in — they just sign individual donation transactions in the donor widget.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import { supabase } from "@/integrations/supabase/client";

// Mocks for SIWS — these require a server to function.
// For static SPA deployment, we stub them out to allow the build to pass.
const requestSiwsNonce = async (args: any) => ({ nonce: 'mock-nonce', message: 'Sign-in requires a server. Check back soon!' });
const verifySiws = async (args: any) => { throw new Error("Sign-in is currently unavailable in static mode."); };

interface AuthState {
  session: Session | null;
  userId: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  signInWithWallet: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const wallet = useWallet();

  useEffect(() => {
    // Set up listener BEFORE getSession (per docs)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signInWithWallet = useCallback(async () => {
    if (!wallet.publicKey || !wallet.signMessage) {
      throw new Error("Please connect a wallet first");
    }
    const walletStr = wallet.publicKey.toBase58();

    // 1. Get nonce + message from server
    const { nonce, message } = await requestSiwsNonce({ data: { wallet: walletStr } });

    // 2. Sign in the wallet
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = await wallet.signMessage(messageBytes);
    const signature = bs58.encode(signatureBytes);

    // 3. Verify on the server, get back ephemeral creds
    const { email, password } = await verifySiws({
      data: { wallet: walletStr, nonce, signature, message },
    });

    // 4. Sign into Cloud auth — this populates the Supabase session.
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, [wallet]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    if (wallet.connected) await wallet.disconnect();
  }, [wallet]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      userId: session?.user?.id ?? null,
      loading,
      isAuthenticated: !!session,
      signInWithWallet,
      signOut,
    }),
    [session, loading, signInWithWallet, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
