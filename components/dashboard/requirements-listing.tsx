"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, DollarSign, Clock, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

interface Requirement {
  id: string;
  title: string;
  description: string;
  category: { id: string; name: string };
  quantity: number;
  unit: string;
  deliveryLocation: string;
  closingDatetime: string;
  budgetMin: number | null;
  budgetMax: number | null;
  budgetHidden: boolean;
  biddingMode: string;
  visibility: string;
  buyer: { email: string; isVerified: boolean; kycStatus: string; tier: string };
}

type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  children?: CategoryNode[];
};

type Filters = {
  categoryId: string;
  location: string;
  biddingMode: string;
  budgetMin: string;
  budgetMax: string;
  verifiedOnly: boolean;
  closingBefore: string;
};

const BIDDING_MODE_COLORS: Record<string, string> = {
  SEALED: "bg-slate-100 text-slate-800",
  OPEN: "bg-[#eef4ff] text-[#173b8f]",
  DIRECT: "bg-amber-100 text-amber-800"
};

export function RequirementsListing() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [role, setRole] = useState<"BUYER" | "SUPPLIER" | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [filters, setFilters] = useState<Filters>({
    categoryId: "",
    location: "",
    biddingMode: "",
    budgetMin: "",
    budgetMax: "",
    verifiedOnly: false,
    closingBefore: ""
  });

  const loadRequirements = useCallback(async (reset = false, targetPage?: number) => {
    try {
      setLoading(true);
      const currentPage = reset ? 1 : targetPage ?? page;

      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      if (filters.categoryId) params.append("categoryId", filters.categoryId);
      if (filters.location) params.append("location", filters.location);
      if (filters.biddingMode) params.append("biddingMode", filters.biddingMode);
      if (filters.closingBefore) params.append("closingBefore", filters.closingBefore);

      const data = await apiFetch(`/api/requirements?${params.toString()}`);

      if (reset) {
        setRequirements(data.data);
      } else {
        setRequirements((prev) => [...prev, ...data.data]);
      }

      setHasMore(data.count === 10);
      if (reset) setPage(1);
    } catch (err) {
      console.error("Failed to load requirements:", err);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await apiFetch("/api/me");
        setRole(user.role);

        const data = await apiFetch("/api/categories");
        setCategories(data);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    };

    loadData();
    const timer = window.setTimeout(() => {
      loadRequirements();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadRequirements]);

  const handleFilterChange = (key: keyof Filters, value: string | boolean) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApplyFilters = () => {
    loadRequirements(true);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadRequirements(false, nextPage);
  };

  const getClosingCountdown = (closingDate: string) => {
    const now = new Date();
    const closing = new Date(closingDate);
    const diff = closing.getTime() - now.getTime();

    if (diff < 0) return "Closed";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m left`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h left`;
    return `${Math.floor(diff / 86400000)}d left`;
  };

  return (
    <div className="enterprise-page">
      <div className="enterprise-container">
      <div className="mb-2 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-300/40 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="page-kicker">Marketplace</p>
          <h1 className="page-title mt-2">Procurement Feed</h1>
          <p className="page-subtitle">
            {role === "SUPPLIER"
              ? "Browse requirements and manage your catalog"
              : "Browse live procurement opportunities"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {role === "BUYER" && (
            <Button asChild className="h-11 rounded-lg text-white">
              <Link href="/create-requirement" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Requirement
              </Link>
            </Button>
          )}

          {role === "SUPPLIER" && (
            <Button asChild className="h-11 rounded-lg text-white">
              <Link href="/create-catalog" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Catalog
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card className="premium-panel sticky top-6 space-y-6">
            <div>
              <p className="page-kicker">Refine</p>
              <h2 className="mt-2 text-base font-semibold text-slate-900">Filters</h2>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <select
                value={filters.categoryId}
                onChange={(e) => handleFilterChange("categoryId", e.target.value)}
                className="premium-select"
              >
                <option value="">All Categories</option>
                {categories.map((parentCategory) => (
                  <optgroup key={parentCategory.id} label={parentCategory.name}>
                    {parentCategory.children && parentCategory.children.length > 0 ? (
                      parentCategory.children.map((childCategory) => (
                        <option key={childCategory.id} value={childCategory.id}>
                          {childCategory.name}
                        </option>
                      ))
                    ) : (
                      <option value={parentCategory.id}>{parentCategory.name}</option>
                    )}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Location</label>
              <Input
                placeholder="City or state"
                value={filters.location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                className="premium-field h-10"
              />
            </div>

            {/* Bidding Mode Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Bidding Mode</label>
              <div className="space-y-2">
                {["SEALED", "OPEN", "DIRECT"].map((mode) => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.biddingMode === mode}
                      onChange={() => handleFilterChange("biddingMode", filters.biddingMode === mode ? "" : mode)}
                      className="rounded"
                    />
                    <span className="text-sm text-slate-700">{mode}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Verified Only */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => handleFilterChange("verifiedOnly", e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-slate-700">Verified Buyers Only</span>
              </label>
            </div>

            {/* Closing Date Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Closing Before</label>
              <Input
                type="date"
                value={filters.closingBefore}
                onChange={(e) => handleFilterChange("closingBefore", e.target.value)}
                className="premium-field h-10"
              />
            </div>

            <Button onClick={handleApplyFilters} className="h-10 w-full rounded-lg text-white">
              Apply Filters
            </Button>
          </Card>
        </div>

        {/* Requirements Grid */}
        <div className="lg:col-span-3">
          {requirements.length === 0 && !loading ? (
            <Card className="premium-panel p-12 text-center">
              <p className="mb-4 font-semibold text-slate-900">No requirements found</p>
              <p className="text-sm text-slate-500">Try adjusting your filters or check back later</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {requirements.map((req) => (
                <a key={req.id} href={`/requirements/${req.id}`}>
                  <Card className="interactive-surface cursor-pointer rounded-lg border-slate-200 bg-white p-5">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="min-w-0">
                          <h3 className="text-lg font-semibold text-slate-950">{req.title}</h3>
                          <p className="text-sm text-slate-600 mt-1 line-clamp-2">{req.description}</p>
                        </div>
                        <Badge className="ml-3 shrink-0 bg-[#101820] text-white">{req.category.name}</Badge>
                      </div>

                      <div className="grid gap-3 text-sm text-slate-600 md:grid-cols-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{req.quantity}</span>
                          <span>{req.unit}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {req.deliveryLocation}
                        </div>
                        {!req.budgetHidden && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            INR {req.budgetMin?.toLocaleString("en-IN")} - INR {req.budgetMax?.toLocaleString("en-IN")}
                          </div>
                        )}
                        {req.budgetHidden && (
                          <div className="text-slate-500 italic">Budget: Undisclosed</div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                        <div className="flex items-center gap-2">
                          <Badge className={BIDDING_MODE_COLORS[req.biddingMode] || ""}>{req.biddingMode}</Badge>
                          {req.buyer.isVerified && (
                            <Badge variant="secondary" className="text-xs">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm font-medium text-amber-600">
                          <Clock className="h-4 w-4" />
                          {getClosingCountdown(req.closingDatetime)}
                        </div>
                      </div>
                    </div>
                  </Card>
                </a>
              ))}

              {hasMore && (
                <div className="text-center pt-4">
                  <Button
                    onClick={handleLoadMore}
                    disabled={loading}
                    variant="outline"
                    className="h-11 rounded-lg"
                  >
                    {loading ? "Loading..." : "Load More"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
