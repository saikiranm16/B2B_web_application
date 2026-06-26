"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Eye,
  Loader2,
  Package,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api";

type Role = "BUYER" | "SUPPLIER";

type DashboardStats = {
  requirementsCount: number;
  activeBids: number;
  connections: number;
  profileViews: number;
  productsListed: number;
};

type StatCard = {
  label: string;
  value: number;
  icon: typeof BarChart3;
  color: string;
};

type ApiRecord = Record<string, unknown>;

const asRecord = (value: unknown): ApiRecord =>
  value && typeof value === "object" ? (value as ApiRecord) : {};

const asString = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;

const emptyStats: DashboardStats = {
  requirementsCount: 0,
  activeBids: 0,
  connections: 0,
  profileViews: 0,
  productsListed: 0,
};

const compactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

const isTierLimit = (status: number, data: unknown) => {
  const payload = asRecord(data);
  return (
    status === 403 &&
    (payload.code === "TIER_LIMIT" ||
      payload.error === "TIER_LIMIT" ||
      String(payload.error || payload.message || "").toUpperCase().includes("TIER_LIMIT"))
  );
};

async function requestJson(endpoint: string) {
  const response = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export default function DashboardPage() {
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState("FREE");
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [limitedFeature, setLimitedFeature] = useState("advanced dashboard data");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          window.location.href = "/signin";
          return;
        }

        const user = await apiFetch("/api/me");
        setRole(user?.role ?? null);
        setEmail(user?.email || "");
        setTier(user?.tier || "FREE");
        setLoading(false);

        await loadStats(user?.role || "BUYER");
      } catch (err) {
        console.error("Failed to load dashboard:", err);
        setLoading(false);
        setStatsLoading(false);
      }
    };

    const loadStats = async (userRole: Role) => {
      setStatsLoading(true);

      try {
        const dashboardResponse = await requestJson("/api/dashboard/stats");

        if (isTierLimit(dashboardResponse.response.status, dashboardResponse.data)) {
          setLimitedFeature(asString(asRecord(dashboardResponse.data).feature, "dashboard analytics"));
          setUpgradeOpen(true);
        }

        if (dashboardResponse.response.ok) {
          setStats({
            ...emptyStats,
            ...asRecord(dashboardResponse.data),
          });
          return;
        }

        const nextStats = { ...emptyStats };

        const requirements = await requestJson("/api/requirements?page=1");
        if (isTierLimit(requirements.response.status, requirements.data)) {
          setLimitedFeature(asString(asRecord(requirements.data).feature, "requirements data"));
          setUpgradeOpen(true);
        }
        if (requirements.response.ok) {
          nextStats.requirementsCount = Number(requirements.data.total || requirements.data.count || 0);
        }

        if (userRole === "SUPPLIER") {
          const catalog = await requestJson("/api/suppliers/catalog?page=1");
          if (isTierLimit(catalog.response.status, catalog.data)) {
          setLimitedFeature(asString(asRecord(catalog.data).feature, "catalog analytics"));
            setUpgradeOpen(true);
          }
          if (catalog.response.ok) {
            nextStats.productsListed = Number(catalog.data.total || catalog.data.count || 0);
          }
        }

        const optionalEndpoints = await Promise.all([
          requestJson("/api/bids?status=active"),
          requestJson("/api/connections"),
          requestJson("/api/profile/views"),
        ]);

        const [bids, connections, views] = optionalEndpoints;

        for (const result of optionalEndpoints) {
          if (isTierLimit(result.response.status, result.data)) {
            setLimitedFeature(asString(asRecord(result.data).feature, "growth data"));
            setUpgradeOpen(true);
          }
        }

        if (bids.response.ok) nextStats.activeBids = Number(bids.data.total || bids.data.count || 0);
        if (connections.response.ok) nextStats.connections = Number(connections.data.total || connections.data.count || 0);
        if (views.response.ok) nextStats.profileViews = Number(views.data.total || views.data.count || 0);

        setStats(nextStats);
      } catch (err) {
        console.error("Failed to load stats:", err);
      } finally {
        setStatsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const statCards: StatCard[] = useMemo(() => {
    if (role === "SUPPLIER") {
      return [
        { label: "Products Listed", value: stats.productsListed, icon: Package, color: "bg-[#eef4ff] text-[#173b8f]" },
        { label: "Active Bids", value: stats.activeBids, icon: TrendingUp, color: "bg-slate-100 text-slate-700" },
        { label: "Connections", value: stats.connections, icon: Users, color: "bg-emerald-50 text-emerald-700" },
        { label: "Profile Views", value: stats.profileViews, icon: Eye, color: "bg-slate-100 text-slate-700" },
      ];
    }

    return [
      { label: "Requirements Posted", value: stats.requirementsCount, icon: BarChart3, color: "bg-[#eef4ff] text-[#173b8f]" },
      { label: "Active Bids", value: stats.activeBids, icon: TrendingUp, color: "bg-slate-100 text-slate-700" },
      { label: "Connections", value: stats.connections, icon: Users, color: "bg-emerald-50 text-emerald-700" },
      { label: "Profile Views", value: stats.profileViews, icon: Eye, color: "bg-slate-100 text-slate-700" },
    ];
  }, [role, stats]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2454d6]" />
      </div>
    );
  }

  return (
    <div className="enterprise-page">
      <div className="enterprise-container">
        <div className="rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-300/40">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge className="bg-[#101820] text-white">{tier}</Badge>
              <Badge variant="outline">{role || "USER"}</Badge>
            </div>
            <p className="page-kicker">Control room</p>
            <h1 className="page-title mt-2">
              {role === "BUYER" ? "Buyer Dashboard" : "Supplier Dashboard"}
            </h1>
            <p className="page-subtitle">
              {email ? `${email} - ` : ""}
              {role === "BUYER"
                ? "Post requirements and manage supplier bids."
                : "Track catalog coverage, bids, and buyer interest."}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {role === "BUYER" ? (
              <Button asChild className="h-10 text-white">
                <Link href="/create-requirement">
                  <Plus className="h-4 w-4" />
                  Create Requirement
                </Link>
              </Button>
            ) : (
              <Button asChild className="h-10 text-white">
                <Link href="/create-catalog">
                  <Plus className="h-4 w-4" />
                  Add Catalog
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="h-10">
              <Link href="/upgrade">
                <Sparkles className="h-4 w-4" />
                Upgrade
              </Link>
            </Button>
          </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="metric-card interactive-surface p-5">
                <div className="flex items-start gap-4">
                  <div className={`rounded-lg p-2 ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                    {statsLoading ? (
                      <div className="mt-3 h-8 w-16 animate-pulse rounded bg-slate-200" />
                    ) : (
                      <p className="mt-2 text-3xl font-bold text-slate-950">
                        {compactNumber(stat.value)}
                      </p>
                    )}
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#2454d6] transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(8, stat.value * 12))}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="premium-panel">
            <h2 className="text-base font-semibold text-slate-950">Quick Actions</h2>
            <div className="mt-4 space-y-3">
              <Link
                href={role === "BUYER" ? "/create-requirement" : "/create-catalog"}
                className="interactive-surface flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium text-slate-950">
                    {role === "BUYER" ? "Create Requirement" : "Add Catalog Item"}
                  </p>
                  <p className="text-sm text-slate-600">
                    {role === "BUYER" ? "Post a new procurement request" : "Publish a product for buyers"}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                href="/requirements"
                className="interactive-surface flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium text-slate-950">
                    {role === "BUYER" ? "Browse Requirements" : "Browse Buyer Requirements"}
                  </p>
                  <p className="text-sm text-slate-600">Review marketplace activity</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </Card>

          <Card className="premium-panel">
            <h2 className="text-base font-semibold text-slate-950">Recent Activity</h2>
            <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              Activity feed is ready for backend events. Requirement, bid, and message updates will appear here.
            </div>
          </Card>

          <Card className="interactive-surface rounded-lg border-slate-800 bg-[#101820] p-5 text-white">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1 h-5 w-5 text-[#b88a35]" />
              <div>
                <h2 className="text-base font-semibold text-white">Upgrade Prompt</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Growth tools unlock richer analytics, more comparisons, and higher usage limits.
                </p>
                <Button asChild className="mt-4 bg-white text-slate-950 hover:bg-slate-100">
                  <Link href="/upgrade">Compare plans</Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Upgrade required</DialogTitle>
            <DialogDescription>
              Your current plan has reached the limit for {limitedFeature}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-950">Current plan</p>
              <p className="mt-2 text-2xl font-bold text-slate-950">{tier}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Core marketplace access with starter-level visibility and limits.
              </p>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-950">Growth plan</p>
              <p className="mt-2 text-2xl font-bold text-blue-950">Upgrade</p>
              <p className="mt-2 text-sm leading-6 text-blue-800">
                Higher limits, richer bid analytics, and profile discovery insights.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpgradeOpen(false)}>
              Later
            </Button>
            <Button asChild className="text-white">
              <Link href="/upgrade">View comparison</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
