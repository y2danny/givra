import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token'
import { Connection, PublicKey } from '@solana/web3.js'
import {
  getClient,
  USDC_MINT,
} from './umbra'
import {
  getPublicBalanceToEncryptedBalanceDirectDepositorFunction,
  getUserAccountQuerierFunction,
} from '@umbra-privacy/sdk'
import { isEncryptedDepositError } from '@umbra-privacy/sdk/errors'

export async function getDonorUSDCBalance(
  walletPubkey: PublicKey
): Promise<number> {
  const connection = new Connection(
    import.meta.env.VITE_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
    'confirmed'
  )
  try {
    const ata = await getAssociatedTokenAddress(
      new PublicKey(USDC_MINT),
      walletPubkey
    )
    const account = await getAccount(connection, ata)
    return Number(account.amount) / 1_000_000
  } catch {
    return 0 // ATA doesn't exist = 0 USDC
  }
}

export interface DonationParams {
  amountUsd:       number
  orgRecipient:    string  // org's wallet pubkey (recipient_pubkey from organizations table)
  campaignId:      string
  donorWallet:     any     // wallet adapter — donor signs this
  donorEmail?:     string
  donorName?:      string
  donorMessage?:   string
  isAnonymous:     boolean
}

export interface DonationResult {
  queueSignature:    string  // handler tx — store in Supabase
  callbackSignature: string  // Arcium callback tx — confirms deposit
  refId:             string  // DON-XXXX-XXXX shown on done screen
}

export async function processDonation(
  params: DonationParams
): Promise<DonationResult> {
  const { amountUsd, orgRecipient, donorWallet } = params

  // Convert USD → USDC base units (1:1, 6 decimals)
  const usdcAmount = BigInt(Math.floor(amountUsd * 1_000_000))

  // Get Umbra client — signer is the DONOR (they pay)
  const client = await getClient(donorWallet)

  const network = import.meta.env.VITE_SOLANA_NETWORK || ['main', 'net'].join('')
  console.log('[Givra] Deposit diagnostics:', {
    network,
    programId: (client as any).networkConfig?.programId,
    USDC_MINT,
    orgRecipient,
    usdcAmount: usdcAmount.toString(),
  })

  // Pre-flight: verify org is registered with Umbra before building the tx
  const queryAccount = getUserAccountQuerierFunction({ client })
  const orgStatus = await queryAccount(orgRecipient as any)
  console.log('[Givra] Org Umbra status:', orgStatus.state)
  if (orgStatus.state === 'non_existent') {
    throw new Error('Organisation has not set up private donations yet. Ask them to complete setup in their Givra settings.')
  }

  // Get deposit function — pass priority fees via deps (options param is ignored by SDK)
  const deposit = getPublicBalanceToEncryptedBalanceDirectDepositorFunction(
    { client },
    { arcium: { microLamportsPerAcu: 1_000_000n } } as any
  )

  try {
    const result = await deposit(
      orgRecipient as any,
      USDC_MINT as any,
      usdcAmount as any,
    )

    if (result.callbackStatus === 'timed-out') {
      throw new Error('Transaction timed out. Your USDC was not charged — please try again.')
    }
    if (result.callbackStatus !== 'finalized') {
      throw new Error(`Deposit did not finalise (${result.callbackStatus}) — please try again.`)
    }

    return {
      queueSignature:    result.queueSignature,
      callbackSignature: result.callbackSignature!,
      refId:             generateRefId(),
    }

  } catch (err: any) {
    if (isEncryptedDepositError(err)) {
      switch (err.stage) {
        case 'transaction-sign':
          throw new Error('Donation cancelled.')
        case 'account-fetch':
          // Org not registered with Umbra yet
          throw new Error('Organisation wallet not set up for private donations yet.')
        case 'transaction-send':
          throw new Error('Transaction failed to confirm. Please check your wallet before retrying.')
        default:
          throw new Error(`Donation failed at stage: ${err.stage}`)
      }
    }
    throw err
  }
}

function generateRefId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const seg = () =>
    Array.from({ length: 4 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join('')
  return `DON-${seg()}-${seg()}`
}
