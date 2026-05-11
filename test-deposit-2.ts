import { getUmbraClient, getPublicBalanceToEncryptedBalanceDirectDepositorFunction, createInMemorySigner } from '@umbra-privacy/sdk';

async function main() {
  const signer = await createInMemorySigner();
  
  const client = await getUmbraClient({
    network: 'devnet',
    rpcUrl: 'https://rpc.ankr.com/solana_devnet',
    rpcSubscriptionsUrl: 'wss://rpc.ankr.com/solana_devnet',
    signer,
  });

  const deposit = getPublicBalanceToEncryptedBalanceDirectDepositorFunction({ client });

  // Mock sendAndConfirmTransaction to see the raw transaction
  (client as any).transactionForwarder = {
    sendAndConfirmTransaction: async (tx: any) => {
      console.log("Transaction intercepted!");
      console.log(tx);
      // Let's look at the instructions
      console.log("Instructions length:", tx.message.instructions.length);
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
