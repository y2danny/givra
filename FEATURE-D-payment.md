# Feature D — Payment Processing (Donation via Umbra Encrypted Balances)

## Status
started

## Depends on
Feature C (iframe widget — transaction triggered from Screen 3B/4)

---

## How encrypted balances work for Givra

The donor deposits USDC directly into the ORG's encrypted balance.
The org's encrypted balance accumulates donations with the total hidden.
The org withdraws their total when ready — USDC moves back to their public ATA.

```
Donor ATA (USDC)
    │
    │  deposit(orgWallet, USDC_MINT, amount)
    ▼
Umbra Shielded Pool (on-chain)
    │
    │  credited to org's Encrypted Token Account (ETA)
    ▼
Org's Encrypted Balance
    │  (total amount hidden — only org + Arcium MPC can see it)
    │
    │  org calls withdraw() from dashboard
    ▼
Org's Public ATA (USDC received)
```

---

## Honest privacy disclosure (document in hackathon submission)

What IS hidden:
- The org's total accumulated encrypted balance
- The running total across all donations

What is NOT hidden (per Umbra docs):
- The depositor's wallet address per transaction
- The destination org wallet address
- The gross amount of each individual transaction
- That Umbra is being used

This is still meaningful for Givra — the org's treasury total is private,
and individual donors don't expose their total giving history.
Be upfront about this in the submission. Do not overclaim.

---

## Token: USDC only for MVP

Umbra works with SPL tokens. MVP uses USDC exclusively.
USDC is pegged 1:1 to USD — no price oracle needed.
1 USD = 1 USDC = 1,000,000 base units (6 decimals).

USDC mint addresses:
- Mainnet: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
- Devnet:  `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`

Amount conversion: `BigInt(Math.floor(amountUsd * 1_000_000))`
No CoinGecko. No price feed. USDC = USD.

Amount input: NO maximum. Chips are shortcuts only.

---

## Installation

```bash
npm install @umbra-privacy/sdk @solana/spl-token
```

No special Vite config. SDK is pure TypeScript/WebAssembly, browser-compatible.

---

## Step 1 — Umbra client

```typescript
// src/lib/umbra.ts

import {
  getUmbraClient,
  getUserRegistrationFunction,
  getPublicBalanceToEncryptedBalanceDirectDepositorFunction,
  getEncryptedBalanceToPublicBalanceDirectWithdrawerFunction,
} from '@umbra-privacy/sdk'
import { Connection } from '@solana/web3.js'

const USDC_MINT = import.meta.env.VITE_SOLANA_NETWORK === 'mainnet'
  ? 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
  : '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'

export { USDC_MINT }

export async function getClient(wallet: any) {
  const connection = new Connection(
    import.meta.env.VITE_SOLANA_RPC_URL,
    'confirmed'
  )

  return await getUmbraClient({
    network: import.meta.env.VITE_SOLANA_NETWORK as 'mainnet' | 'devnet',
    connection,
    signer: wallet, // wallet adapter passed in
  })
}
```

---

## Step 2 — Org registration (Feature A, one-time)

The ORG must be registered with Umbra before they can receive encrypted deposits.
Donors do NOT need to register — they deposit from their regular public ATA.

Call this at the end of the Feature A profile save flow:

```typescript
// src/lib/umbra.ts

import { isRegistrationError } from '@umbra-privacy/sdk/errors'

export async function registerOrgIfNeeded(orgWallet: any) {
  const client = await getClient(orgWallet)
  const register = getUserRegistrationFunction({ client })

  try {
    // Registration is idempotent — checks on-chain state, skips completed steps
    // confidential: true → Shared mode → org can query their balance locally
    // anonymous: false → we don't need mixer for encrypted balance model
    const signatures = await register({
      confidential: true,
      anonymous: false,
    })

    console.log(`Registration: ${signatures.length} transaction(s) submitted`)
    // 0 = already registered, 1-2 = new registration steps completed
    return signatures
  } catch (err) {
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
```

Where to call it in Feature A:
```typescript
// After saving org profile to Supabase
setLoadingMessage('Setting up your private wallet…')
await registerOrgIfNeeded(connectedWallet)
setLoadingMessage(null)
```

Show loading state in the UI — this can take 5-15 seconds (dual-instruction pattern).
Copy: "Setting up your private wallet… (one-time setup)"

---

## Step 3 — USDC balance check (Screen 3B)

Before showing the donate button, verify donor has sufficient USDC.

```typescript
// src/lib/donation.ts

import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token'
import { Connection, PublicKey } from '@solana/web3.js'
import { USDC_MINT } from './umbra'

export async function getDonorUSDCBalance(
  walletPubkey: PublicKey
): Promise<number> {
  const connection = new Connection(
    import.meta.env.VITE_SOLANA_RPC_URL,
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
```

Show on Screen 3B (wallet chooser) if balance < donation amount:
"You need $[X] USDC to donate. Your wallet has $[Y] USDC."
Add a "Get USDC →" link to Jupiter swap: https://jup.ag

---

## Step 4 — The donation transaction (deposit into org's encrypted balance)

```typescript
// src/lib/donation.ts

import {
  getClient,
  USDC_MINT,
} from './umbra'
import {
  getPublicBalanceToEncryptedBalanceDirectDepositorFunction,
} from '@umbra-privacy/sdk'
import { isEncryptedDepositError } from '@umbra-privacy/sdk/errors'
import { PublicKey } from '@solana/web3.js'

export interface DonationParams {
  amountUsd:       number
  orgRecipient:    string  // org's wallet pubkey (recipient_pubkey from organizations table)
  campaignId:      string
  donorWallet:     any     // wallet adapter — donor signs this
  donorEmail?:     string
  donorName?:      string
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

  // Get deposit function
  const deposit = getPublicBalanceToEncryptedBalanceDirectDepositorFunction({
    client,
  })

  // Deposit into ORG's encrypted balance (not donor's own balance)
  // This is the key: destinationAddress = org's wallet, not donor's
  // Donor signs and pays from their ATA. Funds credited to org's ETA.
  // Dual-instruction pattern: SDK awaits BOTH handler + Arcium callback.
  // Total time: 5-15 seconds typically.
  try {
    const result = await deposit(
      orgRecipient,     // whose encrypted balance to credit (org)
      USDC_MINT,        // USDC mint
      usdcAmount,       // amount in base units
      {
        awaitCallback: true, // wait for full confirmation
      }
    )

    if (result.callbackStatus !== 'finalized') {
      throw new Error(`Deposit callback status: ${result.callbackStatus}`)
    }

    return {
      queueSignature:    result.queueSignature,
      callbackSignature: result.callbackSignature!,
      refId:             generateRefId(),
    }

  } catch (err) {
    if (isEncryptedDepositError(err)) {
      switch (err.stage) {
        case 'transaction-sign':
          throw new Error('Donation cancelled.')
        case 'account-fetch':
          // Org not registered with Umbra yet
          throw new Error('Organisation wallet not set up for private donations yet.')
        case 'transaction-send':
          throw new Error('Transaction timed out. Your USDC was not charged — please try again.')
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
```

---

## Step 5 — Record in Supabase after deposit confirmed

Called from Screen4Processing after processDonation() resolves:

```typescript
// src/components/pay/Screen4Processing.tsx

const result = await processDonation(params)

// Write to Supabase
const { data } = await supabase
  .from('contributions')
  .insert({
    campaign_id:        params.campaignId,
    queue_signature:    result.queueSignature,    // handler tx
    callback_signature: result.callbackSignature, // Arcium callback tx
    donor_email:        params.isAnonymous ? null : params.donorEmail,
    donor_name:         params.isAnonymous ? null : params.donorName,
    is_anonymous:       params.isAnonymous,
    amount_usd:         params.amountUsd,
    mint:               'USDC',
    reference_id:       result.refId,
    confirmed_at:       new Date().toISOString(),
  })
  .select()
  .single()

// Update campaign totals
await supabase.rpc('increment_campaign_totals', {
  p_campaign_id: params.campaignId,
  p_amount_usd:  params.amountUsd,
})

// Advance to done screen
setScreen('done')
setRefId(result.refId)
```

---

## Schema additions for contributions table

```sql
-- Replace tx_signature with two signature columns for dual-instruction pattern
ALTER TABLE contributions
ADD COLUMN IF NOT EXISTS queue_signature    text,
ADD COLUMN IF NOT EXISTS callback_signature text,
ADD COLUMN IF NOT EXISTS amount_usd         numeric,
ADD COLUMN IF NOT EXISTS reference_id       text;

-- Make tx_signature nullable (was required before)
ALTER TABLE contributions
ALTER COLUMN tx_signature DROP NOT NULL;
```

Update the increment RPC function:
```sql
CREATE OR REPLACE FUNCTION increment_campaign_totals(
  p_campaign_id UUID,
  p_amount_usd  NUMERIC
) RETURNS void AS $$
BEGIN
  UPDATE campaigns
  SET
    total_raised = total_raised + p_amount_usd,
    donor_count  = donor_count + 1,
    updated_at   = now()
  WHERE id = p_campaign_id;
END;
$$ LANGUAGE plpgsql;
```

---

## Step 6 — Org withdraws (dashboard)

The org withdraws their accumulated encrypted balance back to their public ATA.
This brings their donations from the shielded pool into their regular wallet.

```typescript
// src/lib/umbra.ts

import {
  getEncryptedBalanceToPublicBalanceDirectWithdrawerFunction,
} from '@umbra-privacy/sdk'
import { isEncryptedWithdrawalError } from '@umbra-privacy/sdk/errors'

export async function withdrawOrgBalance(
  orgWallet: any,
  amountUsd: number,
  recipientAddress: string
) {
  const usdcAmount = BigInt(Math.floor(amountUsd * 1_000_000))
  const client = await getClient(orgWallet)

  const withdraw = getEncryptedBalanceToPublicBalanceDirectWithdrawerFunction({
    client,
  })

  try {
    const result = await withdraw(
      recipientAddress, // org's public ATA destination
      USDC_MINT,
      usdcAmount,
      { awaitCallback: true }
    )

    if (result.callbackStatus !== 'finalized') {
      throw new Error(`Withdrawal callback: ${result.callbackStatus}`)
    }

    return result
  } catch (err) {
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
```

### Dashboard UI (Feature B — update)

The campaign detail page gets a "Withdraw to wallet" button.
This is NOT a custodial withdrawal — the org is pulling from THEIR OWN
encrypted balance that accumulated from donations.

```
┌──────────────────────────────────────────────────┐
│  Encrypted balance                                │
│  Query balance to see current total              │
│  Recipient: 7xKX...tg2F                          │
│                          [Withdraw to wallet →]   │
└──────────────────────────────────────────────────┘
```

Note: to show the exact USDC balance, call queryEncryptedBalance
(see Umbra SDK: Query State). This requires org to be in Shared mode
(confidential: true at registration — which we set above).

---

## Screen 4 (Processing) — updated copy and timing

Dual-instruction pattern takes 5-15 seconds (Handler + Arcium MPC callback).
Update Screen4Processing:

Steps shown:
1. ✓ Wallet connected
2. ⟳ Processing donation (this is the slow step — Arcium round-trip)
3. ○ Confirming receipt

Copy:
- Heading: "Processing your donation…"
- Sub-text: "Private donations take a few extra seconds."
- Footer: "Do not close this tab"

Do NOT say: Arcium, MPC, encrypted, blockchain, shielded pool.

---

## Screen 3B (Wallet chooser) — additions

Add below the wallet list:

1. "You'll need USDC in your wallet to donate."
   (small muted text, 11px)

2. If balance check fails → inline error:
   "You need $[X] USDC. Your wallet has $[Y] USDC.
   [Get USDC on Jupiter →]"

3. Privacy statement (already in spec):
   "Your donation is private and cannot be traced on the public ledger."

---

## Environment variables

```bash
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com
VITE_SOLANA_NETWORK=devnet
# Switch to mainnet before hackathon submission:
# VITE_SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY
# VITE_SOLANA_NETWORK=mainnet
```

---

## Dependencies

```bash
npm install @umbra-privacy/sdk @solana/spl-token
```

---

## Hackathon submission — honest disclosures

1. Individual deposit amounts visible per transaction (Umbra limitation)
   → Org's total encrypted balance is hidden
   → Frame as: "treasury privacy, not per-transaction stealth"

2. Org must register before receiving donations
   → First-time setup takes 5-15s and 1-2 wallet signatures

3. Dual-instruction latency: 5-15 seconds per donation
   → Known Arcium MPC round-trip — not a bug

4. USDC only — donors need USDC not SOL
   → Add Jupiter "Get USDC" link in wallet chooser

5. No automated withdrawal — org manually withdraws from dashboard
   → Post-hackathon: automate with a relayer

---

## Key SDK docs

- Creating a Client: https://sdk.umbraprivacy.com/sdk/creating-a-client
- Wallet Adapters: https://sdk.umbraprivacy.com/sdk/wallet-adapters
- Registration: https://sdk.umbraprivacy.com/sdk/registration
- Deposit: https://sdk.umbraprivacy.com/sdk/deposit
- Withdraw: https://sdk.umbraprivacy.com/sdk/withdraw
- Query State: https://sdk.umbraprivacy.com/sdk/query
- Full index: https://sdk.umbraprivacy.com/llms.txt
