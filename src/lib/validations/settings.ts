import { z } from "zod";
import { PublicKey } from "@solana/web3.js";

const isSolanaPubkey = (value: string) => {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
};

export const settingsSchema = z.object({
  name: z
    .string()
    .min(2, "Organisation name must be at least 2 characters")
    .max(60, "Organisation name cannot exceed 60 characters")
    .regex(/^[a-zA-Z0-9\s&.,\-']+$/, "Organisation name contains invalid characters"),
  email: z.string().email("Please enter a valid email address").or(z.literal("")).optional(),
  logoUrl: z.string().nullable().optional(),
  primaryColor: z
    .string()
    .transform((val) => val.replace("#", ""))
    .refine((val) => /^[0-9A-Fa-f]{6}$/.test(val), "Must be a valid 6-digit hex colour code"),
  recipientWallet: z
    .string()
    .refine((val) => isSolanaPubkey(val), "Enter a valid Solana wallet address"),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
