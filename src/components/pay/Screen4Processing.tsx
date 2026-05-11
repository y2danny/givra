import { useEffect, useState, useRef } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { supabase } from "@/integrations/supabase/client";
import { processDonation } from "@/lib/donation";
import type { DonorInfo, WidgetConfig } from "./DonorWidget";

export function Screen4Processing({
  config,
  amountUsd,
  donorInfo,
  onSuccess,
  onError,
}: {
  config: WidgetConfig;
  amountUsd: number;
  donorInfo: DonorInfo;
  onSuccess: (res: { refId: string; signature: string }) => void;
  onError: (err: Error) => void;
}) {
  const [step, setStep] = useState(1);
  const wallet = useWallet();
  const { connection } = useConnection();
  const processingRef = useRef(false);

  useEffect(() => {
    async function process() {
      if (processingRef.current) return;
      processingRef.current = true;

      try {
        if (!wallet.connected) {
          throw new Error("Wallet disconnected");
        }
        setStep(2);

        // 1. Process On-Chain Transaction
        const result = await processDonation({
          amountUsd,
          orgRecipient: config.campaign.org_wallet_pubkey,
          campaignId: config.campaign.id,
          donorWallet: wallet,
          donorEmail: donorInfo.email || undefined,
          donorName: donorInfo.name || undefined,
          donorMessage: donorInfo.message || undefined,
          isAnonymous: donorInfo.isAnon,
        });

        setStep(3);

        // 2. Record in Database
        const { error: dbError } = await supabase.from("contributions").insert({
          campaign_id: config.campaign.id,
          queue_signature: result.queueSignature,
          callback_signature: result.callbackSignature,
          donor_email: donorInfo.email || null,
          donor_name: donorInfo.name || null,
          donor_message: donorInfo.message || null,
          is_anonymous: donorInfo.isAnon,
          amount_usd: amountUsd,
          mint: "USDC",
          reference_id: result.refId,
          donor_pubkey: donorInfo.isAnon ? null : wallet.publicKey?.toBase58(),
        });

        if (dbError) {
          console.error("Failed to save contribution to DB", dbError);
          // Even if DB fails, tx succeeded, so we might still want to show success,
          // but logging it is critical. For now we proceed to success since funds moved.
        }

        onSuccess({ refId: result.refId, signature: result.callbackSignature });
      } catch (err) {
        console.error("Processing error:", err);
        onError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        processingRef.current = false;
      }
    }

    process();
  }, [wallet, connection, config, amountUsd, donorInfo, onSuccess, onError]);

  return (
    <div className="flex flex-col items-center justify-center p-6 h-full text-center">
      <div className="mb-8 relative flex h-16 w-16 items-center justify-center">
        <svg className="animate-spin h-full w-full text-[var(--primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>

      <h2 className="mb-2 text-xl font-bold text-gray-900">Processing your donation…</h2>
      <p className="mb-8 text-sm text-gray-500">Private donations take a few extra seconds.</p>

      <div className="w-full max-w-xs space-y-4 text-left">
        <div className={`flex items-center gap-3 text-sm ${step >= 1 ? "text-gray-900 font-medium" : "text-gray-400"}`}>
          <div className={`flex h-5 w-5 items-center justify-center rounded-full ${step >= 1 ? "bg-green-100 text-green-600" : "bg-gray-100"}`}>✓</div>
          Wallet connected
        </div>
        <div className={`flex items-center gap-3 text-sm ${step >= 2 ? "text-gray-900 font-medium" : "text-gray-400"}`}>
          <div className={`flex h-5 w-5 items-center justify-center rounded-full ${step >= 2 ? (step > 2 ? "bg-green-100 text-green-600" : "bg-[var(--primary)]/10 text-[var(--primary)]") : "bg-gray-100"}`}>
            {step > 2 ? "✓" : "⟳"}
          </div>
          Confirming donation
        </div>
        <div className={`flex items-center gap-3 text-sm ${step >= 3 ? "text-gray-900 font-medium" : "text-gray-400"}`}>
          <div className={`flex h-5 w-5 items-center justify-center rounded-full ${step >= 3 ? "bg-green-100 text-green-600" : "bg-gray-100"}`}>
            {step >= 3 ? "✓" : "○"}
          </div>
          Confirming receipt
        </div>
      </div>

      <p className="mt-auto pt-6 text-[11px] text-gray-400 font-medium">Do not close this tab</p>
    </div>
  );
}
