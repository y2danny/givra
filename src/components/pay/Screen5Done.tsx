import { CheckCircle2, Copy } from "lucide-react";
import type { DonorInfo, WidgetConfig } from "./DonorWidget";

export function Screen5Done({
  config,
  amountUsd,
  donorInfo,
  txResult,
  onDonateAgain,
}: {
  config: WidgetConfig;
  amountUsd: number;
  donorInfo: DonorInfo;
  txResult: { refId: string; signature: string };
  onDonateAgain: () => void;
}) {
  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://pay.givra.so/c/${config.campaign.slug}`);
    // Ideally add a little toast or copied state here
  };

  return (
    <div className="flex flex-col items-center p-6 h-full text-center">
      <div className="mb-4 mt-6">
        <CheckCircle2 className="h-16 w-16 text-green-500" />
      </div>
      
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Thank you!</h2>
      <p className="mb-8 text-sm text-gray-600">
        Your ${amountUsd} donation is confirmed and private.
      </p>

      <div className="w-full rounded-xl border border-gray-100 bg-gray-50 p-5 text-left mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-medium text-gray-500">Campaign</span>
          <span className="text-sm font-semibold text-gray-900">{config.campaign.name}</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-medium text-gray-500">Amount</span>
          <span className="text-sm font-semibold text-gray-900">${amountUsd}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-500">Reference ID</span>
          <span className="text-sm font-mono text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">
            {txResult.refId}
          </span>
        </div>
      </div>

      {donorInfo.email && (
        <p className="text-xs text-gray-500 mb-8">
          A receipt has been sent to <span className="font-medium text-gray-700">{donorInfo.email}</span>
        </p>
      )}

      <div className="mt-auto w-full space-y-3">
        <button
          onClick={onDonateAgain}
          className="w-full rounded-lg border-2 border-gray-100 bg-white py-3 font-semibold text-gray-700 transition-colors hover:border-gray-200 hover:bg-gray-50"
        >
          Donate again
        </button>
        
        <button
          onClick={handleCopyLink}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-gray-50 py-3 font-medium text-gray-600 transition-colors hover:bg-gray-100"
        >
          <Copy className="h-4 w-4" />
          Copy campaign link
        </button>
      </div>
    </div>
  );
}
