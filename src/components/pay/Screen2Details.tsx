import { ArrowLeft } from "lucide-react";
import type { DonorInfo } from "./DonorWidget";

export function Screen2Details({
  donorInfo,
  setDonorInfo,
  onBack,
  onNext,
}: {
  donorInfo: DonorInfo;
  setDonorInfo: (info: DonorInfo) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const isValidEmail = donorInfo.email.includes("@") && donorInfo.email.includes(".");

  return (
    <div className="flex flex-col p-6 h-full">
      <div className="mb-6 flex items-center">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="ml-2 text-lg font-semibold text-gray-900">Your details</h2>
      </div>

      <div className="space-y-4 flex-1">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Email address</label>
          <input
            type="email"
            value={donorInfo.email}
            onChange={(e) => setDonorInfo({ ...donorInfo, email: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Name <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            type="text"
            value={donorInfo.name}
            onChange={(e) => setDonorInfo({ ...donorInfo, name: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
            placeholder="Jane Doe"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Message <span className="text-gray-400 font-normal">(optional)</span></label>
          <textarea
            value={donorInfo.message}
            onChange={(e) => setDonorInfo({ ...donorInfo, message: e.target.value })}
            className="w-full resize-none rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
            placeholder="Keep up the great work!"
            rows={3}
          />
        </div>

        <div className="pt-2">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={donorInfo.isAnon}
              onChange={(e) => setDonorInfo({ ...donorInfo, isAnon: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span className="text-sm text-gray-700">Make my donation anonymous</span>
          </label>
        </div>
      </div>

      <button
        disabled={!isValidEmail && donorInfo.email.length > 0}
        onClick={onNext}
        className="mt-6 w-full rounded-lg bg-[var(--primary)] py-3.5 font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50 hover:opacity-90"
      >
        Continue
      </button>
    </div>
  );
}
