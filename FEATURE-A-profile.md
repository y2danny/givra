# Feature A — Profile & Org Settings Page

## Status
🔲 Not started

## What this is
A settings page where the signed-in organiser can complete their profile —
org name, logo, brand colour, and recipient wallet. This data powers the
white-label experience in the donor widget. Without it, campaigns use defaults.

---

## User journey

1. Organiser signs in with wallet (already working)
2. After sign-in, if profile is incomplete → show a banner:
   "Complete your profile to customise your donation widget →"
3. Organiser clicks → lands on `/dashboard/settings`
4. Fills in the form (see fields below)
5. Uploads logo → stored in Supabase Storage → URL saved to `organizations` table
6. Saves → toast: "Profile updated"
7. Returns to dashboard — banner is gone

---

## Route
`/app/settings` — TanStack Router, file at `src/routes/app.settings.tsx`
NOT /dashboard/settings — the app uses /app/... routing convention.

## Schema requirements (run migrations before building)
Three columns must exist on `organizations` before this feature works.
Run in Supabase SQL editor:
```sql
ALTER TABLE organizations ALTER COLUMN name DROP NOT NULL;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS recipient_pubkey text;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '3AAFD4';
```

Also create the `logos` storage bucket:
1. Supabase dashboard → Storage → New bucket → name: `logos` → Public: ON
2. Add RLS policies (see SCHEMA.md storage section)

## Page title
"Settings" — no hero, no marketing copy. Plain dashboard page.

---

## Layout
Two-column on desktop, single column on mobile.

Left column (60%): form fields
Right column (40%): live preview of the donor widget with their settings applied

The preview updates in real-time as they type/pick — no save required to see it.

---

## Form fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Organisation name | Text input | Yes | Max 60 chars. Shown in widget header. |
| Logo | File upload | No | PNG/SVG/JPG, max 2MB. Uploaded to Supabase Storage bucket `logos`. Public URL saved to DB. Show current logo if exists. |
| Primary colour | Colour picker | No | Hex input + native colour picker. Default #3AAFD4. Used for progress bar, CTA button. |
| Recipient wallet | Text input | Yes | Solana pubkey. Validated format. Default = connected wallet address. This is where withdrawn funds go. |
| Email for receipts | Text input | No | Used in donor receipt emails. Falls back to wallet pubkey display if empty. |

---

## Validation rules
- Org name: required, 2–60 chars, no special characters except & . , - '
- Logo: PNG/SVG/JPG only, reject if > 2MB, show error inline not alert()
- Primary colour: must be valid 6-digit hex. Strip the # if user includes it.
- Recipient wallet: must be a valid Solana base58 pubkey (44 chars, no spaces).
  Use `@solana/web3.js` PublicKey constructor in a try/catch to validate.
- Email: standard email format if provided

---

## Supabase operations

### Read on page load
```typescript
const { data } = await supabase
  .from('organizations')
  .select('*')
  .eq('wallet_pubkey', connectedWallet)
  .single()
```

### Logo upload
```typescript
const { data, error } = await supabase.storage
  .from('logos')
  .upload(`${orgId}/${file.name}`, file, { upsert: true })

const { data: urlData } = supabase.storage
  .from('logos')
  .getPublicUrl(`${orgId}/${file.name}`)

// save urlData.publicUrl to organizations.logo_url
```

### Save profile
```typescript
await supabase
  .from('organizations')
  .update({
    name: formData.name,
    logo_url: logoUrl,
    primary_color: formData.primaryColor.replace('#', ''),
    recipient_pubkey: formData.recipientWallet,
    email: formData.email,
    updated_at: new Date().toISOString(),
  })
  .eq('wallet_pubkey', connectedWallet)
```

---

## Live preview (right column)

A scaled-down version of the donor widget (the iframe embed) rendered inline.
Not an actual iframe — just a React component using the same widget code
with the form values passed as props.

Update on:
- org name change → widget header name updates
- logo upload → widget header logo updates
- colour change → progress bar, CTA button, step dots update
- debounce colour input 300ms to avoid re-rendering on every keystroke

Show a "This is what your donors will see" label above the preview.

---

## Component breakdown

```
src/routes/app.settings.tsx          ← TanStack Router route
  SettingsPage
    ProfileForm                       ← src/components/settings/ProfileForm.tsx
      OrgNameInput
      LogoUpload                      ← uploads to Supabase Storage 'logos' bucket
      ColourPicker                    ← hex input + <input type="color">
      WalletInput                     ← pubkey validation via @solana/web3.js
      EmailInput
      SaveButton                      ← loading state
    WidgetPreview                     ← src/components/settings/WidgetPreview.tsx
```

Validation schema at: `src/lib/validations/settings.ts` (zod)

---

## State management
Use `react-hook-form` with `zod` for validation.
Keep preview state in the parent `SettingsPage` component — passed down to
both `ProfileForm` (source of truth) and `WidgetPreview` (consumer).

---

## Error states
- Logo too large → inline red text under upload: "File must be under 2MB"
- Invalid wallet → inline: "Enter a valid Solana wallet address"
- Save fails → toast error: "Couldn't save. Try again."
- Logo upload fails → inline: "Upload failed. Try a different file."

---

## Success state
- Toast notification bottom-right: "Profile updated ✓" — disappears after 3s
- No page redirect — stay on settings

---

## Navigation
- Accessible from dashboard sidebar: "Settings" link
- Breadcrumb: Dashboard → Settings

---

## Incomplete profile banner (dashboard home)
Show this banner on `/dashboard` if `org.name` is null or `org.recipient_pubkey`
equals the connected wallet address and no custom wallet has been set:

```
┌─────────────────────────────────────────────────────┐
│  ⚡ Complete your profile to go live                 │
│  Add your logo and brand colour so donors see       │
│  your brand in the widget — not a blank screen.    │
│                                        [Go to Settings →] │
└─────────────────────────────────────────────────────┘
```
Background: ice light #E8F7FD, border: cerulean #3AAFD4, left accent stripe.
Dismiss button (X) — stores dismissed state in localStorage, does not reappear
until profile is actually incomplete again.

---

## Supabase Storage setup required
- Create bucket named `logos`
- Set bucket to public
- RLS policy: authenticated users can upload to their own folder only:
  `(storage.foldername(name))[1] = auth.uid()::text`

---

## Dependencies needed
- `react-hook-form` — form state
- `zod` + `@hookform/resolvers` — validation
- `@solana/web3.js` — wallet pubkey validation
- Supabase JS client (already installed)
