import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/integrations/auth/AuthContext";
import { settingsSchema, SettingsFormValues } from "@/lib/validations/settings";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { WidgetPreview } from "@/components/settings/WidgetPreview";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { registerOrgIfNeeded } from "@/lib/umbra";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [{ title: "Settings — Givra" }],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [orgData, setOrgData] = useState<any>(null);
  const wallet = useWallet();
  const { setVisible } = useWalletModal();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "",
      email: "",
      primaryColor: "3AAFD4",
      recipientWallet: "",
      logoUrl: "",
    },
  });

  useEffect(() => {
    if (!userId) return;

    const loadProfile = async () => {
      try {
        const { data: org, error } = await supabase
          .from("organizations")
          .select("*")
          .eq("user_id", userId)
          .single();

        if (error) throw error;

        setOrgData(org);
        form.reset({
          name: org.name || "",
          email: org.email || "",
          primaryColor: org.primary_color || "3AAFD4",
          recipientWallet: org.recipient_pubkey || org.wallet_pubkey || "",
          logoUrl: org.logo_url || "",
        });
      } catch (err) {
        console.error("Failed to load profile", err);
        toast.error("Could not load your profile");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [userId, form]);

  const onSubmit = async (values: SettingsFormValues) => {
    if (!userId || !orgData) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("organizations")
        .update({
          name: values.name,
          email: values.email || null,
          primary_color: values.primaryColor,
          recipient_pubkey: values.recipientWallet,
          logo_url: values.logoUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);

      if (error) throw error;
      toast.success("Profile saved");
    } catch (err: any) {
      console.error("Failed to save profile", err);
      toast.error(err?.message || "Couldn't save. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUmbraSetup = async () => {
    if (!wallet.connected || !wallet.publicKey) {
      toast.error("Connect your wallet first.");
      setVisible(true);
      return;
    }

    setIsRegistering(true);
    try {
      toast.info("Setting up private donations… sign the messages in your wallet.");
      const sigs = await registerOrgIfNeeded(wallet);
      if (sigs.length === 0) {
        toast.success("Private wallet already set up ✓");
      } else {
        toast.success("Private donations enabled ✓");
      }
    } catch (err: any) {
      console.error("Umbra registration error:", err);
      const msg = err?.message || "";
      if (msg.toLowerCase().includes("lamports") || msg.toLowerCase().includes("funds")) {
        toast.error("Not enough SOL to pay the setup fee. Add a small amount of SOL and try again.", { duration: 8000 });
      } else {
        toast.error(msg || "Setup failed — try again.");
      }
    } finally {
      setIsRegistering(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-center gap-4">
        <Link
          to="/app"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link to="/app" className="hover:text-gray-900">Dashboard</Link>
            <span>/</span>
            <span className="text-gray-900">Settings</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Settings</h1>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-start">
        <div className="w-full lg:w-[60%] shrink-0 flex flex-col gap-6">

          {/* Profile form */}
          <div className="rounded-xl border border-gray-100 bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Organisation Profile</h2>
            <ProfileForm form={form} onSubmit={onSubmit} isSaving={isSaving} />
          </div>

          {/* Private donations setup — separate from profile save */}
          <div className="rounded-xl border border-gray-100 bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex items-start gap-3 mb-4">
              <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Private Donations</h2>
                <p className="text-sm text-gray-500 mt-1">
                  One-time setup that registers your wallet with the privacy layer so donors can give privately.
                  Requires your connected wallet and a small amount of SOL for network fees.
                </p>
              </div>
            </div>

            <button
              onClick={handleUmbraSetup}
              disabled={isRegistering}
              className="inline-flex items-center justify-center rounded-lg border border-primary bg-primary/5 px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
            >
              {isRegistering ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up…
                </>
              ) : (
                "Set up private wallet"
              )}
            </button>

            {!wallet.connected && (
              <p className="mt-3 text-xs text-gray-400">Connect your wallet above to enable this.</p>
            )}
          </div>

        </div>

        {/* Right Column - Live Preview */}
        <div className="w-full lg:w-[40%] shrink-0 sticky top-8">
          <WidgetPreview
            name={form.watch("name")}
            logoUrl={form.watch("logoUrl") || null}
            primaryColor={form.watch("primaryColor") || "3AAFD4"}
          />
        </div>
      </div>
    </div>
  );
}
