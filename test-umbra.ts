import { getUmbraClient, getUserRegistrationFunction } from '@umbra-privacy/sdk';

async function main() {
  const mockWallet = {
    publicKey: { toBase58: () => '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU' },
    signMessage: async (msg: Uint8Array) => new Uint8Array(64),
    signTransaction: async (tx: any) => tx,
    signAllTransactions: async (txs: any[]) => txs,
  };

  const signer = {
    address: mockWallet.publicKey.toBase58(),
    signMessage: mockWallet.signMessage,
    signTransaction: mockWallet.signTransaction,
    signAllTransactions: mockWallet.signAllTransactions,
  };

  try {
    const client = await getUmbraClient({
      network: 'devnet',
      rpcUrl: 'https://api.devnet.solana.com',
      rpcSubscriptionsUrl: 'wss://api.devnet.solana.com',
      signer: signer as any,
    });

    const register = getUserRegistrationFunction({ client });
    await register({
      confidential: true,
      anonymous: false,
    });
  } catch (err: any) {
    console.error("ERROR CAUGHT:");
    console.error(err.stack || err);
  }
}

main();
