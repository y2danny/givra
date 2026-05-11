# Givra — MVP Scope (Hackathon build)

## The MVP goal

Ship a white-label, privacy-first donation widget powered by Umbra on Solana.
All donations are private by default — donor identity and amount are never visible
on the public ledger. Organisations embed the widget into their own site with their
own branding. Judges see a working product with a real NGO use case, not a demo.

## Current build status (as of session update)

| Area | Status | Notes |
|------|--------|-------|
| Landing page | 🟡 In progress | Design underway |
| Wallet sign-in (SIWS) | ✅ Done | Supabase integrated |
| Create campaign | ✅ Done | Basic form working |
| View campaigns | ✅ Done | Basic list working |
| Donor widget | 🔲 Not started | Next priority |
| Umbra SDK integration | 🔲 Not started | Core hackathon feature |
| Private receipt (email) | 🔲 Not started | Replaces Solscan link |
| Organizer dashboard | 🟡 Partial | Create + view done, no donations table yet |
| Viewing key / audit | 🔲 Not started | Post-widget |

---

## Remaining build order (hackathon sprint)

| Priority | Focus | Deliverable |
|----------|-------|-------------|
| 1 | Landing page | Complete design, hero visual, copy, deploy |
| 2 | Donor widget | All 6 screens, wallet path, Givra brand applied |
| 3 | Umbra SDK | Route contribute instruction through Umbra private transfer |
| 4 | Private receipt | Email receipt via Resend replaces Solscan link on D-5 |
| 5 | Donations table | Organizer sees "Privately confirmed" status, no pubkeys |
| 6 | Viewing key | Generate audit report in campaign settings |
| 7 | Demo video | Full flow recorded, Solscan comparison before/after |
| 8 | Submission write-up | Human story first, technical integration second |

---

## IN scope for hackathon submission

### Protocol + Privacy
- [ ] Umbra SDK integrated into contribute instruction
- [ ] Donor wallet and amount hidden from public ledger
- [ ] Devnet deploy with Umbra private transfer working end-to-end

### Organizer dashboard
- [x] Sign in with wallet (SIWS) — Supabase integrated
- [x] Create campaign form
- [x] View campaigns list
- [ ] Donations table — "Privately confirmed" status, amount, timestamp, ref ID
- [ ] Viewing key / audit report generation

### Donor widget
- [ ] Screen D-1: Amount (progress bar, quick-picks)
- [ ] Screen D-2: Details (email, name — optional)
- [ ] Screen D-3: Payment method + privacy statement line
- [ ] Screen D-3B: Wallet chooser (Phantom, Solflare, Backpack)
- [ ] Screen D-4: Processing
- [ ] Screen D-5: Done — private receipt confirmation, NO Solscan link
- [ ] Theme via URL params: `?primary=`, `?logo=`, `?cta=`

### Landing page
- [ ] Hero with browser mockup (givra-hero.html as reference)
- [ ] Privacy value proposition section
- [ ] How it works (3 steps)
- [ ] Segment proof (NGO, church, school use cases)
- [ ] CTA → sign in with wallet

---

## REMOVED from product (permanent decisions, do not revert)

- **"View on Solscan" link** — permanently removed from donor surface.
  Privacy is the principle. A public chain link contradicts it entirely.
  Replaced by: private signed email receipt with reference ID.

- **Public contribution feed** — organizer dashboard does not show donor
  wallet addresses or tx hashes. Shows: amount, timestamp, ref ID, email
  (if provided), status "Privately confirmed".

---

## OUT of scope for hackathon (build after submission)

- Card payment / fiat onramp → post-hackathon v1.1
- USDC support → post-hackathon v1.1
- JS SDK → post-hackathon v1.1
- Branding config UI (color picker, logo upload) → post-hackathon v1.1
- Recurring donations → v1.2
- WordPress / Webflow plugins → v1.4
- Token launch ($GIVRA) → v2.0

---

## Definition of done for hackathon submission

- [ ] Landing page live on production URL
- [ ] Organiser can sign in, create a campaign, get embed code
- [ ] Donor can complete a wallet donation through the widget
- [ ] Donation routes through Umbra — nothing linkable on Solscan
- [ ] Donor receives private email receipt
- [ ] Organiser dashboard shows confirmed amount with no pubkey exposure
- [ ] Demo video shows the Solscan before/after comparison
- [ ] Submission write-up leads with the human story
