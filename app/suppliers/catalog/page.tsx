"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Loader2, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Me = { id: string; role: string } | null;

type Product = {
  id: string;
  name: string;
  specs: string;
  moq: number;
  leadTime: number;
  supplyArea: string;
  supplier: {
    id: string;
    companyName: string;
    location: string;
    supplierType: string;
    isVerified: boolean;
  };
};

export default function CatalogPage() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [me, setMe] = useState<Me>(null);
  const [scope, setScope] = useState<"mine" | "all">("mine");

  const fetchProducts = useCallback(async (p = 1, scopeParam?: "mine" | "all") => {
    setLoading(true);
    try {
      const s = scopeParam || scope;
      const supplierQuery = s === "all" ? "&supplierId=all" : "";
      const res = await apiFetch(`/api/suppliers/catalog?page=${p}${supplierQuery}`);
      setProducts(res.data || []);
      setTotal(res.total || 0);
      setPage(res.page || 1);
    } catch (err: unknown) {
      console.error("Failed to load catalog:", err instanceof Error ? err.message : err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    // load user role and products
    (async () => {
      try {
        const u = await apiFetch("/api/me");
        setMe(u || null);
        // default scope: suppliers see their own items; others see all
        if (u?.role === "SUPPLIER") {
          setScope("mine");
          await fetchProducts(1, "mine");
        } else {
          setScope("all");
          await fetchProducts(1, "all");
        }
      } catch {
        // unauthenticated or error -> show all
        setMe(null);
        setScope("all");
        await fetchProducts(1, "all");
      }
    })();
  }, [fetchProducts]);

  return (
    <div className="enterprise-page">
      <div className="enterprise-container">
      <div className="rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-300/40">
        <p className="page-kicker">Supplier intelligence</p>
        <h1 className="page-title mt-2">Catalog</h1>
        <p className="page-subtitle">Review products, lead times, and supplier coverage.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#2454d6]" />
        </div>
      ) : (
        <div className="space-y-4">
          {products.length === 0 ? (
            <Card className="premium-panel p-10 text-center">
              <PackageSearch className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-4 font-semibold text-slate-900">No products found.</p>
            </Card>
          ) : (
            products.map((p) => (
              <Card key={p.id} className="interactive-surface rounded-lg border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="min-w-0">
                  <Link href={`/suppliers/catalog/${p.id}`} className="text-lg font-semibold text-slate-950 hover:text-[#2454d6]">
                    {p.name}
                  </Link>
                  <div className="mt-1 line-clamp-2 text-sm text-slate-600">{p.specs}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline">MOQ {p.moq}</Badge>
                    <Badge variant="outline">{p.leadTime} days</Badge>
                    <Badge className="bg-[#eef4ff] text-[#173b8f]">{p.supplyArea}</Badge>
                  </div>
                </div>
                <div className="shrink-0 text-left text-sm text-slate-600 md:text-right">
                  <div className="font-semibold text-slate-900">{p.supplier.companyName}</div>
                  <div className="text-xs">{p.supplier.location}</div>
                </div>
                </div>
              </Card>
            ))
          )}

          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-slate-600">Total: {total}</div>
            <div className="flex items-center gap-2">
              {me?.role === "SUPPLIER" && (
                <div className="mr-2">
                  <label className="text-sm mr-2">View:</label>
                  <select
                    value={scope}
                    onChange={(e) => {
                      const s = e.target.value as "mine" | "all";
                      setScope(s);
                      fetchProducts(1, s);
                    }}
                    className="premium-select h-9"
                  >
                    <option value="mine">My catalogs</option>
                    <option value="all">All suppliers</option>
                  </select>
                </div>
              )}
              <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => fetchProducts(Math.max(1, page - 1))}
                disabled={page <= 1}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                onClick={() => fetchProducts(page + 1)}
                disabled={products.length === 0}
              >
                Next
              </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
