# Feature B — Campaign Detail Page

## Status
🔲 Not started
## Depends on
Feature A (profile must exist for embed code to carry branding)

## What this is
The per-campaign management page. Organiser clicks a campaign from their list
and lands here. Shows live stats, the embed code, the donations table, and
the withdraw action.

---

## User journey

1. Organiser is on `/dashboard` — sees their campaign list (already built)
2. Clicks a campaign row or "View" button
3. Lands on `/dashboard/campaigns/[id]`
4. Sees: campaign stats, embed code, donations table, withdraw button
5. Copies embed code → pastes on their website → widget goes live
6. As donations come in → donations table updates (polling every 30s)
7. When ready to withdraw → clicks Withdraw → signs with wallet → funds move

---

## Route
`/dashboard/campaigns/[id]`

---

## Page sections (top to bottom)

### 1. Campaign header
- Campaign name (large, bold)
- Status badge: Active / Closed / Goal reached
- Edit button → opens edit modal (name, goal, end date only — not wallet)
- Created date

### 2. Stats row — 4 metric cards
| Metric | Source |
|--------|--------|
| Total raised | SUM of contributions.amount for this campaign |
| Goal | campaigns.goal_amount |
| Progress % | (raised / goal) × 100 |
| Donor count | COUNT of contributions for this campaign |

Progress bar below the 4 cards — filled to % in org primary colour.

### 3. Embed code section
Two tabs: **iframe** and **SDK**

iframe tab (default):
```html
<iframe
  src="https://pay.givra.so/c/[slug]?primary=[color]&logo=[logo_url]"
  width="420"
  style="border:none; border-radius:16px;"
/>
```

SDK tab:
```html
<script src="https://js.givra.so/v1/embed.js"
        data-campaign="[slug]"
        data-primary="[color]"></script>
```

Copy button on each tab — copies to clipboard → button text changes to
"Copied ✓" for 2s then resets.

Note below: "Your donor widget is live at pay.givra.so/c/[slug]"
with a "Preview →" link that opens the iframe URL in a new tab.

### 4. Donations table

Columns:
| Column | Value |
|--------|-------|
| Time | contributions.created_at — relative ("2 min ago") and absolute on hover |
| Donor | contributions.donor_name OR "Anonymous" if is_anonymous = true |
| Amount | contributions.amount formatted as currency |
| Status | Always "Privately confirmed" with pulsing cerulean dot |
| Ref ID | contributions.reference_id (e.g. DON-A4F2-9X1B) |

No tx hash column. No Solscan link. Privacy by default.

Empty state (no donations yet):
```
[Shield icon]
No donations yet
Share your embed code to start receiving private donations.
```

Pagination: 20 rows per page. Show total count above table.
CSV export button — downloads all contributions for this campaign.
Polling: refetch every 30 seconds using `setInterval` + Supabase query.

### 5. Funds received section

IMPORTANT: Givra is NOT a custodian. There is no withdraw step.
Funds flow directly: donor wallet → Umbra private transfer → org's
recipient_pubkey. Givra never holds funds at any point.

Show a simple received summary:

```
┌──────────────────────────────────────────────────┐
│  Total received                                   │
│  $23,450.00                                       │
│  Sent directly to: 7xKX...tg2F                   │
│                        [View wallet on Solscan ↗] │
└──────────────────────────────────────────────────┘
```

- Amount = SUM of contributions.amount for this campaign from Supabase
- Wallet = org.recipient_pubkey from organizations table
- "View wallet" opens https://solscan.io/account/[recipient_pubkey]
  in a new tab — lets org verify on-chain receipts themselves
- NO withdraw button. NO modal. NO signing required.
  The money is already in the org's wallet.

### 6. Danger zone (collapsed by default)
- Close campaign button → confirmation modal → sets status = 'closed'
- Closed campaigns still show full donation history
- Cannot reopen once closed

---

## Data fetching

### Campaign data
```typescript
const { data: campaign } = await supabase
  .from('campaigns')
  .select('*, organizations(*)')
  .eq('id', campaignId)
  .eq('org_id', orgId)   // security: only show if belongs to this org
  .single()
```

### Contributions
```typescript
const { data: contributions, count } = await supabase
  .from('contributions')
  .select('*', { count: 'exact' })
  .eq('campaign_id', campaignId)
  .order('created_at', { ascending: false })
  .range(page * 20, (page + 1) * 20 - 1)
```

### Stats aggregation
```typescript
const { data: stats } = await supabase
  .from('contributions')
  .select('amount.sum(), id.count()')
  .eq('campaign_id', campaignId)
  .single()
```

---

## Component breakdown

```
/dashboard/campaigns/[id]/page.tsx
  CampaignDetailPage
    CampaignHeader           ← name, status, edit button
    StatsRow                 ← 4 metric cards + progress bar
    EmbedCodeSection         ← iframe/SDK tabs + copy buttons
    DonationsTable           ← table, pagination, polling, CSV export
    WithdrawSection          ← balance display + withdraw button
    WithdrawModal            ← confirmation modal
    DangerZone               ← close campaign
```

---

## Security rules
- Verify campaign belongs to connected wallet's org on every page load
- If campaign not found or doesn't belong to org → redirect to /dashboard
- Withdraw action: re-verify ownership before constructing transaction

---

## Embed code URL construction
```typescript
const embedUrl = new URL(`https://pay.givra.so/c/${campaign.slug}`)
embedUrl.searchParams.set('primary', org.primary_color || '3AAFD4')
if (org.logo_url) embedUrl.searchParams.set('logo', org.logo_url)
if (org.name) embedUrl.searchParams.set('org', encodeURIComponent(org.name))
if (campaign.cta_text) embedUrl.searchParams.set('cta', campaign.cta_text)
```

---

## Dependencies needed
- `date-fns` — relative time formatting ("2 min ago")
- `papaparse` — CSV export
- Supabase JS client (already installed)
