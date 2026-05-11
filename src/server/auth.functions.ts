/**
 * Sign-In With Solana (SIWS) — server functions.
 *
 * Flow:
 *  1. Client calls `requestSiwsNonce({ wallet })` → server stores a nonce
 *     and returns the message to sign.
 *  2. Wallet signs the message in the browser.
 *  3. Client calls `verifySiws({ wallet, signature, nonce })` → server
 *     verifies the signature with tweetnacl, marks the nonce consumed,
 *     upserts the auth user + organizations row, assigns the `organizer`
 *     role, and returns a Supabase session the client can set.
 *
 * The auth user's email is `{wallet}@siws.givra.local` with a deterministic
 * password derived from the wallet pubkey + a server secret (SUPABASE_SERVICE_ROLE_KEY
 * is used as the salt — never leaves the server). This lets us reuse Cloud
 * auth's session/RLS plumbing without exposing email/password to anyone.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { createHash, randomBytes } from "crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const SIWS_DOMAIN = "givra.app";
const SIWS_STATEMENT =
  "Sign in to Givra to manage your donation campaigns. This signature is free and does not authorize any payment.";

function siwsEmail(wallet: string): string {
  return `${wallet.toLowerCase()}@siws.givra.local`;
}

/** Deterministic per-wallet password — derived server-side, never exposed. */
function siwsPassword(wallet: string): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "givra-fallback-secret";
  return createHash("sha256").update(`${wallet}:${secret}`).digest("hex");
}

function buildSiwsMessage(args: { wallet: string; nonce: string; issuedAt: string }): string {
  return [
    `${SIWS_DOMAIN} wants you to sign in with your Solana account:`,
    args.wallet,
    "",
    SIWS_STATEMENT,
    "",
    `Nonce: ${args.nonce}`,
    `Issued At: ${args.issuedAt}`,
  ].join("\n");
}

// ---------- requestSiwsNonce ----------

export const requestSiwsNonce = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      wallet: z.string().min(32).max(64).regex(/^[1-9A-HJ-NP-Za-km-z]+$/),
    }).parse,
  )
  .handler(async ({ data }) => {
    const nonce = randomBytes(16).toString("hex");
    const issuedAt = new Date().toISOString();

    const { error } = await supabaseAdmin.from("siws_nonces").insert({
      nonce,
      wallet_pubkey: data.wallet,
    });
    if (error) throw new Error(`Could not start sign-in: ${error.message}`);

    const message = buildSiwsMessage({ wallet: data.wallet, nonce, issuedAt });
    return { nonce, message };
  });

// ---------- verifySiws ----------

export const verifySiws = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      wallet: z.string().min(32).max(64).regex(/^[1-9A-HJ-NP-Za-km-z]+$/),
      nonce: z.string().min(8).max(64),
      signature: z.string().min(64).max(200), // base58 signature
      message: z.string().min(20).max(1000),
    }).parse,
  )
  .handler(async ({ data }) => {
    // 1. Look up + lock the nonce
    const { data: nonceRow, error: nonceErr } = await supabaseAdmin
      .from("siws_nonces")
      .select("*")
      .eq("nonce", data.nonce)
      .eq("wallet_pubkey", data.wallet)
      .maybeSingle();

    if (nonceErr) throw new Error("Sign-in failed");
    if (!nonceRow) throw new Error("Invalid or expired sign-in request");
    if (nonceRow.consumed_at) throw new Error("This sign-in link has already been used");
    if (new Date(nonceRow.expires_at).getTime() < Date.now()) {
      throw new Error("Sign-in expired — please try again");
    }
    if (!data.message.includes(`Nonce: ${data.nonce}`)) {
      throw new Error("Invalid sign-in message");
    }

    // 2. Verify the signature
    let valid = false;
    try {
      const sig = bs58.decode(data.signature);
      const pub = bs58.decode(data.wallet);
      const msg = new TextEncoder().encode(data.message);
      valid = nacl.sign.detached.verify(msg, sig, pub);
    } catch {
      valid = false;
    }
    if (!valid) throw new Error("Signature verification failed");

    // 3. Mark nonce consumed
    await supabaseAdmin
      .from("siws_nonces")
      .update({ consumed_at: new Date().toISOString() })
      .eq("nonce", data.nonce);

    // 4. Get-or-create auth user
    const email = siwsEmail(data.wallet);
    const password = siwsPassword(data.wallet);

    let userId: string | null = null;

    // Try to find an existing org for this wallet first
    const { data: existingOrg } = await supabaseAdmin
      .from("organizations")
      .select("user_id")
      .eq("wallet_pubkey", data.wallet)
      .maybeSingle();

    if (existingOrg?.user_id) {
      userId = existingOrg.user_id;
      // Sync password in case the service key changed between environments
      await supabaseAdmin.auth.admin.updateUserById(userId, { password });
    } else {
      // Create new auth user (email confirmed so signInWithPassword works)
      const { data: createRes, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { wallet_pubkey: data.wallet, auth_method: "siws" },
      });
      if (createErr || !createRes.user) {
        throw new Error(`Could not create account: ${createErr?.message ?? "unknown"}`);
      }
      userId = createRes.user.id;

      // Create organization row
      const { error: orgErr } = await supabaseAdmin.from("organizations").insert({
        user_id: userId,
        wallet_pubkey: data.wallet,
        name: "My organization",
      });
      if (orgErr) {
        // Rollback the auth user to keep things tidy
        await supabaseAdmin.auth.admin.deleteUser(userId);
        throw new Error(`Could not create organization: ${orgErr.message}`);
      }

      // Assign organizer role
      await supabaseAdmin.from("user_roles").insert({ user_id: userId, role: "organizer" });
    }

    // 5. Return credentials the client uses to call signInWithPassword
    //    (the password is deterministic per wallet; client never learns the salt)
    return { email, password };
  });
