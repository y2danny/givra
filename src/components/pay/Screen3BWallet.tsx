import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useEffect, useState } from "react";
import { getDonorUSDCBalance } from "@/lib/donation";

export function Screen3BWallet({
  amountUsd,
  onBack,
  onNext,
}: {
  amountUsd: number;
  onBack: () => void;
  onNext: () => void;
}) {
  const { connected, wallets, select, publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const [balanceError, setBalanceError] = useState<{ required: number; actual: number } | null>(null);
  const [checkingBalance, setCheckingBalance] = useState(false);

  useEffect(() => {
    async function checkBalance() {
      if (connected && publicKey) {
        setCheckingBalance(true);
        const balance = await getDonorUSDCBalance(publicKey);
        if (balance < amountUsd) {
          setBalanceError({ required: amountUsd, actual: balance });
          setCheckingBalance(false);
        } else {
          setBalanceError(null);
          onNext();
        }
      }
    }
    checkBalance();
  }, [connected, publicKey, amountUsd, onNext]);

  const handleWalletSelect = (walletName: string) => {
    const targetWallet = wallets.find((w) => w.adapter.name === walletName);
    if (targetWallet) {
      select(targetWallet.adapter.name);
      setTimeout(() => {
        if (!connected) {
           targetWallet.adapter.connect().catch((e) => {
             console.error("Connection error", e);
             setVisible(true);
           });
        }
      }, 100);
    } else {
      setVisible(true);
    }
  };

  const getWalletIcon = (name: string, fallback: string) => {
    const w = wallets.find((w) => w.adapter.name === name);
    return w?.adapter.icon || fallback;
  };

  return (
    <div className="flex flex-col p-6 h-full">
      <div className="mb-6 flex items-center">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="ml-2 text-lg font-semibold text-gray-900">Select Wallet</h2>
      </div>

      <div className="space-y-3 flex-1">
        <button
          onClick={() => handleWalletSelect("Phantom")}
          className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-4 transition-all hover:border-[var(--primary)] hover:shadow-sm"
        >
          <span className="font-medium text-gray-900">Phantom</span>
          <img src={getWalletIcon("Phantom", "https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/phantom/images/icon.png")} alt="Phantom" className="h-6 w-6 rounded-full" />
        </button>
        
        <button
          onClick={() => handleWalletSelect("Solflare")}
          className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-4 transition-all hover:border-[var(--primary)] hover:shadow-sm"
        >
          <span className="font-medium text-gray-900">Solflare</span>
          <img src={getWalletIcon("Solflare", "https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/solflare/images/icon.svg")} alt="Solflare" className="h-6 w-6 rounded-full" />
        </button>

        <button
          onClick={() => handleWalletSelect("Backpack")}
          className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-4 transition-all hover:border-[var(--primary)] hover:shadow-sm"
        >
          <span className="font-medium text-gray-900">Backpack</span>
          <div className="h-6 w-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold">B</div>
        </button>

        <button
          onClick={() => setVisible(true)}
          className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 transition-all hover:border-[var(--primary)] hover:shadow-sm"
        >
          <span className="font-medium text-gray-900">Other wallets</span>
        </button>
        
        {checkingBalance && (
          <div className="mt-4 p-3 bg-blue-50 text-blue-700 text-sm rounded-lg flex items-center gap-2">
            <span className="animate-spin h-4 w-4 border-2 border-blue-700 border-t-transparent rounded-full"></span>
            Checking USDC balance...
          </div>
        )}

        {balanceError && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg text-sm text-red-900">
            <p className="mb-2">
              You need ${balanceError.required} USDC. Your wallet has ${balanceError.actual} USDC.
            </p>
            <a 
              href="https://jup.ag" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-red-700 font-medium hover:underline inline-flex items-center gap-1"
            >
              Get USDC on Jupiter <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-[11px] text-gray-500 mb-2">You'll need USDC in your wallet to donate.</p>
          <a href="https://solana.com/wallets" target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--primary)] hover:underline">
            What's a wallet?
          </a>
        </div>
      </div>
      
      <div className="mt-auto pt-6 flex items-start gap-2 text-[11px] text-gray-400">
        <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
        <p>Your donation is private and cannot be traced on the public ledger.</p>
      </div>
    </div>
  );
}
