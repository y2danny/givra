import { useQuery } from "@tanstack/react-query";
import type { WidgetConfig } from "./DonorWidget";
import { formatLamportsAsUsd, fetchSolUsdRate } from "@/lib/format";

export function Screen1Amount({
  config,
  amountUsd,
  setAmountUsd,
  onNext,
}: {
  config: WidgetConfig;
  amountUsd: number;
  setAmountUsd: (val: number) => void;
  onNext: () => void;
}) {
  const { data: rate = 150 } = useQuery({
    queryKey: ["sol-usd-rate"],
    queryFn: fetchSolUsdRate,
    staleTime: 60_000,
  });

  const pct = Math.min(100, (Number(config.campaign.total_raised) / Number(config.campaign.goal_amount)) * 100);
  const isHardCapped = config.campaign.total_raised >= config.campaign.goal_amount; // simplified logic

  return (
    <div className="flex flex-col p-6">
      <h1 className="mb-4 text-xl font-bold text-gray-900">{config.campaign.name}</h1>
      
      {/* Progress Bar */}
      <div className="mb-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mb-8 flex items-center justify-between text-[13px] text-gray-500">
        <span>
          <strong className="text-gray-900">{formatLamportsAsUsd(config.campaign.total_raised, rate)}</strong> raised of {formatLamportsAsUsd(config.campaign.goal_amount, rate)}
        </span>
        <span>{config.campaign.donor_count} donors</span>
      </div>

      {/* Amount Input */}
      <div className="mb-6 flex flex-col items-center">
        <div className="relative flex items-center">
          <span className="absolute left-0 text-3xl font-semibold text-gray-400">$</span>
          <input
            type="number"
            min="0"
            step="1"
            value={amountUsd || ""}
            onChange={(e) => setAmountUsd(Number(e.target.value) || 0)}
            className="w-full bg-transparent pl-8 text-5xl font-bold text-gray-900 outline-none placeholder:text-gray-200"
            placeholder="0"
            autoFocus
          />
        </div>
      </div>

      {/* Quick Picks */}
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {config.theme.quick_amounts.map((amt) => (
          <button
            key={amt}
            onClick={() => setAmountUsd(amt)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              amountUsd === amt
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            ${amt}
          </button>
        ))}
      </div>

      {/* CTA */}
      <button
        disabled={amountUsd <= 0 || isHardCapped}
        onClick={onNext}
        className="mt-auto w-full rounded-lg bg-[var(--primary)] py-3.5 font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50 hover:opacity-90"
      >
        {isHardCapped ? "Goal reached" : `${config.theme.cta_text} $${amountUsd}`}
      </button>
    </div>
  );
}
