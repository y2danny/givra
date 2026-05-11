import { useState } from "react";
import { WidgetHeader } from "./WidgetHeader";
import { WidgetFooter } from "./WidgetFooter";
import { Screen1Amount } from "./Screen1Amount";
import { Screen2Details } from "./Screen2Details";
import { Screen3BWallet } from "./Screen3BWallet";
import { Screen4Processing } from "./Screen4Processing";
import { Screen5Done } from "./Screen5Done";

export type Screen = "amount" | "details" | "wallet" | "processing" | "done" | "error";

export interface DonorInfo {
  email: string;
  name: string;
  message: string;
  isAnon: boolean;
}

export interface WidgetConfig {
  campaign: {
    id: string;
    name: string;
    goal_amount: number;
    total_raised: number;
    donor_count: number;
    slug: string;
    recipient_pubkey: string;
    org_wallet_pubkey: string;
  };
  theme: {
    primary_color: string;
    logo_url: string | null;
    org_name: string;
    cta_text: string;
    quick_amounts: number[];
  };
}

export function DonorWidget({ config }: { config: WidgetConfig }) {
  const [screen, setScreen] = useState<Screen>("amount");
  const [amountUsd, setAmountUsd] = useState<number>(0);
  const [donorInfo, setDonorInfo] = useState<DonorInfo>({
    email: "",
    name: "",
    message: "",
    isAnon: false,
  });
  const [txResult, setTxResult] = useState<{ refId: string; signature: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Derive styles
  const widgetStyle = {
    "--primary": `#${config.theme.primary_color.replace("#", "")}`,
  } as React.CSSProperties;

  const handleRetry = () => {
    setScreen("wallet");
    setErrorMsg(null);
  };

  const handleDonateAgain = () => {
    setAmountUsd(0);
    setDonorInfo({ email: "", name: "", message: "", isAnon: false });
    setTxResult(null);
    setScreen("amount");
  };

  return (
    <div
      className="mx-auto flex min-h-screen w-full flex-col sm:min-h-0 sm:max-w-[420px] bg-white sm:rounded-[16px] sm:shadow-lg sm:my-8 overflow-hidden font-sans"
      style={widgetStyle}
    >
      <WidgetHeader config={config} />
      
      <main className="flex-1 overflow-y-auto flex flex-col relative">
        {screen === "amount" && (
          <Screen1Amount
            config={config}
            amountUsd={amountUsd}
            setAmountUsd={setAmountUsd}
            onNext={() => setScreen("details")}
          />
        )}
        
        {screen === "details" && (
          <Screen2Details
            donorInfo={donorInfo}
            setDonorInfo={setDonorInfo}
            onBack={() => setScreen("amount")}
            onNext={() => setScreen("wallet")}
          />
        )}
        
        {screen === "wallet" && (
          <Screen3BWallet
            amountUsd={amountUsd}
            onBack={() => setScreen("details")}
            onNext={() => setScreen("processing")}
          />
        )}
        
        {screen === "processing" && (
          <Screen4Processing
            config={config}
            amountUsd={amountUsd}
            donorInfo={donorInfo}
            onSuccess={(result: { refId: string; signature: string }) => {
              setTxResult(result);
              setScreen("done");
            }}
            onError={(err: Error) => {
              setErrorMsg(err.message || "Something went wrong.");
              setScreen("error");
            }}
          />
        )}
        
        {screen === "done" && txResult && (
          <Screen5Done
            config={config}
            amountUsd={amountUsd}
            donorInfo={donorInfo}
            txResult={txResult}
            onDonateAgain={handleDonateAgain}
          />
        )}
        
        {screen === "error" && (
          <div className="flex flex-col p-6 items-center justify-center text-center h-full">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <span className="text-red-500 text-2xl">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Donation Failed</h3>
            <p className="text-sm text-gray-500 mb-6">{errorMsg}</p>
            <button
              onClick={handleRetry}
              className="w-full rounded-lg bg-[var(--primary)] py-3 font-semibold text-white transition-opacity hover:opacity-90"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      <WidgetFooter />
    </div>
  );
}
