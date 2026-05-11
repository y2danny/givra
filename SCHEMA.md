# Givra — Schema Reference

## Database (PostgreSQL via Supabase)

### `organizations`
```sql
CREATE TABLE organizations (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_pubkey     text NOT NULL UNIQUE,  -- Solana pubkey, sign-in identity
  name              text,                  -- NULLABLE — null triggers incomplete profile banner
  email             text,
  logo_url          text,
  primary_color     text DEFAULT '3AAFD4', -- hex without #, org-level default for all campaigns
  recipient_pubkey  text,                  -- where withdrawal funds go. Can differ from wallet_pubkey (e.g. multisig)
  created_at        timestamptz DEFAULT now(),
  updated_at        timestamptz DEFAULT now()
);

-- Migrations required (run in Supabase SQL editor):
-- ALTER TABLE organizations ALTER COLUMN name DROP NOT NULL;
-- ALTER TABLE organizations ADD COLUMN IF NOT EXISTS recipient_pubkey text;
-- ALTER TABLE organizations ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '3AAFD4';
```

Column clarification:
- `wallet_pubkey` — the wallet the organiser signs in with. Identity only. Do not use as payment destination.
- `recipient_pubkey` — where campaign funds withdraw to. Set in profile settings. Defaults to wallet_pubkey if not set.
- `primary_color` — org-level brand colour inherited by all campaigns. Campaigns can override per-campaign later.
- `name` — nullable. NULL means profile incomplete. Empty string is NOT the same as null — always set to NULL on first sign-in, not "".

### `campaigns`
```sql
CREATE TABLE campaigns (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE,          -- short ID used in embed URL
  org_id          uuid NOT NULL REFERENCES organizations(id),
  name            text NOT NULL,
  description     text,
  cover_image_url text,
  goal_amount     bigint NOT NULL,               -- in lamports (SOL) or USDC micro-units
  accepted_mint   text NOT NULL DEFAULT 'SOL',   -- 'SOL' | USDC mint address
  recipient_pubkey text NOT NULL,                -- where funds withdraw to
  start_at        timestamptz,
  end_at          timestamptz,
  hard_cap        boolean DEFAULT false,
  status          text DEFAULT 'active',         -- active | closed | completed
  -- Theme / branding (stored; also overridable via URL params)
  primary_color   text DEFAULT '3AAFD4',         -- hex without #
  logo_url        text,
  cta_text        text DEFAULT 'Donate',
  quick_amounts   integer[] DEFAULT '{10,25,50,100}',
  -- On-chain references
  campaign_pda    text,                          -- Solana PDA address
  vault_pda       text,                          -- vault PDA address
  -- Aggregates (denormalized, updated by indexer)
  total_raised    bigint DEFAULT 0,
  donor_count     integer DEFAULT 0,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE INDEX idx_campaigns_slug ON campaigns(slug);
CREATE INDEX idx_campaigns_org_id ON campaigns(org_id);
```

### `contributions`
```sql
CREATE TABLE contributions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES campaigns(id),
  -- Donor info (off-chain, collected in embed)
  donor_email     text,                          -- null if anonymous
  donor_name      text,                          -- null if anonymous or not provided
  donor_message   text,
  is_anonymous    boolean DEFAULT false,
  -- Payment
  amount          bigint NOT NULL,               -- lamports or USDC micro-units
  mint            text NOT NULL DEFAULT 'SOL',
  -- On-chain
  tx_signature    text NOT NULL UNIQUE,          -- Solana tx signature
  donor_pubkey    text,                          -- null if anonymous
  confirmed_at    timestamptz,                   -- block time
  slot            bigint,
  -- Metadata
  created_at      timestamptz DEFAULT now()
);

CREATE INDEX idx_contributions_campaign ON contributions(campaign_id);
CREATE INDEX idx_contributions_tx ON contributions(tx_signature);
```

### `withdrawals`
```sql
CREATE TABLE withdrawals (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES campaigns(id),
  amount          bigint NOT NULL,
  recipient_pubkey text NOT NULL,
  tx_signature    text NOT NULL UNIQUE,
  confirmed_at    timestamptz,
  created_at      timestamptz DEFAULT now()
);
```

### `sessions`
```sql
CREATE TABLE sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      uuid NOT NULL REFERENCES organizations(id),
  token_hash  text NOT NULL UNIQUE,    -- bcrypt hash of JWT
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz DEFAULT now()
);
```

### `webhook_configs` (v1.1)
```sql
CREATE TABLE webhook_configs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      uuid NOT NULL REFERENCES organizations(id),
  url         text NOT NULL,
  secret      text NOT NULL,           -- HMAC secret for signature verification
  events      text[] DEFAULT '{contribution.created}',
  active      boolean DEFAULT true,
  created_at  timestamptz DEFAULT now()
);
```

---

## On-chain account structures (Anchor)

### CampaignAccount
```rust
#[account]
pub struct CampaignAccount {
    pub organizer: Pubkey,         // 32
    pub slug: [u8; 32],            // 32 — short campaign ID
    pub goal: u64,                 // 8  — lamports
    pub total_raised: u64,         // 8
    pub donor_count: u32,          // 4
    pub accepted_mint: Pubkey,     // 32 — system program = SOL
    pub recipient: Pubkey,         // 32
    pub start_ts: i64,             // 8
    pub end_ts: i64,               // 8  — 0 = no end
    pub hard_cap: bool,            // 1
    pub status: CampaignStatus,    // 1  — Active | Closed | Completed
    pub bump: u8,                  // 1
}
// total: ~167 bytes + 8 discriminator = 175 bytes
// space = 8 + 175 + 64 padding = 247

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq)]
pub enum CampaignStatus { Active, Closed, Completed }
```

### ContributionEvent (emitted, not stored on-chain)
```rust
#[event]
pub struct ContributionEvent {
    pub campaign:     Pubkey,
    pub contributor:  Pubkey,      // zero pubkey if anonymous
    pub amount:       u64,
    pub mint:         Pubkey,
    pub timestamp:    i64,
    pub donor_hash:   [u8; 32],   // sha256(email) — links to off-chain record
}
```

---

## API contracts

All requests to `/api/v1/`. JSON request/response. Auth via `Authorization: Bearer <jwt>`.

### POST /auth/siws — Sign in with Solana
```
Request:
{
  "wallet": "7xKXtg...",          // pubkey
  "signature": "...",             // base58 signature
  "message": "..."                // SIWS message (includes nonce + timestamp)
}

Response 200:
{
  "token": "eyJ...",
  "org": { "id": "...", "name": "...", "wallet_pubkey": "..." }
}
```

### POST /campaigns — Create campaign
```
Auth: required

Request:
{
  "name": "Build 100 Wells",
  "description": "...",
  "goal_amount": 50000,           // USD cents — converted to lamports server-side
  "accepted_mint": "SOL",
  "recipient_pubkey": "7xKX...",
  "end_at": "2026-12-31T00:00:00Z",  // optional
  "hard_cap": false,
  "primary_color": "3AAFD4",     // optional, default cerulean
  "cta_text": "Donate",          // optional
  "quick_amounts": [10, 25, 50, 100]  // optional
}

Response 201:
{
  "campaign": {
    "id": "uuid",
    "slug": "cmp_abc123",
    "embed_url": "https://pay.givra.so/c/cmp_abc123",
    "iframe_snippet": "<iframe src=\"...\" width=\"420\" style=\"border:none;\" />"
  }
}
```

### GET /campaigns/:id — Get campaign
```
Auth: not required (public)

Response 200:
{
  "id": "uuid",
  "slug": "cmp_abc123",
  "name": "Build 100 Wells",
  "description": "...",
  "goal_amount": 50000,           // USD cents
  "total_raised": 23450,          // USD cents (converted from lamports at current rate)
  "donor_count": 187,
  "status": "active",
  "end_at": "2026-12-31T00:00:00Z",
  "primary_color": "3AAFD4",
  "logo_url": null,
  "cta_text": "Donate",
  "quick_amounts": [10, 25, 50, 100],
  "campaign_pda": "...",
  "vault_pda": "..."
}
```

### GET /campaigns/:id/contributions — List contributions
```
Auth: required (org must own campaign)
Query: ?page=1&limit=50&sort=desc

Response 200:
{
  "contributions": [
    {
      "id": "uuid",
      "amount": 5000,             // USD cents
      "donor_name": "Jane Smith", // null if anonymous
      "donor_email": "j@...",     // null if anonymous
      "donor_message": "...",
      "is_anonymous": false,
      "tx_signature": "...",
      "confirmed_at": "2026-04-01T12:00:00Z"
    }
  ],
  "total": 187,
  "page": 1,
  "limit": 50
}
```

### POST /contributions — Record donor metadata
```
Auth: not required
Called by embed after tx is confirmed on-chain

Request:
{
  "campaign_id": "uuid",
  "tx_signature": "...",
  "donor_email": "jane@example.com",   // optional
  "donor_name": "Jane Smith",          // optional
  "donor_message": "Great work!",      // optional
  "is_anonymous": false,
  "amount": 50,                        // USD
  "mint": "SOL"
}

Response 201:
{
  "id": "uuid",
  "reference": "DON-A4F2-9X1B"        // human-readable reference shown on done screen
}
```

### GET /embed/:slug — Public embed config
```
Auth: not required
Called by iframe on load

Response 200:
{
  "campaign": { ...same as GET /campaigns/:id... },
  "theme": {
    "primary_color": "3AAFD4",
    "logo_url": null,
    "cta_text": "Donate",
    "quick_amounts": [10, 25, 50, 100]
  }
}
```

---

## Error responses

All errors follow this shape:
```json
{
  "error": {
    "code": "CAMPAIGN_NOT_FOUND",
    "message": "Campaign not found or has been closed."
  }
}
```

| HTTP | Code | When |
|------|------|------|
| 400 | `INVALID_PARAMS` | Missing required field or bad format |
| 401 | `UNAUTHORIZED` | Missing or invalid JWT |
| 403 | `FORBIDDEN` | Org does not own this campaign |
| 404 | `CAMPAIGN_NOT_FOUND` | Campaign slug does not exist |
| 409 | `CAMPAIGN_CLOSED` | Campaign has ended or hit hard cap |
| 409 | `TX_ALREADY_RECORDED` | tx_signature already in contributions table |
| 422 | `SIWS_INVALID` | Signature verification failed |
| 429 | `RATE_LIMITED` | Too many requests from IP |
| 500 | `INTERNAL` | Unexpected server error |

---

## Drizzle schema file reference

Main schema file: `supabase/schema.ts`
Migrations: `supabase/migrations/`
Run migrations: `pnpm drizzle-kit push`
