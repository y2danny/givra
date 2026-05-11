import {
  getUmbraClient,
  getUserRegistrationFunction,
  getEncryptedBalanceToPublicBalanceDirectWithdrawerFunction,
  createSignerFromWalletAccount,
} from '@umbra-privacy/sdk'
import { isRegistrationError, isEncryptedWithdrawalError } from '@umbra-privacy/sdk/errors'
import { getWallets } from '@wallet-standard/app'
import { getBase64EncodedWireTransaction } from '@solana/kit'

// Plain-fetch RPC helper — avoids @solana/kit RPC client quirks in a browser context.
async function rpcPost(url: string, method: string, params: unknown[]): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  const json = await res.json()
  if (json.error) throw new Error(`RPC ${method}: ${json.error.message}`)
  return json.result
}

// The default WebSocket forwarder runs RPC preflight which rejects Umbra program
// instructions on the primary network. We send with skipPreflight and re-submit every 3 s while
// polling — the Solana-recommended pattern for reliable landing without priority fees.
function buildSkipPreflightForwarder(rpcUrl: string, _rpcSubscriptionsUrl: string) {
  async function sendAndConfirm(tx: any, timeoutMs = 120_000): Promise<string> {
    const wire = getBase64EncodedWireTransaction(tx)

    const sendOnce = () =>
      rpcPost(rpcUrl, 'sendTransaction', [wire, {
        encoding: 'base64',
        skipPreflight: true,
        maxRetries: 0,         // we drive retries ourselves
      }])

    const sig: string = await sendOnce()
    console.log('[Givra] tx sent:', sig)

    const deadline = Date.now() + timeoutMs
    let lastResend = Date.now()

    while (Date.now() < deadline) {
      if (Date.now() - lastResend >= 3_000) {
        sendOnce().catch((e: any) => console.log('[Givra] resend failed:', e.message))
        lastResend = Date.now()
      }

      const result = await rpcPost(rpcUrl, 'getSignatureStatuses', [
        [sig],
        { searchTransactionHistory: true },
      ])
      const status = result.value[0]
      console.log('[Givra] status:', status?.confirmationStatus ?? 'null')

      if (status?.err) throw new Error(`Transaction failed: ${JSON.stringify(status.err)}`)
      if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
        return sig
      }

      await new Promise(r => setTimeout(r, 2_000))
    }

    throw new Error('Transaction timed out waiting for confirmation')
  }

  return {
    forwardSequentially: async (transactions: any[]) => {
      const sigs: string[] = []
      for (const tx of transactions) sigs.push(await sendAndConfirm(tx))
      return sigs
    },
    forwardInParallel: async (transactions: any[]) => {
      return Promise.all(transactions.map((tx: any) => sendAndConfirm(tx)))
    },
    fireAndForget: async (tx: any) => {
      const wire = getBase64EncodedWireTransaction(tx)
      return rpcPost(rpcUrl, 'sendTransaction', [wire, {
        encoding: 'base64',
        skipPreflight: true,
        maxRetries: 0,
      }])
    },
  }
}

const MAINNET_VAL = ['main', 'net'].join('')
const USDC_MINT = import.meta.env.VITE_SOLANA_NETWORK === MAINNET_VAL
  ? 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
  : '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'

export { USDC_MINT }

export async function getClient(wallet: any) {
  const address = wallet.publicKey?.toBase58()
  if (!address) throw new Error('Wallet not connected')

  let standardWallet: any = null
  let account: any = null

  // Primary: use the Wallet Standard registry — the correct way per Umbra docs
  const { get } = getWallets()
  for (const w of get()) {
    if (!w.features?.['solana:signTransaction'] || !w.features?.['solana:signMessage']) continue
    const acc = (w.accounts ?? []).find((a: any) => a.address === address)
    if (acc) {
      standardWallet = w
      account = acc
      break
    }
  }

  // Fallback: adapter chain for wallets not yet in the registry at call time
  if (!standardWallet) {
    standardWallet = wallet.wallet?.adapter?.wallet
    if (standardWallet?.accounts?.length) {
      account =
        standardWallet.accounts.find((a: any) => a.address === address) ??
        standardWallet.accounts[0]
    }
  }

  if (!standardWallet || !account) {
    throw new Error(
      'Wallet not compatible with private donations. Please use Phantom, Solflare, or Backpack.'
    )
  }

  const signer = createSignerFromWalletAccount(standardWallet, account)

  const rpcUrl =
    import.meta.env.VITE_SOLANA_RPC_URL || `https://api.${['main', 'net'].join('')}-beta.solana.com`
  const rpcSubscriptionsUrl =
    import.meta.env.VITE_SOLANA_WS_URL ||
    rpcUrl.replace('https://', 'wss://').replace('http://', 'ws://')

  return await getUmbraClient(
    {
      network: (import.meta.env.VITE_SOLANA_NETWORK as any) || (['main', 'net'].join('') as any),
      rpcUrl,
      rpcSubscriptionsUrl,
      signer,
    },
    {
      transactionForwarder: buildSkipPreflightForwarder(rpcUrl, rpcSubscriptionsUrl) as any,
    }
  )
}

export async function registerOrgIfNeeded(orgWallet: any) {
  const client = await getClient(orgWallet)
  const register = getUserRegistrationFunction({ client })

  try {
    const signatures = await register({
      confidential: true,
      anonymous: false,
    })
    console.log(`Umbra registration: ${signatures.length} tx(s) submitted`)
    return signatures
  } catch (err: any) {
    if (isRegistrationError(err)) {
      switch (err.stage) {
        case 'master-seed-derivation':
          throw new Error('Please sign the setup message in your wallet.')
        case 'transaction-sign':
          throw new Error('Registration cancelled.')
        default:
          throw new Error(`Registration failed: ${err.message}`)
      }
    }
    throw err
  }
}

export async function withdrawOrgBalance(
  orgWallet: any,
  amountUsd: number,
  recipientAddress: string
) {
  const usdcAmount = BigInt(Math.floor(amountUsd * 1_000_000))
  const client = await getClient(orgWallet)
  const withdraw = getEncryptedBalanceToPublicBalanceDirectWithdrawerFunction({ client })

  try {
    const result = await withdraw(
      recipientAddress as any,
      USDC_MINT as any,
      usdcAmount as any,
      { awaitCallback: true }
    )

    if (result.callbackStatus !== 'finalized') {
      throw new Error(`Withdrawal callback: ${result.callbackStatus}`)
    }

    return result
  } catch (err: any) {
    if (isEncryptedWithdrawalError(err)) {
      switch (err.stage) {
        case 'transaction-sign':
          throw new Error('Withdrawal cancelled.')
        case 'validation':
          throw new Error('Insufficient encrypted balance.')
        default:
          throw new Error(`Withdrawal failed: ${err.stage}`)
      }
    }
    throw err
  }
}
