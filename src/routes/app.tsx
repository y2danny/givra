import { createFileRoute, Link, redirect, Outlet, useChildMatches } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, Plus, Settings, X, LayoutDashboard } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GivraWordmark, GivraMark } from "@/components/brand/GivraMark";
import { useAuth } from "@/integrations/auth/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { formatLamportsAsUsd, fetchSolUsdRate, truncateMiddle } from "@/lib/format";
import { CreateCampaignDialog } from "@/components/CreateCampaignDialog";
import { useEffect } from "react";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Dashboard — Givra" },
      { name: "description", content: "Manage your donation campaigns on Givra." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { isAuthenticated, loading, signOut } = useAuth();
  const wallet = useWallet();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return <SignInGate />;
  
  const childMatches = useChildMatches();

  return (
    <div 
      className="flex min-h-screen bg-[#F6F6F4]" 
      style={{ backgroundImage: "radial-gradient(circle, #D8D6D2 1px, transparent 1px)", backgroundSize: "24px 24px" }}
    >
      <aside className="fixed inset-y-0 left-0 w-[240px] bg-[#0E1117] flex flex-col text-white z-10">
        <div className="flex h-16 items-center px-6">
          <Link to="/app" className="flex items-center gap-2">
            <GivraMark size={24} className="text-white" />
            <span className="text-lg font-semibold tracking-tight text-white">Givra</span>
          </Link>
        </div>
        <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
          <Link to="/app" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors">
            <LayoutDashboard className="h-4 w-4" />
            Campaigns
          </Link>
          <Link to="/app/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors">
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-white/90">
                {wallet.publicKey ? truncateMiddle(wallet.publicKey.toBase58(), 6, 6) : "Not connected"}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={signOut} className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex-1 ml-[240px] flex flex-col min-h-screen">
        {childMatches.length > 0 ? <Outlet /> : <DashboardHome />}
      </div>
    </div>
  );
}

// ----------------------------- Sign-in gate -----------------------------

function SignInGate() {
  const wallet = useWallet();
  const walletModal = useWalletModal();
  const { signInWithWallet } = useAuth();
  const [signing, setSigning] = useState(false);

  const handleSignIn = async () => {
    if (!wallet.connected) {
      walletModal.setVisible(true);
      return;
    }
    setSigning(true);
    try {
      await signInWithWallet();
      toast.success("Welcome to Givra");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Sign-in failed");
    } finally {
      setSigning(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full font-sans bg-white">
      {/* Left Pane - Branding */}
      <div className="relative hidden lg:flex w-1/2 flex-col items-center justify-center bg-[#5134F0] overflow-hidden">
        {/* Pink shape at top right */}
        <div className="absolute -top-10 right-20 w-32 h-[300px] bg-[#EE467A] rotate-[25deg]" />

        {/* Faded Background Text */}
        <div className="absolute inset-0 flex flex-col justify-center items-center gap-4 opacity-[0.03] select-none pointer-events-none mix-blend-overlay">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="text-[14rem] font-bold leading-[0.8] tracking-tighter text-white whitespace-nowrap">
              GIVGIVGIVGIVGIV
            </div>
          ))}
        </div>
        
        {/* Center Graphic */}
        <div className="relative z-10 w-full max-w-[600px] aspect-square flex items-center justify-center">
          <svg viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            {/* The Yellow Dot */}
            <circle cx="150" cy="250" r="45" fill="#FACC15"/>
            {/* The Yellow Smile Arc */}
            <path d="M150 350 C 150 500, 450 500, 450 350" stroke="#FACC15" strokeWidth="60"/>
            {/* The Text inside */}
            <text x="320" y="265" fill="white" fontSize="28" fontWeight="600" fontFamily="system-ui, sans-serif" textAnchor="middle">
              Welcome to the future of giving
            </text>
          </svg>
        </div>
      </div>

      {/* Right Pane - Sign In Form */}
      <div className="relative flex w-full lg:w-1/2 flex-col items-center justify-center bg-white p-8">
        <Link to="/" className="absolute top-8 right-8 p-2 text-gray-400 hover:text-gray-900 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
        
        <div className="w-full max-w-[400px] flex flex-col items-center">
          <h1 className="text-[36px] font-bold text-[#111827] mb-2 font-display tracking-tight">Sign in to Givra</h1>
          <p className="text-[15px] text-gray-500 mb-10 text-center">
            Please sign in to your account and start using Givra.
          </p>
          
          <button
            onClick={handleSignIn}
            disabled={signing}
            className="group relative flex w-full items-center justify-center gap-3 rounded-lg border border-gray-100 bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:-translate-y-[1px] active:translate-y-0"
          >
            <div className="flex h-6 w-6 items-center justify-center">
              <svg viewBox="0 0 318 318" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50.313 226.711C47.7885 226.708 45.4216 225.474 44.0205 223.351C42.6195 221.229 42.4278 218.571 43.5113 216.289L85.6171 127.426C86.7226 125.097 89.0435 123.593 91.6212 123.585L273.743 123.585C276.471 123.585 278.966 125.034 280.294 127.387C281.622 129.74 281.564 132.616 280.141 134.912L238.035 223.774C236.93 226.104 234.608 227.608 232.031 227.616L50.313 226.711Z" fill="#14F195"/>
                <path d="M266.386 89.6001C268.91 89.6033 271.277 90.8373 272.678 92.9602C274.079 95.0831 274.271 97.7412 273.187 100.023L231.081 188.886C229.976 191.215 227.655 192.719 225.077 192.727L42.9556 192.727C40.2281 192.727 37.7324 191.278 36.4046 188.925C35.0768 186.572 35.1347 183.696 36.5574 181.401L78.6633 92.5385C79.7688 90.2091 82.09 88.705 84.6674 88.6968L266.386 89.6001Z" fill="#9945FF"/>
              </svg>
            </div>
            <span className="font-semibold text-[#111827] text-[15px]">
              {signing ? "Confirming signature…" : "Sign in with Solana"}
            </span>
          </button>

          {wallet.connected && wallet.publicKey && (
            <div className="mt-8 flex w-full items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-sm font-medium text-gray-700">
                  {truncateMiddle(wallet.publicKey.toBase58(), 6, 6)}
                </span>
              </div>
              <button
                onClick={() => wallet.disconnect()}
                className="text-[13px] font-medium text-gray-500 hover:text-gray-800 transition-colors"
              >
                Change Wallet
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------- Dashboard home -----------------------------

function DashboardHome() {
  const { userId } = useAuth();

  const { data: rate } = useQuery({
    queryKey: ["sol-usd-rate"],
    queryFn: fetchSolUsdRate,
    staleTime: 60_000,
  });

  const { data: org } = useQuery({
    queryKey: ["org", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["campaigns", org?.id],
    enabled: !!org?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("org_id", org!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (org?.id) {
      setBannerDismissed(localStorage.getItem(`givra_profile_banner_${org.id}`) === "true");
    }
  }, [org?.id]);

  const showBanner = org && !bannerDismissed && (!org.name || !org.recipient_pubkey || org.recipient_pubkey === org.wallet_pubkey);

  return (
    <main className="flex-1 flex flex-col w-full">
      <div 
        style={{
          position: "fixed",
          bottom: "-120px",
          right: "-80px",
          width: "600px",
          height: "500px",
          borderRadius: "50%",
          backgroundImage: "radial-gradient(ellipse at 30% 40%, #3AAFD4 0%, transparent 50%), radial-gradient(ellipse at 70% 20%, #BEE8F4 0%, transparent 45%), radial-gradient(ellipse at 60% 80%, #7B1E3E 0%, transparent 40%), radial-gradient(ellipse at 20% 70%, #3AAFD4 0%, transparent 35%)",
          opacity: 0.35,
          filter: "blur(48px)",
          pointerEvents: "none",
          zIndex: 0
        }}
      />
      {showBanner && (
        <div className="relative z-10 mx-auto w-full max-w-[1100px] px-10 pt-10">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-primary/30 bg-[#E8F7FD] p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#3AAFD4]"></div>
            <div className="pl-2">
              <h3 className="flex items-center text-lg font-semibold text-[#111827]">
                <span className="mr-2">⚡</span> Complete your profile to go live
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-[#4B5563]">
                Add your logo and brand colour so donors see your brand in the widget — not a blank screen.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-3 sm:mt-0 sm:pl-4">
              <Link to="/app/settings">
                <Button className="bg-[#3AAFD4] text-white hover:bg-[#3AAFD4]/90">
                  Go to Settings →
                </Button>
              </Link>
              <button
                onClick={() => {
                  setBannerDismissed(true);
                  if (org?.id) localStorage.setItem(`givra_profile_banner_${org.id}`, "true");
                }}
                className="p-2 text-gray-400 transition-colors hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`relative z-10 mx-auto w-full max-w-[1100px] px-10 ${showBanner ? "mt-8 pb-10" : "py-10"}`}>
        <div className="flex items-center justify-between border-b border-border pb-4 mb-8">
          <h1 className="text-3xl font-bold text-[#0E1117]">
            Campaigns
          </h1>
          {org ? (
            <CreateCampaignDialog orgId={org.id} />
          ) : (
            <Button disabled className="opacity-60">
              <Plus className="mr-2 h-4 w-4" />
              New campaign
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <EmptyState orgId={org?.id} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <Link key={c.id} to="/app/campaigns/$id" params={{ id: c.id }} className="block focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl transition-all hover:scale-[1.02]">
                <CampaignCard c={c} rate={rate ?? 150} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function EmptyState({ orgId }: { orgId?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <GivraMark size={64} className="mb-6 opacity-80 text-[#0E1117]" />
      <h3 className="text-xl font-bold text-[#0E1117]">No campaigns yet</h3>
      <p className="mt-2 mb-8 text-muted-foreground">
        Your first campaign goes live in under five minutes. Create your first campaign to get started.
      </p>
      {orgId && <CreateCampaignDialog orgId={orgId} />}
    </div>
  );
}

function CampaignCard({
  c,
  rate,
}: {
  c: {
    id: string;
    name: string;
    slug: string;
    goal_lamports: number;
    total_raised_lamports: number;
    donor_count: number;
    status: string;
  };
  rate: number;
}) {
  const pct = Math.min(100, (Number(c.total_raised_lamports) / Number(c.goal_lamports)) * 100);
  return (
    <Card className="p-5 transition-colors hover:border-primary/40 hover:shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="truncate text-base font-semibold text-foreground">{c.name}</h3>
        <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-success">
          {c.status}
        </span>
      </div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-xl font-semibold text-foreground">
          {formatLamportsAsUsd(c.total_raised_lamports, rate)}
        </span>
        <span className="text-xs text-muted-foreground">
          of {formatLamportsAsUsd(c.goal_lamports, rate)}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {c.donor_count} supporter{c.donor_count === 1 ? "" : "s"}
      </p>
    </Card>
  );
}
