/**
 * Solana network configuration. Devnet for the MVP per DECISIONS.md.
 */
import { clusterApiUrl } from "@solana/web3.js";

export const SOLANA_NETWORK = "devnet" as const;
export const SOLANA_RPC_ENDPOINT =
  import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl(SOLANA_NETWORK);

export const LAMPORTS_PER_SOL_BIGINT = 1_000_000_000n;

export function lamportsToSol(lamports: bigint | number): number {
  const n = typeof lamports === "bigint" ? lamports : BigInt(Math.floor(lamports));
  return Number(n) / 1_000_000_000;
}

export function solToLamports(sol: number): bigint {
  return BigInt(Math.round(sol * 1_000_000_000));
}

/**
 * Build a Solscan URL for a transaction or address on devnet.
 * This is the ONLY blockchain touchpoint exposed to donors (D-5 receipt).
 */
export function solscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}?cluster=${SOLANA_NETWORK}`;
}

export function solscanAddressUrl(address: string): string {
  return `https://solscan.io/account/${address}?cluster=${SOLANA_NETWORK}`;
}
