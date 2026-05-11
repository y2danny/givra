-- ============================================================
-- Givra MVP schema
-- ============================================================

-- Helper: updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================
-- Roles (separate table — never store on profile)
-- ============================================================
CREATE TYPE public.app_role AS ENUM ('organizer', 'admin');

CREATE TABLE public.user_roles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role        public.app_role NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE POLICY "users read own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- Organizations (one per wallet)
-- ============================================================
CREATE TABLE public.organizations (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_pubkey  text NOT NULL UNIQUE,
  name           text NOT NULL DEFAULT 'My organization',
  email          text,
  logo_url       text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_organizations_user_id ON public.organizations(user_id);
CREATE INDEX idx_organizations_wallet ON public.organizations(wallet_pubkey);

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- The donor widget needs to look up the org name/logo for any campaign,
-- so org *display* fields are effectively public via campaigns. We expose
-- a narrow public view rather than the whole table.
CREATE POLICY "owner reads own org"
  ON public.organizations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "owner updates own org"
  ON public.organizations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- (INSERT happens server-side via service role during SIWS verify)

-- ============================================================
-- Campaigns
-- ============================================================
CREATE TYPE public.campaign_status AS ENUM ('draft', 'active', 'closed', 'completed');

CREATE TABLE public.campaigns (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              text NOT NULL UNIQUE,
  org_id            uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name              text NOT NULL,
  description       text,
  cover_image_url   text,
  goal_lamports     bigint NOT NULL CHECK (goal_lamports > 0),
  accepted_mint     text NOT NULL DEFAULT 'SOL',
  recipient_pubkey  text NOT NULL,
  start_at          timestamptz,
  end_at            timestamptz,
  hard_cap          boolean NOT NULL DEFAULT false,
  status            public.campaign_status NOT NULL DEFAULT 'active',
  -- Branding
  primary_color     text NOT NULL DEFAULT '3AAFD4',
  logo_url          text,
  cta_text          text NOT NULL DEFAULT 'Donate',
  quick_amounts     integer[] NOT NULL DEFAULT '{10,25,50,100}',
  collect_email     boolean NOT NULL DEFAULT true,
  collect_name      boolean NOT NULL DEFAULT true,
  allow_message     boolean NOT NULL DEFAULT true,
  -- On-chain references (filled in if/when an Anchor program is wired up)
  campaign_pda      text,
  vault_pda         text,
  -- Aggregates (denormalized; updated by webhook + recordContribution)
  total_raised_lamports  bigint NOT NULL DEFAULT 0,
  donor_count       integer NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_campaigns_slug ON public.campaigns(slug);
CREATE INDEX idx_campaigns_org_id ON public.campaigns(org_id);
CREATE INDEX idx_campaigns_status ON public.campaigns(status);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_campaigns_updated_at
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Public can SELECT — donor widget loads campaigns from any origin.
CREATE POLICY "public reads campaigns"
  ON public.campaigns FOR SELECT
  TO anon, authenticated
  USING (true);

-- Owner can manage their own campaigns.
CREATE POLICY "owner inserts own campaigns"
  ON public.campaigns FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = org_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "owner updates own campaigns"
  ON public.campaigns FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = org_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "owner deletes own campaigns"
  ON public.campaigns FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = org_id AND o.user_id = auth.uid()
    )
  );

-- ============================================================
-- Public org info (joined with campaigns for the donor widget)
-- ============================================================
-- Donor widget needs org.name + org.logo_url for any campaign.
-- Expose a narrow public view that hides email and ownership.
CREATE VIEW public.public_organizations AS
  SELECT id, name, logo_url, wallet_pubkey
  FROM public.organizations;

GRANT SELECT ON public.public_organizations TO anon, authenticated;

-- ============================================================
-- Contributions
-- ============================================================
CREATE TABLE public.contributions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  donor_email     text,
  donor_name      text,
  donor_message   text,
  is_anonymous    boolean NOT NULL DEFAULT false,
  amount_lamports bigint NOT NULL CHECK (amount_lamports > 0),
  mint            text NOT NULL DEFAULT 'SOL',
  tx_signature    text NOT NULL UNIQUE,
  donor_pubkey    text,
  reference       text NOT NULL UNIQUE,
  confirmed_at    timestamptz,
  slot            bigint,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_contributions_campaign ON public.contributions(campaign_id);
CREATE INDEX idx_contributions_tx ON public.contributions(tx_signature);

ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;

-- Only campaign owner can list contributions.
CREATE POLICY "owner reads campaign contributions"
  ON public.contributions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.organizations o ON o.id = c.org_id
      WHERE c.id = contributions.campaign_id AND o.user_id = auth.uid()
    )
  );

-- Inserts happen via server functions (service role, after on-chain verification).
-- No public INSERT policy.

-- ============================================================
-- Withdrawals
-- ============================================================
CREATE TABLE public.withdrawals (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id      uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  amount_lamports  bigint NOT NULL CHECK (amount_lamports > 0),
  recipient_pubkey text NOT NULL,
  tx_signature     text NOT NULL UNIQUE,
  confirmed_at     timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_withdrawals_campaign ON public.withdrawals(campaign_id);

ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner reads campaign withdrawals"
  ON public.withdrawals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.organizations o ON o.id = c.org_id
      WHERE c.id = withdrawals.campaign_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "owner inserts campaign withdrawals"
  ON public.withdrawals FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.organizations o ON o.id = c.org_id
      WHERE c.id = campaign_id AND o.user_id = auth.uid()
    )
  );

-- ============================================================
-- SIWS nonces (server-managed, expires after 5 minutes)
-- ============================================================
CREATE TABLE public.siws_nonces (
  nonce         text PRIMARY KEY,
  wallet_pubkey text NOT NULL,
  expires_at    timestamptz NOT NULL DEFAULT (now() + interval '5 minutes'),
  consumed_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_siws_nonces_wallet ON public.siws_nonces(wallet_pubkey);
CREATE INDEX idx_siws_nonces_expires ON public.siws_nonces(expires_at);

ALTER TABLE public.siws_nonces ENABLE ROW LEVEL SECURITY;
-- No client-accessible policies. Server-only (service role).

-- ============================================================
-- Storage bucket: org-assets (public read for logos / cover images)
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('org-assets', 'org-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public reads org assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'org-assets');

CREATE POLICY "authenticated uploads to own folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'org-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated updates own folder"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'org-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated deletes own folder"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'org-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
