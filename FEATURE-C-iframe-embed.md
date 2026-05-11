# Feature C — Iframe Embed (Donor Widget)

## Status
🔲 Not started
## Depends on
Feature A (org branding), Feature B (campaign data + contributions write)

## What this is
The standalone donor-facing widget. Lives at `pay.givra.so/c/[slug]` (or
`/pay/[slug]` in development). No nav, no footer, no Givra marketing chrome.
Just the donation flow. This is what gets embedded in the org's website via
the iframe snippet from Feature B.

---

## Route
`/pay/[slug]` — completely separate layout from the dashboard.
Must use a blank layout (no dashboard sidebar, no nav).

In Next.js app router:
```
/app/pay/[slug]/layout.tsx   ← blank layout, just renders children
/app/pay/[slug]/page.tsx     ← the widget
```

The layout.tsx must have:
```typescript
export const metadata = { robots: 'noindex' }
// don't index embed pages in search engines
```

---

## URL params (all optional, fall back to org defaults)
| Param | Example | Effect |
|-------|---------|--------|
| `primary` | `?primary=3AAFD4` | CTA button + progress bar colour |
| `logo` | `?logo=https://...` | Org logo in widget header |
| `org` | `?org=Water%20Fund` | Org name in widget header |
| `cta` | `?cta=Donate` | Button text |
| `amounts` | `?amounts=10,25,50,100` | Quick-pick chip values |

All params are validated server-side. Malformed hex → fallback to #3AAFD4.
Non-CDN logo URLs → ignore, show org name as text instead.

---

## Widget screens (6 total)

### Screen 1 — Amount
State: `amount` (number), `selectedChip` (number | null)

Elements:
- Org logo + name header (from URL params or campaign.org)
- Campaign title
- Progress bar (total_raised / goal_amount) in primary colour
- "X raised of Y goal · Z donors" below bar
- Large amount display: `$[amount]`
- Quick-pick chips (from ?amounts param or campaign.quick_amounts)
- Primary CTA button: "[cta] $[amount]" — disabled if amount === 0
- Attribution footer: "Secured by Givra" (11px)

Transitions to: Screen 2 on CTA click

### Screen 2 — Details (optional)
State: `email` (string), `name` (string), `message` (string), `isAnon` (bool)
Skip this screen entirely if campaign has no required fields configured.
In that case go directly from Screen 1 → Screen 3.

Elements:
- Back arrow → Screen 1
- Email input (required by default)
- Name input (optional)
- Message input (optional)
- Anonymous toggle
- Continue button → validates email format → Screen 3

### Screen 3 — Payment method
Elements:
- Back arrow → Screen 2
- Summary: "Donating $[amount] to [campaign name]"
- Card option (primary, listed first) — NOT BUILT YET. Show as coming soon
  or grey it out with "Coming soon" badge. Do not wire it up.
- Wallet option → Screen 3B
- Privacy statement: "Your donation is private and cannot be traced
  on the public ledger." (11px, muted, with shield icon)

### Screen 3B — Wallet chooser
Elements:
- Phantom row → triggers wallet connect + transaction flow
- Solflare row → same
- Backpack row → same
- "What's a wallet?" link → inline tooltip (2 sentences max, no new tab)

On wallet row click:
1. Connect wallet via `@solana/wallet-adapter-react`
2. If already connected → skip to transaction
3. Transition to Screen 4

### Screen 4 — Processing
Elements:
- Spinner in primary colour
- "Processing your donation…"
- "This usually takes a few seconds."
- 3-step progress:
  1. ✓ Wallet connected
  2. ⟳ Confirming donation (active)
  3. ○ Generating receipt
- "Do not close this tab" (9px, muted)
- Auto-advances to Screen 5 on tx confirmation

Transaction flow happens here (see Feature D).

### Screen 5 — Done
Elements:
- Animated green check circle
- "Thank you!"
- "Your $[amount] donation is confirmed and private."
- Receipt card:
  - Campaign name
  - Amount
  - Reference ID: DON-[4 chars]-[4 chars] (generated server-side)
  - NO Solscan link — privacy by default
- "A receipt has been sent to [email]" (if email provided)
- "Donate again" ghost button → resets to Screen 1
- Share row: copy campaign link icon

---

## Data flow

### On page load
```typescript
// 1. Fetch campaign config from API
const res = await fetch(`/api/embed/${slug}`)
const { campaign, theme } = await res.json()

// 2. Merge URL params over DB values
const primaryColor = searchParams.get('primary') || theme.primary_color || '3AAFD4'
const logoUrl = searchParams.get('logo') || theme.logo_url || null
const orgName = searchParams.get('org') || campaign.org_name
```

### API route: GET /api/embed/[slug]
```typescript
// /app/api/embed/[slug]/route.ts
export async function GET(req, { params }) {
  const { data: campaign } = await supabase
    .from('campaigns')
    .select('*, organizations(name, logo_url, primary_color, recipient_pubkey)')
    .eq('slug', params.slug)
    .eq('status', 'active')
    .single()

  if (!campaign) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({
    campaign: {
      id: campaign.id,
      name: campaign.name,
      goal_amount: campaign.goal_amount,
      total_raised: campaign.total_raised,
      donor_count: campaign.donor_count,
      slug: campaign.slug,
      recipient_pubkey: campaign.organizations.recipient_pubkey,
    },
    theme: {
      primary_color: campaign.organizations.primary_color || '3AAFD4',
      logo_url: campaign.organizations.logo_url,
      org_name: campaign.organizations.name,
      cta_text: campaign.cta_text || 'Donate',
      quick_amounts: campaign.quick_amounts || [10, 25, 50, 100],
    }
  })
}
```

---

## State machine (widget screens)

```typescript
type Screen = 'amount' | 'details' | 'method' | 'wallet' | 'processing' | 'done' | 'error'

const [screen, setScreen] = useState<Screen>('amount')
const [amount, setAmount] = useState<number>(0)
const [donorInfo, setDonorInfo] = useState({ email: '', name: '', message: '', isAnon: false })
const [txResult, setTxResult] = useState<{ refId: string } | null>(null)
const [error, setError] = useState<string | null>(null)
```

Screen transitions:
```
amount → details (if campaign requires donor info)
amount → method (if no donor info required)
details → method
method → wallet (donor picks wallet option)
wallet → processing (wallet connected, tx submitted)
processing → done (tx confirmed)
processing → error (tx failed)
error → method (retry)
done → amount (donate again)
```

---

## Styling rules
- NO Tailwind classes that depend on config — use inline styles
- Import Givra CSS tokens from givra-tokens.css OR hardcode the hex values
- Primary colour comes from URL param / DB — applied via CSS custom property:
  ```typescript
  document.documentElement.style.setProperty('--primary', `#${primaryColor}`)
  ```
- Widget max-width: 420px, centered
- Full-screen on mobile (< 640px viewport)
- Font: system sans-serif stack (no Google Fonts — keep it fast)

---

## Error states (all screens)
| Trigger | Screen | Copy shown |
|---------|--------|-----------|
| Campaign not found | Immediate | "This campaign is not available." |
| Campaign closed | Immediate | "This campaign has ended." |
| Campaign at hard cap | Screen 1 | Progress bar full, button: "Goal reached" |
| Invalid email | Screen 2 | "Enter a valid email address" |
| Wallet rejected | Screen 4 | "Donation cancelled. Try again?" + retry button |
| Insufficient balance | Screen 4 | "Not enough in your wallet. Try a different amount?" |
| Tx failed on chain | Screen 4 | "Didn't go through. Try again?" + retry button |
| Network error | Screen 4 | "Something went wrong. Try again?" |

---

## Post-donation API write (on tx confirmation)
```typescript
// Called from processing screen after tx confirms
await fetch('/api/contributions', {
  method: 'POST',
  body: JSON.stringify({
    campaign_id: campaign.id,
    tx_signature: txSignature,
    donor_email: donorInfo.email || null,
    donor_name: donorInfo.name || null,
    donor_message: donorInfo.message || null,
    is_anonymous: donorInfo.isAnon,
    amount: amount,
    mint: 'SOL',
  })
})
```

---

## Component breakdown
```
/app/pay/[slug]/
  layout.tsx              ← blank layout
  page.tsx                ← fetches campaign, renders widget
    DonorWidget           ← screen state machine
      WidgetHeader        ← org logo + name + close
      Screen1Amount       ← progress, amount input, chips, CTA
      Screen2Details      ← email, name, message, anon toggle
      Screen3Method       ← card (disabled) + wallet option + privacy line
      Screen3BWallet      ← wallet list + connect flow
      Screen4Processing   ← spinner + step progress
      Screen5Done         ← check, receipt card, donate again
      WidgetFooter        ← "Secured by Givra"
```

---

## iframe allow attributes
When org pastes the iframe, advise them to include:
```html
<iframe
  src="https://pay.givra.so/c/[slug]"
  allow="clipboard-write"
  style="border:none; border-radius:16px; width:420px; height:580px;"
/>
```
`clipboard-write` is needed for the "Copy link" button on the done screen.

---

## Dependencies needed
- `@solana/wallet-adapter-react`
- `@solana/wallet-adapter-wallets` (Phantom, Solflare, Backpack adapters)
- `@solana/web3.js`
- Supabase JS client
