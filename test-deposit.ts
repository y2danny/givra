import { getUmbraClient, getPublicBalanceToEncryptedBalanceDirectDepositorFunction, createInMemorySigner } from '@umbra-privacy/sdk';
import { Connection, PublicKey } from '@solana/web3.js';

async function main() {
  const signer = await createInMemorySigner();
  
  const client = await getUmbraClient({
    network: 'devnet',
    rpcUrl: 'https://api.devnet.solana.com',
    rpcSubscriptionsUrl: 'wss://api.devnet.solana.com',
    signer,
  });

  const deposit = getPublicBalanceToEncryptedBalanceDirectDepositorFunction({ client });

  // Overriding transactionForwarder to intercept the transaction and print it instead of sending
  (client as any).transactionForwarder = {
    sendAndConfirmTransaction: async (tx: any) => {
      console.log("Transaction intercepted!");
      console.log(JSON.stringify(tx, null, 2));
      return { signature: 'mock-signature' };
    }
  };

  try {
    const usdcAmount = 10_000_000n; // 10 USDC
    const USDC_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';

    console.log("Building deposit...");
    const result = await deposit(
      signer.address as any,
      USDC_MINT as any,
      usdcAmount as any,
      { awaitCallback: false }
    );
    console.log("Done!", result);
  } catch (err: any) {
    console.error("ERROR CAUGHT:");
    console.error(err.stack || err);
  }
}

main();
