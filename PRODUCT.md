# Givra — Product Overview

## What it is

Givra is open-source, white-label, privacy-first donation infrastructure built on Solana,
powered by Umbra's private transfer layer. It lets NGOs, churches, schools, communities,
brands, and creators embed a fully branded donation widget into their own website. Donors
see only the host organisation's brand — never Givra's — and their identity and donation
amount are private by default. Nobody can trace the donation on the public ledger.

## The core promise (never compromise this)

1. **White-label first.** Zero Givra branding on the donor surface. The host org's logo,
   colors, and copy throughout. Givra appears only as a small 11px attribution line in the
   widget footer — hideable on paid plans.

2. **Private by default.** All donations are routed through Umbra's privacy layer on Solana.
   The donor's wallet address and donation amount are never visible on the public ledger.
   There is no "View on Solscan" link — that is intentional and a feature, not a limitation.
   The trust artifact is a private signed receipt delivered to the donor's email.

3. **No crypto vocabulary on the donor surface.** Donors never see: wallet, transaction,
   blockchain, SOL, lamports, signing, smart contract, gas, pubkey, privacy protocol, Umbra.
   See LANGUAGE_RULES section in UX_HANDOVER.pdf for the full banned-word list.

4. **Web2-feel UX.** The flow feels like a Stripe checkout. Card payment is listed FIRST,
   wallet second. The privacy statement ("Your donation is private and cannot be traced")
   appears quietly on the payment screen — not as a feature toggle, as a statement of fact.

5. **Free and open-source.** No platform fee for basic usage. The protocol charges 0.5%
   on donations (capped; charities under threshold pay 0%). Premium plans exist for
   custom domains, advanced analytics, KYC/audit tools.

## Why private by default (not optional)

Making privacy opt-in would be a weaker product and a weaker story. The segments Givra
serves have legitimate reasons to want private donations:
- A church member does not want fellow congregants seeing their tithe amount
- A medical fund donor does not want their health interests publicly linked to their wallet
- A corporate brand donor does not want competitors tracking cause commitments pre-announcement
- A donor to a sensitive activist org in certain regions faces personal risk if identified

Privacy is the principle. It is not a setting.

## Hackathon context — Umbra Side Track (Superteam Frontier)

Givra is being submitted to the Umbra Side Track at Superteam Frontier hackathon ($10,000
prize pool). The submission differentiator: every other Umbra submission will be DeFi
(private swaps, lending, trading). Givra is the only submission bringing Umbra's privacy
layer to civil society — NGOs, churches, schools, community projects.

Winner announcement: May 26, 2026.
Umbra SDK docs: https://docs.umbraprivacy.com/

## The competitor

**Smithii** (tools.smithii.io/launch-token/solana) is the closest competitor on Solana.
Its iframe embeds Smithii's own brand on every donation widget. It uses Web3-native
language (whitelist phase, softcap, hardcap, LP). It cannot be cleanly white-labeled.
Givra exists because an NGO needed a donation tool that could live inside their trusted
website with zero foreign branding.

## Customer segments (priority order)

1. **Charities & NGOs** — disaster relief, social impact, medical funds. First wedge.
2. **Faith communities** — tithes, building funds, mission trips.
3. **Community projects** — mutual aid, neighbourhood initiatives, DAOs.
4. **Schools & students** — tuition support, club fundraising, alumni giving.
5. **Brand activations** — cause marketing, ESG programs, customer match.
6. **Creators & influencers** — fan-funded projects, launch campaigns.

Charities ship first. Credibility from that segment unlocks the rest.

## Two surfaces, two audiences

### Organizer surface (crypto-aware, not a developer)
The NGO admin, church treasurer, school coordinator. They sign in with a Solana wallet,
create a campaign in ~5 minutes, get an embed code, paste it into their site.
Crypto terms (wallet, SOL, withdraw, on-chain receipt) are allowed here.

### Donor surface (not crypto-aware)
A person on ngo.org/donate. They have never opened a crypto wallet. They must feel like
they are on JustGiving. Crypto terms are forbidden. See LANGUAGE_RULES in the UX doc.

## What Givra is NOT

- Not a token launchpad (that is Smithii's core product)
- Not a crypto exchange or trading platform
- Not a general crowdfunding platform (no public discovery, no marketplace)
- Not a payment processor (we are infrastructure; orgs bring their own brand)

## Brand

- **Name:** Givra
- **Mark:** The Gate — two ink uprights, top bar, cerulean mid-bar, wine base bar
- **Primary colour:** Cerulean `#3AAFD4`
- **Accent colour:** Wine `#7B1E3E`
- **Ink:** `#0E1117`
- **Chalk:** `#F6F6F4`
- **Gold:** `#D4A853` — reserved for paid/premium tier only
- **Font:** Helvetica Neue / Helvetica / Arial (system stack)
- Full brand system: see `givra-brand-assets.zip`

## Key files in this project

| File | Purpose |
|------|---------|
| `PRODUCT.md` | This file — what Givra is |
| `ARCHITECTURE.md` | Technical stack and data flow |
| `MVP-SCOPE.md` | What is in/out for the MVP + current build status |
| `SCHEMA.md` | DB tables, on-chain accounts, API endpoints |
| `DECISIONS.md` | Why we made key technical decisions |
| `ux_handover.pdf` | Full UX spec — every screen, state, and copy rule |
| `givra-brand-assets.zip` | SVG logos, icons, CSS tokens |
| `givra-donor-widget.html` | Interactive widget demo — all 6 screens |
| `givra-hero.html` | Hero visual — browser mockup for landing page |
