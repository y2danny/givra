import React, { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { UploadCloud, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/integrations/auth/AuthContext";
import { SettingsFormValues } from "@/lib/validations/settings";

interface ProfileFormProps {
  form: UseFormReturn<SettingsFormValues>;
  onSubmit: (data: SettingsFormValues) => void;
  isSaving: boolean;
}

export function ProfileForm({ form, onSubmit, isSaving }: ProfileFormProps) {
  const { userId } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const currentLogo = watch("logoUrl");
  const primaryColor = watch("primaryColor") || "3AAFD4";

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("File must be under 2MB");
      return;
    }

    // Validate type
    if (!["image/jpeg", "image/png", "image/svg+xml"].includes(file.type)) {
      setUploadError("File must be PNG, JPG, or SVG");
      return;
    }

    if (!userId) {
      setUploadError("Authentication error. Please sign in again.");
      return;
    }

    try {
      setIsUploading(true);
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("logos")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("logos").getPublicUrl(filePath);

      setValue("logoUrl", data.publicUrl, { shouldDirty: true });
    } catch (err) {
      console.error(err);
      setUploadError("Upload failed. Try a different file.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {/* Organisation Name */}
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium text-gray-900">
          Organisation Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          {...register("name")}
          placeholder="e.g. Clean Water Initiative"
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
      </div>

      {/* Logo Upload */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-900">Organisation Logo</label>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-50">
            {isUploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            ) : currentLogo ? (
              <img src={currentLogo} alt="Logo" className="h-full w-full object-cover" />
            ) : (
              <UploadCloud className="h-6 w-6 text-gray-400" />
            )}
          </div>
          <div className="flex flex-col">
            <label className="cursor-pointer rounded-md bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
              <span>Change logo</span>
              <input
                type="file"
                className="sr-only"
                accept="image/png, image/jpeg, image/svg+xml"
                onChange={handleLogoUpload}
                disabled={isUploading}
              />
            </label>
            <span className="mt-1 text-xs text-gray-500">JPG, PNG or SVG. Max 2MB.</span>
          </div>
        </div>
        {uploadError && <span className="text-xs text-red-500">{uploadError}</span>}
      </div>

      {/* Primary Colour */}
      <div className="flex flex-col gap-2">
        <label htmlFor="primaryColor" className="text-sm font-medium text-gray-900">
          Primary Brand Colour
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={primaryColor.startsWith("#") ? primaryColor : `#${primaryColor}`}
            onChange={(e) => setValue("primaryColor", e.target.value.replace("#", ""), { shouldDirty: true })}
            className="h-10 w-10 cursor-pointer rounded border-0 p-0"
          />
          <div className="flex items-center rounded-lg border border-gray-200 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
            <span className="pl-3 text-gray-500">#</span>
            <input
              id="primaryColor"
              type="text"
              {...register("primaryColor")}
              maxLength={6}
              className="w-24 border-0 px-2 py-2.5 text-sm focus:outline-none focus:ring-0 uppercase"
            />
          </div>
        </div>
        {errors.primaryColor && <span className="text-xs text-red-500">{errors.primaryColor.message}</span>}
      </div>

      {/* Recipient Wallet */}
      <div className="flex flex-col gap-2">
        <label htmlFor="recipientWallet" className="text-sm font-medium text-gray-900">
          Recipient Wallet <span className="text-red-500">*</span>
        </label>
        <input
          id="recipientWallet"
          type="text"
          {...register("recipientWallet")}
          placeholder="Solana address (e.g. 7xKX...)"
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {errors.recipientWallet && <span className="text-xs text-red-500">{errors.recipientWallet.message}</span>}
        <span className="text-xs text-gray-500">This is where withdrawn funds from campaigns will be sent.</span>
      </div>

      {/* Email for receipts */}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-gray-900">
          Email for Receipts
        </label>
        <input
          id="email"
          type="email"
          {...register("email")}
          placeholder="receipts@yourorg.com"
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
        <span className="text-xs text-gray-500">Used for donor email receipts. Optional.</span>
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-gray-100">
        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}
