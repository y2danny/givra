# Givra — Architecture

## Overview: three layers

```
┌─────────────────────────────────────────────────┐
│  LAYER 1 — INTEGRATION SURFACE                  │
│  iframe embed · JS SDK · CMS plugins            │
│  Host org drops one line of HTML. Done.         │
├─────────────────────────────────────────────────┤
│  LAYER 2 — SERVICES                             │
│  REST API · Indexer · Onramp orchestrator       │
│  Auth · Webhooks · Audit export                 │
├─────────────────────────────────────────────────┤
│  LAYER 3 — PROTOCOL (on-chain)                  │
│  Anchor programs on Solana Mainnet              │
│  Campaign vault · Contribute · Withdraw         │
└─────────────────────────────────────────────────┘
```

## Layer 3 — Protocol (Solana / Anchor)

### Programs

**campaign_program** (`src/programs/campaign/`)
- `initialize_campaign(goal, start, end, recipient, accepted_mints)` — creates campaign PDA
- `update_campaign(...)` — organizer can update metadata pre-launch
- `close_campaign()` — marks campaign as closed, prevents new contributions

**vault_program** (`src/programs/vault/`)
- Campaign vault is a PDA derived from `[b"vault", campaign_pubkey]`
- Holds SOL or USDC deposited by contributors
- Only the campaign program can instruct withdrawals

**contribute_program** (`src/programs/contribute/`)
- `contribute(amount, campaign_id, donor_metadata_hash)` — transfers funds to vault PDA,
  emits a contribution event with: donor_pubkey (or zero for anon), amount, mint,
  campaign_id, unix_timestamp
- This on-chain event IS the donor's receipt

**withdraw_program** (`src/programs/withdraw/`)
- `withdraw(amount)` — organizer signs, funds leave vault → recipient wallet
- MVP: single-signer. v1.3: multisig via Squads SDK

### Accepted mints (MVP)
- SOL (native)
- USDC (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` on mainnet)

### Key PDAs
```
campaign PDA  = [b"campaign", organizer_pubkey, campaign_slug]
vault PDA     = [b"vault", campaign_pda]
contribution  = [b"contrib", campaign_pda, contributor_pubkey, unix_ts]
```

### RPC / infrastructure
- **Primary RPC:** Helius (helius.dev) — managed, reliable, webhook support
- **Backup RPC:** Triton
- **Program framework:** Anchor 0.30.x
- **Wallet adapter:** `@solana/wallet-adapter-react`

---

## Layer 2 — Services

### API gateway (`apps/api/`)
- **Runtime:** Node.js 20 + Fastify
- **Auth:** Sign-in-with-Solana (SIWS) for organizers. API keys for server-to-server.
- **Database:** PostgreSQL via Supabase (managed)
- **ORM:** Drizzle ORM
- **Hosting:** Railway

#### Core endpoints (MVP)
```
POST   /campaigns                  Create campaign (organizer)
GET    /campaigns/:id              Get campaign state + stats
GET    /campaigns/:id/contributions  List contributions (organizer)
POST   /contributions              Record off-chain contribution metadata
GET    /embed/:id                  Serve embed config (theme, amounts, org)
POST   /auth/siws                  Sign-in with Solana
POST   /webhooks/onramp            Receive onramp confirmation (v1.1)
GET    /campaigns/:id/export       CSV export of contributions
```

### Indexer (`apps/indexer/`)
- Subscribes to Helius webhooks for campaign program logs
- Parses contribution events → writes to `contributions` table
- Parses withdraw events → writes to `withdrawals` table
- Runs as a separate Node.js worker on Railway
- Does NOT block the donor UX — Screen 5 (Done) fires on tx confirmation,
  not on indexer catch-up

### Onramp orchestrator (`apps/api/src/onramp/`) — v1.1
- Abstracts Onramper aggregator (covers Moonpay, Coinbase Onramp, etc.)
- Flow: card details → Onramper iframe → USDC → Givra intake wallet → campaign vault
- Intake wallet is a hot wallet managed by us; reconciliation cron runs every 5 min
- Failure mode: if vault forward fails, funds stay in intake wallet; cron retries;
  donor is shown success (they paid); reconciled before next organizer withdrawal

---

## Layer 1 — Integration surface

### iframe embed (`apps/embed/`)
- Served from `pay.givra.so/c/:campaign_id`
- Vanilla TypeScript + minimal CSS (no framework — keep payload small)
- Theme via URL params: `?primary=3AAFD4&logo=https://cdn.../logo.png&cta=Donate`
- Width: 420px fixed. Height: auto-sizes to content.
- Org pastes one line:
  ```html
  <iframe src="https://pay.givra.so/c/cmp_abc123?primary=3AAFD4&logo=..."
          width="420" style="border:none; border-radius:16px;" />
  ```

### JS SDK (`packages/sdk/`) — v1.1
- `npm install @givra/sdk`
- `givra.init({ apiKey, theme })` → `givra.donate({ campaignId })` opens modal
- Modal lives on host's domain (not iframe) — better branding control
- Requires host to handle CSP headers

### CMS plugins — v1.4
- WordPress: shortcode `[givra campaign="cmp_abc123"]`
- Webflow: custom embed component
- Shopify: liquid snippet

---

## Data flow — one donation (wallet path, MVP)

```
1. Donor clicks "Donate" on ngo.org
2. iframe loads pay.givra.so/c/cmp_abc123?theme=...
   → API GET /embed/cmp_abc123 returns campaign config
3. Donor selects $50, enters email, chooses "Crypto wallet"
4. Widget shows wallet list → donor picks Phantom
5. wallet-adapter connects
6. Widget calls contribute_program with ix:
     contribute(amount=50_000_000, campaign=cmp_abc123, donor_hash=sha256(email))
7. Phantom popup: donor approves
8. tx submitted → confirmed (~400ms)
9. Widget shows Screen 5 (processing) → auto-advances to Screen 6 (done)
10. Helius webhook fires → indexer writes contribution to DB
11. API fires webhook to org's CRM/email if configured
12. Donor receives email receipt with tx hash link
```

---

## Monorepo structure

```
givra/
├── apps/
│   ├── web/          Next.js 14 — organizer dashboard (app router)
│   ├── embed/        Vanilla TS — donor iframe
│   ├── api/          Fastify — REST API + auth + webhooks
│   └── indexer/      Node worker — Helius webhook consumer
├── packages/
│   ├── sdk/          @givra/sdk — JS SDK (v1.1)
│   ├── ui/           Shared React components
│   └── anchor/       Anchor workspace (Rust programs)
├── supabase/
│   └── migrations/   SQL migrations (Drizzle)
├── docs/             Project docs (this folder)
└── package.json      pnpm workspaces
```

---

## Environment variables

```bash
# API
DATABASE_URL=postgresql://...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=...
HELIUS_API_KEY=...
HELIUS_WEBHOOK_SECRET=...
JWT_SECRET=...
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=...
INTAKE_WALLET_PRIVATE_KEY=...   # onramp hot wallet — keep in secret manager

# Embed
NEXT_PUBLIC_API_URL=https://api.givra.so
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta

# Onramp (v1.1)
ONRAMPER_API_KEY=...
```

---

## Hosting topology (MVP)

| Service | Host | Notes |
|---------|------|-------|
| `apps/web` (dashboard) | Vercel | Free tier fine for MVP |
| `apps/embed` (iframe) | Vercel | Edge CDN — fast load on host sites |
| `apps/api` | Railway | 512MB container, auto-sleep off |
| `apps/indexer` | Railway | Background worker, same project |
| Database | Supabase | Postgres, free tier |
| File storage (logos) | Supabase Storage | 1GB free |
| RPC | Helius | Pay-as-you-go |

---

## Security notes

- Organizer auth: SIWS (Sign-in with Solana) — wallet signature proves ownership.
  No passwords. JWT issued after signature verification, 7-day expiry.
- Campaign creation gated to authenticated organizers only.
- Embed endpoint is public (read-only campaign config).
- Contribution endpoint: unauthenticated (donors don't sign up). Rate-limited by IP.
- Intake wallet private key: never in env files on prod. Use Railway secret manager or
  AWS Secrets Manager.
- All user-supplied theme params (colors, logo URLs) are validated server-side before
  rendering in the embed. Reject non-hex colors, non-CDN logo URLs.
