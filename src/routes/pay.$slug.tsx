import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DonorWidget, type WidgetConfig } from "@/components/pay/DonorWidget";

// Search params can be accessed without strict validation by using generic Record
export const Route = createFileRoute("/pay/$slug")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex" },
      { title: "Donate — Givra" },
    ],
  }),
  component: PayRouteComponent,
});

function PayRouteComponent() {
  const { slug } = Route.useParams();
  
  // Use window.location.search for simple extraction, or standard Tanstack search
  // Since we don't have a strict validateSearch on the route, we parse manually or use searchParams
  const searchString = typeof window !== 'undefined' ? window.location.search : '';
  const searchParams = new URLSearchParams(searchString);

  const { data: config, isLoading, error } = useQuery({
    queryKey: ["embed", slug],
    queryFn: async (): Promise<WidgetConfig> => {
      const { data: campaign, error } = await supabase
        .from("campaigns")
        .select("*, organizations(name, logo_url, primary_color, recipient_pubkey, wallet_pubkey)")
        .eq("slug", slug)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      if (!campaign) throw new Error("Campaign not found");

      // @ts-ignore - handling the joined data
      const org = campaign.organizations || {};

      // Merge URL params over DB values
      const primaryColorParam = searchParams.get("primary");
      const primaryColor = primaryColorParam && /^[0-9A-Fa-f]{6}$/i.test(primaryColorParam) 
        ? primaryColorParam 
        : org.primary_color || "3AAFD4";

      const logoUrl = searchParams.get("logo") || org.logo_url || null;
      const orgName = searchParams.get("org") || campaign.name || org.name || "Organization";
      const ctaText = searchParams.get("cta") || campaign.cta_text || "Donate";
      
      const amountsParam = searchParams.get("amounts");
      let quickAmounts = campaign.quick_amounts || [10, 25, 50, 100];
      if (amountsParam) {
        const parsed = amountsParam.split(",").map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n));
        if (parsed.length > 0) quickAmounts = parsed;
      }

      return {
        campaign: {
          id: campaign.id,
          name: campaign.name,
          goal_amount: Number(campaign.goal_lamports),
          total_raised: Number(campaign.total_raised_lamports),
          donor_count: campaign.donor_count || 0,
          slug: campaign.slug,
          recipient_pubkey: campaign.recipient_pubkey,
          org_wallet_pubkey: org.wallet_pubkey, // Umbra-registered wallet — deposit target
        },
        theme: {
          primary_color: primaryColor,
          logo_url: logoUrl,
          org_name: orgName,
          cta_text: ctaText,
          quick_amounts: quickAmounts,
        },
      };
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50/50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--primary, #3AAFD4)] border-t-transparent" />
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md text-center bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Campaign Unavailable</h2>
          <p className="text-sm text-gray-500">
            {error instanceof Error ? error.message : "This campaign could not be found or is no longer active."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sm:bg-gray-50/50 flex items-center justify-center sm:p-4">
      <DonorWidget config={config} />
    </div>
  );
}
