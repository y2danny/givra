-- Replace tx_signature with two signature columns for dual-instruction pattern
ALTER TABLE contributions
ADD COLUMN IF NOT EXISTS queue_signature    text,
ADD COLUMN IF NOT EXISTS callback_signature text,
ADD COLUMN IF NOT EXISTS amount_usd         numeric,
ADD COLUMN IF NOT EXISTS reference_id       text;

-- Make tx_signature nullable (was required before)
ALTER TABLE contributions
ALTER COLUMN tx_signature DROP NOT NULL;

-- Update the increment RPC function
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
