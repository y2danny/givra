/**
 * Formatting helpers. The donor surface uses USD by default and only
 * shows SOL after the donor explicitly picks the wallet path
 * (DECISIONS.md → language rules).
 */
import { lamportsToSol } from "./solana";

const SOL_USD_FALLBACK = 150; // safe fallback if rate fetch fails

let cachedRate: { value: number; at: number } | null = null;

/**
 * Best-effort SOL/USD rate. Cached for 60 seconds. Falls back gracefully.
 * Uses Coingecko (no API key, anonymous, low rate limit — fine for donor widget).
 */
export async function fetchSolUsdRate(): Promise<number> {
  if (cachedRate && Date.now() - cachedRate.at < 60_000) return cachedRate.value;
  try {
    const r = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
      { cache: "no-store" },
    );
    if (!r.ok) throw new Error("rate fetch failed");
    const j = (await r.json()) as { solana?: { usd?: number } };
    const v = j.solana?.usd;
    if (typeof v === "number" && v > 0) {
      cachedRate = { value: v, at: Date.now() };
      return v;
    }
  } catch {
    /* ignore */
  }
  return SOL_USD_FALLBACK;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function formatLamportsAsUsd(
  lamports: bigint | number,
  rate: number,
): string {
  return formatUsd(lamportsToSol(lamports) * rate);
}

export function formatSol(lamports: bigint | number, maxFraction = 4): string {
  const sol = lamportsToSol(lamports);
  return `${sol.toLocaleString("en-US", { maximumFractionDigits: maxFraction })} SOL`;
}

/** Truncate a long string with an ellipsis in the middle (e.g. wallet, signature). */
export function truncateMiddle(s: string, head = 4, tail = 4): string {
  if (s.length <= head + tail + 1) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

/** Pretty time-ago string. */
export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86_400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86_400)}d ago`;
}
