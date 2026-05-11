import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/integrations/auth/AuthContext";
import { formatLamportsAsUsd, fetchSolUsdRate, truncateMiddle, formatUsd } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import {
  ChevronLeft,
  Copy,
  Check,
  Shield,
  ExternalLink,
  Wallet,
  AlertTriangle,
  Download,
  Settings2,
  TrendingUp,
  Target,
  Users,
  Activity,
  ChevronRight
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import Papa from "papaparse";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { withdrawOrgBalance } from "@/lib/umbra";
import { useWallet } from "@solana/wallet-adapter-react";

export const Route = createFileRoute("/app/campaigns/$id")({
  component: CampaignDetailPage,
});

function CampaignDetailPage() {
  const { id } = Route.useParams();
  const { userId } = useAuth();
  const navigate = useNavigate();

  const { data: rate } = useQuery({
    queryKey: ["sol-usd-rate"],
    queryFn: fetchSolUsdRate,
    staleTime: 60_000,
  });

  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ["org", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: campaign, isLoading: campaignLoading, refetch: refetchCampaign, isError: campaignError } = useQuery({
    queryKey: ["campaign", id, org?.id],
    enabled: !!org?.id && !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*, organizations(*)")
        .eq("id", id)
        .eq("org_id", org!.id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const [page, setPage] = useState(0);

  const { data: contributionsData, isLoading: contributionsLoading } = useQuery({
    queryKey: ["contributions", id, page],
    enabled: !!id,
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("contributions")
        .select("*", { count: "exact" })
        .eq("campaign_id", id)
        .order("created_at", { ascending: false })
        .range(page * 20, (page + 1) * 20 - 1);
      
      if (error) throw error;
      return { data, count };
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["campaign-stats", id],
    enabled: !!id,
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contributions")
        .select("amount_usd, amount_lamports")
        .eq("campaign_id", id);
      if (error) throw error;
      
      const sum = data.reduce((acc, curr) => acc + Number(curr.amount_usd || (curr.amount_lamports ? (Number(curr.amount_lamports) / 1e9 * 150) : 0)), 0);
      return { sum, count: data.length };
    },
  });

  // Redirect if not found or unauthorized
  if (campaignError) {
    navigate({ to: "/app", replace: true });
    return null;
  }

  if (campaignLoading || orgLoading || !campaign || !org) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const primaryColor = org.primary_color || "#3AAFD4";
  const currentRate = rate ?? 150;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-10 animate-fade-in pb-20">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/app" className="hover:text-foreground transition-colors flex items-center gap-1">
          <ChevronLeft className="h-4 w-4" /> Campaigns
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate max-w-[200px]">{campaign.name}</span>
      </div>

      <CampaignHeader campaign={campaign} />
      
      <StatsRow campaign={campaign} stats={stats} rate={currentRate} primaryColor={primaryColor} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <DonationsTable 
            campaign={campaign} 
            contributionsData={contributionsData} 
            page={page} 
            setPage={setPage} 
            rate={currentRate}
            isLoading={contributionsLoading}
            primaryColor={primaryColor}
          />
        </div>
        <div className="space-y-8">
          <EmbedCodeSection campaign={campaign} org={org} />
          <EncryptedBalanceSection org={org} stats={stats} />
          <DangerZone campaign={campaign} onStatusChange={refetchCampaign} />
        </div>
      </div>
    </div>
  );
}

// ----------------------------- Components -----------------------------

function CampaignHeader({ campaign }: { campaign: any }) {
  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    closed: "bg-gray-500/10 text-gray-600 border-gray-500/20",
    goal_reached: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  };

  const statusColor = statusColors[campaign.status?.toLowerCase()] || statusColors.active;

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-display">
            {campaign.name}
          </h1>
          <Badge className={`uppercase text-[10px] tracking-wide font-semibold px-2 py-0.5 border ${statusColor}`} variant="outline">
            {campaign.status}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Created on {format(new Date(campaign.created_at), "MMM d, yyyy")}
        </p>
      </div>
      <Button variant="outline" size="sm" className="shrink-0" onClick={() => toast.info("Edit feature coming soon")}>
        <Settings2 className="mr-2 h-4 w-4" />
        Edit Campaign
      </Button>
    </div>
  );
}

function StatsRow({ campaign, stats, rate, primaryColor }: { campaign: any; stats: any; rate: number; primaryColor: string }) {
  const totalRaised = stats?.sum ?? (campaign.total_raised_lamports ? (campaign.total_raised_lamports / 1e9 * rate) : 0);
  const donorCount = stats?.count ?? campaign.donor_count;
  const goalUsd = campaign.goal_lamports ? (campaign.goal_lamports / 1e9 * rate) : 0;
  
  const pct = Math.min(100, goalUsd > 0 ? (totalRaised / goalUsd) * 100 : 0);

  const cards = [
    { label: "Total raised", value: formatUsd(totalRaised), icon: TrendingUp },
    { label: "Goal", value: formatUsd(goalUsd), icon: Target },
    { label: "Progress", value: `${pct.toFixed(1)}%`, icon: Activity },
    { label: "Donor count", value: donorCount, icon: Users },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Card key={i} className="p-5 shadow-sm border-border/60 hover:border-border transition-colors">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wider">{card.label}</span>
              </div>
              <div className="text-2xl font-semibold text-foreground tracking-tight">
                {card.value}
              </div>
            </Card>
          );
        })}
      </div>
      
      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/50">
        <div 
          className="h-full rounded-full transition-all duration-1000 ease-out" 
          style={{ width: `${pct}%`, backgroundColor: primaryColor }} 
        />
      </div>
    </div>
  );
}

function EmbedCodeSection({ campaign, org }: { campaign: any; org: any }) {
  const [copiedIframe, setCopiedIframe] = useState(false);
  const [copiedSdk, setCopiedSdk] = useState(false);

  const isDev = import.meta.env.DEV;
  const baseUrl = isDev ? window.location.origin : "https://pay.givra.so";
  const path = isDev ? `/pay/${campaign.slug}` : `/c/${campaign.slug}`;
  
  const embedUrl = new URL(`${baseUrl}${path}`);
  embedUrl.searchParams.set("primary", (org.primary_color || "3AAFD4").replace("#", ""));
  if (org.logo_url) embedUrl.searchParams.set("logo", org.logo_url);
  if (org.name) embedUrl.searchParams.set("org", org.name);
  if (campaign.cta_text) embedUrl.searchParams.set("cta", campaign.cta_text);

  const iframeCode = `<iframe\n  src="${embedUrl.toString()}"\n  width="420"\n  style="border:none; border-radius:16px;"\n/>`;

  const sdkCode = `<script src="https://js.givra.so/v1/embed.js"\n        data-campaign="${campaign.slug}"\n        data-primary="${(org.primary_color || "3AAFD4").replace("#", "")}"></script>`;

  const handleCopy = (text: string, type: 'iframe' | 'sdk') => {
    navigator.clipboard.writeText(text);
    if (type === 'iframe') {
      setCopiedIframe(true);
      setTimeout(() => setCopiedIframe(false), 2000);
    } else {
      setCopiedSdk(true);
      setTimeout(() => setCopiedSdk(false), 2000);
    }
  };

  return (
    <Card className="p-6 shadow-sm border-border/60">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground font-display">Embed Code</h3>
        <p className="text-sm text-muted-foreground mt-1">Add the donation widget to your website.</p>
      </div>

      <Tabs defaultValue="iframe" className="w-full">
        <TabsList className="w-full grid grid-cols-2 mb-4 bg-secondary/50">
          <TabsTrigger value="iframe">iframe</TabsTrigger>
          <TabsTrigger value="sdk">SDK</TabsTrigger>
        </TabsList>
        
        <TabsContent value="iframe" className="space-y-4">
          <div className="relative group">
            <pre className="p-4 rounded-xl bg-secondary/30 border border-border/50 text-xs font-mono text-muted-foreground overflow-x-auto">
              {iframeCode}
            </pre>
            <Button 
              size="sm" 
              variant="secondary" 
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleCopy(iframeCode, 'iframe')}
            >
              {copiedIframe ? <Check className="h-4 w-4 text-emerald-500 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copiedIframe ? "Copied ✓" : "Copy code"}
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="sdk" className="space-y-4">
          <div className="relative group">
            <pre className="p-4 rounded-xl bg-secondary/30 border border-border/50 text-xs font-mono text-muted-foreground overflow-x-auto">
              {sdkCode}
            </pre>
            <Button 
              size="sm" 
              variant="secondary" 
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleCopy(sdkCode, 'sdk')}
            >
              {copiedSdk ? <Check className="h-4 w-4 text-emerald-500 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copiedSdk ? "Copied ✓" : "Copy code"}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-5 pt-5 border-t border-border/50 flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          Your donor widget is live at <span className="font-mono text-foreground">{embedUrl.host}{embedUrl.pathname}</span>
        </p>
        <a 
          href={embedUrl.toString()} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 w-max"
        >
          Preview widget <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </Card>
  );
}

function DonationsTable({ campaign, contributionsData, page, setPage, rate, isLoading, primaryColor }: any) {
  const contributions = contributionsData?.data || [];
  const totalCount = contributionsData?.count || 0;
  const totalPages = Math.ceil(totalCount / 20);

  const handleExportCSV = async () => {
    try {
      // Fetch all contributions for this campaign
      const { data, error } = await supabase
        .from("contributions")
        .select("*")
        .eq("campaign_id", campaign.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        toast.error("No donations to export.");
        return;
      }

      const csvData = data.map((c) => ({
        "Date": format(new Date(c.created_at), "yyyy-MM-dd HH:mm:ss"),
        "Donor Name": c.is_anonymous ? "Anonymous" : c.donor_name || "Unknown",
        "Amount (SOL)": Number(c.amount_lamports) / 1e9,
        "Amount (USD)": c.amount_usd ? Number(c.amount_usd) : (Number(c.amount_lamports) / 1e9) * rate,
        "Status": "Privately confirmed",
        "Reference ID": c.reference_id || c.reference,
        "Message": c.donor_message || "",
      }));

      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `donations-${campaign.slug}-${format(new Date(), "yyyyMMdd")}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
      toast.error("Failed to export CSV");
    }
  };

  return (
    <Card className="p-0 shadow-sm border-border/60 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground font-display">Donations</h3>
          <p className="text-sm text-muted-foreground mt-1">Live feed of contributions. {totalCount} total.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={totalCount === 0}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-secondary/30 text-muted-foreground border-b border-border/50">
            <tr>
              <th className="px-6 py-4 font-medium tracking-wider">Time</th>
              <th className="px-6 py-4 font-medium tracking-wider">Donor</th>
              <th className="px-6 py-4 font-medium tracking-wider">Amount</th>
              <th className="px-6 py-4 font-medium tracking-wider">Status</th>
              <th className="px-6 py-4 font-medium tracking-wider">Ref ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {isLoading && contributions.length === 0 ? (
              [...Array(3)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-secondary rounded w-20"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-secondary rounded w-24"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-secondary rounded w-16"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-secondary rounded w-32"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-secondary rounded w-24"></div></td>
                </tr>
              ))
            ) : contributions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                    <div className="h-12 w-12 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                      <Shield className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h4 className="text-base font-medium text-foreground mb-1">No donations yet</h4>
                    <p className="text-sm text-muted-foreground">
                      Share your embed code to start receiving private donations.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              contributions.map((c: any) => (
                <tr key={c.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-muted-foreground" title={format(new Date(c.created_at), "PPpp")}>
                    {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    {c.is_anonymous ? "Anonymous" : c.donor_name || "Unknown"}
                  </td>
                  <td className="px-6 py-4 font-semibold text-foreground">
                    {c.amount_usd ? formatUsd(Number(c.amount_usd)) : formatLamportsAsUsd(c.amount_lamports, rate)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: primaryColor }}></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: primaryColor }}></span>
                      </div>
                      <span className="text-xs text-foreground">Privately confirmed</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                    {c.reference_id || c.reference || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="p-4 border-t border-border/50 flex items-center justify-between bg-secondary/10">
          <span className="text-xs text-muted-foreground">
            Showing {page * 20 + 1} to {Math.min((page + 1) * 20, totalCount)} of {totalCount}
          </span>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage((p: number) => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage((p: number) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function EncryptedBalanceSection({ org, stats }: { org: any; stats: any }) {
  const amountUsd = stats?.sum ?? 0;
  const wallet = useWallet();
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const handleWithdraw = async () => {
    if (!wallet.connected) {
      toast.error("Connect your wallet to withdraw funds");
      return;
    }
    if (amountUsd <= 0) {
      toast.error("No funds to withdraw");
      return;
    }

    setIsWithdrawing(true);
    try {
      await withdrawOrgBalance(wallet, amountUsd, org.recipient_pubkey);
      toast.success("Funds successfully withdrawn to your wallet!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Withdrawal failed");
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <Card className="p-6 shadow-sm border-border/60 bg-gradient-to-br from-card to-secondary/20">
      <div className="flex items-start gap-4 mb-5">
        <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
          <Shield className="h-5 w-5 text-blue-500" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-foreground font-display">Encrypted Balance</h3>
          <div className="text-2xl font-bold tracking-tight text-foreground mt-1">
            {formatUsd(amountUsd)}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Query balance to see current total</p>
        </div>
      </div>
      
      <div className="bg-background rounded-lg border border-border p-4 flex flex-col gap-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Recipient:</span>
          <span className="font-mono text-foreground font-medium">{truncateMiddle(org.recipient_pubkey, 4, 4)}</span>
        </div>
        <Button 
          onClick={handleWithdraw} 
          disabled={isWithdrawing || amountUsd <= 0}
          className="w-full"
        >
          {isWithdrawing ? "Processing Withdrawal..." : "Withdraw to wallet →"}
        </Button>
      </div>
    </Card>
  );
}

function DangerZone({ campaign, onStatusChange }: { campaign: any; onStatusChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const isClosed = campaign.status?.toLowerCase() === "closed";

  const handleClose = async () => {
    setClosing(true);
    try {
      const { error } = await supabase
        .from("campaigns")
        .update({ status: "closed" })
        .eq("id", campaign.id);
      
      if (error) throw error;
      
      toast.success("Campaign closed successfully");
      setOpen(false);
      onStatusChange();
    } catch (e) {
      toast.error("Failed to close campaign");
      console.error(e);
    } finally {
      setClosing(false);
    }
  };

  if (isClosed) return null;

  return (
    <Card className="border-red-200/50 bg-red-50/30 overflow-hidden">
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-red-900">Danger Zone</h4>
            <p className="text-xs text-red-700/70">Close this campaign permanently</p>
          </div>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setOpen(true)}>
            Close Campaign
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" /> Close Campaign
              </DialogTitle>
              <DialogDescription className="pt-3">
                Are you sure you want to close <strong>{campaign.name}</strong>? 
                This action cannot be undone. Closed campaigns will no longer accept donations, but your donation history will still be visible.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleClose} disabled={closing}>
                {closing ? "Closing..." : "Yes, close campaign"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}
