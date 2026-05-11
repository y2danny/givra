# Givra — Key Decisions

This file records the "why" behind key technical and product decisions.
When Claude is asked to build something that touches these areas, it should
not re-open these decisions — implement them as written.

---

## Why privacy is on by default and not opt-in

**Decision: all donations are private by default. No toggle.**

Reasons:
- An opt-in privacy feature is a weak product and a weak story. Most donors won't
  understand what it means, won't enable it, and will get no benefit.
- The segments Givra serves have legitimate, consistent reasons to want privacy:
  faith community members, high-value donors, corporate donors pre-announcement,
  donors to sensitive causes. Privacy should serve them without requiring action.
- "Private by default" is a clear, memorable differentiator. "Optional privacy" is not.
- Umbra's own positioning is privacy as a default, not a workaround. Consistency with
  the underlying protocol's philosophy strengthens the integration story.

---

## Why "View on Solscan" was removed permanently

**Decision: the public chain receipt link is gone. Replaced by private email receipt.**

Reasons:
- A link to a public blockchain explorer directly contradicts the privacy promise.
  You cannot say "your donation is private" and then hand the donor a public URL
  that shows their transaction to anyone who clicks it.
- The trust artifact shifts from public transparency to private confirmation:
  the donor gets a signed email receipt with a reference ID. The organiser gets
  verified amounts via Umbra viewing key. The chain knows the money moved.
  Nobody else does.
- This is a stronger trust model for the target segments, not a weaker one.
  A church treasurer does not need a Solscan link. They need to know the money arrived.

Do not add a Solscan link back to any donor-facing screen. Ever.

---

## Why Umbra and not building custom privacy

**Decision: integrate Umbra's SDK for the privacy layer, do not build custom ZK.**

Reasons:
- Building a privacy layer from scratch (ZK proofs, MPC) is months of specialised
  cryptography work. Umbra has already built and audited this on Solana.
- Umbra's SDK is designed for exactly this use case — developer integration of private
  transfers into Solana applications.
- For the hackathon specifically: judges will evaluate the integration and use case,
  not whether we built our own ZK circuit.
- Post-hackathon: if Umbra's SDK has limitations, evaluate alternatives then. Not now.

---

## Hackathon submission strategy

**Decision: lead with the human story, not the tech.**

Every other Umbra hackathon submission will be DeFi — private swaps, private lending,
private trading. Givra is the only submission bringing Umbra's privacy layer to civil
society. Judges remember contrast.

Opening paragraph of the submission:
"A church in Lagos. A donor who gives monthly but doesn't want fellow members to see
their financial situation. A medical fund where donors don't want their health interests
tracked. An activist org where donors face personal risk if identified. Givra makes
donation private by default — not as a feature, as a principle."

Tech explanation comes after the human story, not before.

---

**Decision: Solana mainnet only for v1.**

Reasons:
- Donation amounts are small ($5–$200 typical). Ethereum gas on a $10 donation can
  exceed $10 — the economics are broken. Solana fees are <$0.01.
- ~400ms block time means the donor sees confirmation while they're still on the screen.
  Ethereum (even L2s) takes 2–15s — enough time for doubt to creep in.
- Solana has the strongest no-code tooling ecosystem we're competing in (Smithii is
  Solana-native). Cross-chain adds complexity without adding the customer segments we
  care about in v1.
- Solana's USDC liquidity is deep. Onramp partners (Moonpay, Coinbase) support SOL/USDC.

**Cross-chain is v2.0.** Do not add EVM support before v1.1 is stable.

---

## Why iframe-first and not SDK-first

**Decision: iframe embed is the MVP integration path. SDK is v1.1.**

Reasons:
- The original NGO trigger case: they had a CMS-locked website. They could paste an
  iframe. They could not deploy JavaScript or manage npm packages.
- iframe requires zero trust from the host — no access to their DOM, no CSP changes needed.
- iframe is portable: WordPress, Webflow, Squarespace, Wix, plain HTML — all support it.
- SDK gives better UX (lives on host domain, better animation control) but requires
  the host to be technically capable. That is not our first customer.

---

## Why card payment is NOT in the MVP

**Decision: wallet-only donations for MVP. Card (onramp) is v1.1.**

Reasons:
- Onramp integration (Onramper/Moonpay) is 3–5 days of work alone.
- It requires a hot wallet (intake wallet) + reconciliation cron + failure handling.
- The MVP goal is to beat Smithii on white-label, not on payment methods.
- The NGO pilot users are crypto-aware enough to use a wallet.
- Card is the single most important v1.1 feature — it unlocks non-crypto donors.
  Build it immediately after MVP ships.

---

## Why SOL-only in MVP (not USDC)

**Decision: SOL only for MVP. USDC in v1.1.**

Reasons:
- Simplifies the Anchor program — one mint, no SPL token account management.
- SOL is what the NGO pilot users have.
- USDC is better for org treasuries (no volatility) but adds program complexity.
- Ship fast, add USDC in the same sprint as card payment.

---

## Why Helius and not self-hosted RPC / Geyser

**Decision: Helius managed RPC + webhooks for MVP.**

Reasons:
- Self-hosting a Geyser plugin requires a full Solana validator node. That is weeks
  of infra work, not appropriate for a 14-day MVP.
- Helius webhooks fire on program log events — all we need for the indexer.
- Helius is pay-as-you-go. At MVP scale (<1000 txns/day) it costs ~$0.
- Switch to self-hosted Geyser if/when Helius costs become significant at scale.

---

## Why Fastify and not Express / Hono

**Decision: Fastify for the API.**

Reasons:
- Fastify is ~2x faster than Express in benchmarks.
- Built-in JSON schema validation via `@fastify/ajv` — we need this for API input
  validation without adding a separate library.
- TypeScript support is excellent.
- Hono is a reasonable alternative if the team prefers it — decision is not locked.

---

## Why Drizzle ORM and not Prisma

**Decision: Drizzle ORM.**

Reasons:
- Drizzle generates raw SQL that is inspectable. Prisma abstracts too much.
- Drizzle is faster (no query engine runtime).
- Drizzle schema is TypeScript — same language as the rest of the codebase.
- Supabase works well with Drizzle out of the box.

---

## Why pnpm workspaces (monorepo) and not separate repos

**Decision: pnpm monorepo from day one.**

Reasons:
- `apps/web`, `apps/embed`, `apps/api`, `apps/indexer` share types (campaign shapes,
  contribution types). A monorepo makes this trivial via `packages/` shared modules.
- Single PR, single CI pipeline, atomic deploys.
- The team is one person (or very small) — no benefit to separate repos right now.

---

## Why Supabase and not PlanetScale / Neon / raw RDS

**Decision: Supabase (Postgres).**

Reasons:
- Supabase provides Postgres + Storage (for logo uploads) + Auth (we're not using
  Supabase Auth, but the option is there) in one place.
- Free tier is generous enough for MVP.
- Supabase Storage handles logo CDN — avoids setting up S3.
- Easy to migrate to self-hosted Postgres later if needed.

---

## UI language rules — settled, do not revisit

The following word replacements on the donor surface are non-negotiable.
Do not add crypto vocabulary to donor-facing UI, ever.

| Never | Use instead |
|-------|-------------|
| Wallet | "Payment method" or omit |
| Transaction / tx | "Donation" / "payment" |
| Blockchain / on-chain | Never say it |
| SOL | Only after donor picks wallet path, with fiat equiv |
| Signing | "Confirm your donation" |
| Smart contract | Never visible |
| Gas / compute units | Never visible |
| PDA / vault | Never visible |
| Public key / address | Never visible |
| Umbra | Never visible to donor — internal only |
| Privacy protocol | Never visible — say "private" not "privacy protocol" |
| ZK / zero-knowledge | Never visible |
| Encrypted | Never visible — say "private" |
| View on Solscan | Permanently removed — replaced by email receipt |

The one approved privacy-related phrase on the donor surface:
> *"Your donation is private and cannot be traced on the public ledger."*
This appears as a quiet single line on Screen D-3 (payment method). Nowhere else.

---

## Naming conventions (code)

- Database tables: `snake_case`, plural (`campaigns`, `contributions`)
- Drizzle schema: camelCase exports (`campaignsTable`, `contributionsTable`)
- API routes: kebab-case (`/campaigns/:id/contributions`)
- React components: PascalCase (`DonorWidget`, `CampaignCard`)
- Anchor programs: snake_case (`campaign_program`, `contribute_ix`)
- Environment variables: SCREAMING_SNAKE_CASE
- CSS custom properties: `--givra-*` prefix (see `givra-tokens.css`)

---

## What "done" means for any task

Unless specified otherwise, a task is done when:
1. It runs without errors
2. It matches the UX spec (ux_handover.pdf) if it touches the donor surface
3. It uses the Givra design tokens (givra-tokens.css) if it touches UI
4. It does not introduce any crypto vocabulary on the donor surface
5. It stays within the MVP scope (MVP-SCOPE.md) unless explicitly told otherwise
