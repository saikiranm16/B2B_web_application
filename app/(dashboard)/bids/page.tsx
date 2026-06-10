"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  Loader2,
  Search,
  ShieldAlert,
  ThumbsDown,
  Trophy,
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
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type BidStatus = "SUBMITTED" | "SHORTLISTED" | "REJECTED" | "AWARDED";

type BidRow = {
  id: string;
  requirementId: string;
  requirementTitle?: string;
  supplierName: string;
  supplierEmail?: string;
  supplierBadge?: string;
  supplierTier?: string;
  supplierKycStatus?: string;
  pricePerUnit: number;
  totalPrice: number;
  deliveryDays: number;
  paymentTerms: string;
  coveringNote?: string;
  submittedAt: string;
  status: BidStatus;
};

type ConfirmAction = {
  bid: BidRow;
  action: "shortlist" | "reject";
} | null;

type ApiRecord = Record<string, unknown>;

const asRecord = (value: unknown): ApiRecord =>
  value && typeof value === "object" ? (value as ApiRecord) : {};

const asString = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const formatMoney = (value: number) => `INR ${value.toLocaleString("en-IN")}`;

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getStatusClass = (status: BidStatus) => {
  const colors: Record<BidStatus, string> = {
    SUBMITTED: "bg-blue-100 text-blue-800",
    SHORTLISTED: "bg-emerald-100 text-emerald-800",
    REJECTED: "bg-red-100 text-red-800",
    AWARDED: "bg-amber-100 text-amber-800",
  };
  return colors[status];
};

const normalizeBids = (data: unknown): BidRow[] => {
  const container = asRecord(data);
  const rows = Array.isArray(data) ? data : Array.isArray(container.data) ? container.data : [];

  return rows.map((item) => {
    const bid = asRecord(item);
    const supplier = asRecord(bid.supplier);
    const supplierProfile = asRecord(supplier.supplierProfile);
    const requirement = asRecord(bid.requirement);

    return {
      id: asString(bid.id),
      requirementId: asString(bid.requirementId, asString(requirement.id)),
      requirementTitle: asString(bid.requirementTitle, asString(requirement.title)),
      supplierName:
        asString(bid.supplierName) ||
        asString(supplierProfile.companyName) ||
        asString(supplier.email) ||
        "Supplier",
      supplierEmail: asString(bid.supplierEmail, asString(supplier.email)),
      supplierBadge: asString(bid.supplierBadge),
      supplierTier: asString(bid.supplierTier, asString(supplier.tier)),
      supplierKycStatus: asString(bid.supplierKycStatus, asString(supplier.kycStatus)),
      pricePerUnit: Number(bid.pricePerUnit || bid.unitPrice || 0),
      totalPrice: Number(bid.totalPrice || 0),
      deliveryDays: Number(bid.deliveryDays || 0),
      paymentTerms: asString(bid.paymentTerms, "Not provided"),
      coveringNote: asString(bid.coveringNote),
      submittedAt: asString(bid.submittedAt, asString(bid.createdAt, new Date().toISOString())),
      status: asString(bid.status, "SUBMITTED").toUpperCase() as BidStatus,
    };
  });
};

export default function BidsPage() {
  const [bids, setBids] = useState<BidRow[]>([]);
  const [role, setRole] = useState<"BUYER" | "SUPPLIER" | null>(null);
  const [requirementId, setRequirementId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedBid, setSelectedBid] = useState<BidRow | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const loadBids = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const selectedRequirementId = params.get("requirementId") || "";
        setRequirementId(selectedRequirementId);

        const user = await apiFetch("/api/me");
        setRole(user.role);

        const endpoint = selectedRequirementId
          ? `/api/requirements/${selectedRequirementId}/bids`
          : "/api/bids";

        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });

        if (response.status === 404 || response.status === 405) {
          setBids([]);
          return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Failed to load bids");
        }

        setBids(normalizeBids(data));
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Failed to load bids"));
      } finally {
        setLoading(false);
      }
    };

    loadBids();
  }, []);

  const filteredBids = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return bids;

    return bids.filter((bid) =>
      [bid.supplierName, bid.supplierEmail, bid.requirementTitle, bid.status]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle))
    );
  }, [bids, query]);

  const submitAction = async () => {
    if (!confirmAction) return;

    setActionLoading(true);
    const { bid, action } = confirmAction;
    const nextStatus: BidStatus = action === "shortlist" ? "SHORTLISTED" : "REJECTED";

    try {
      const response = await fetch(`/api/bids/${bid.id}/${action}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      if (response.status !== 404 && response.status !== 405) {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Action failed");
      }

      setBids((prev) =>
        prev.map((item) => (item.id === bid.id ? { ...item, status: nextStatus } : item))
      );
      setConfirmAction(null);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Action failed"));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <div className="space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-12 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-72 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">
              {role === "SUPPLIER" ? "Submitted Bids" : "Buyer Bid Tray"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {requirementId
                ? "Review supplier proposals for the selected requirement."
                : "Track proposals, shortlist suppliers, and prepare award decisions."}
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search bids"
              className="h-10 pl-9"
            />
          </div>
        </div>

        {error && (
          <Card className="rounded-lg border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </Card>
        )}

        <Card className="focus-panel rounded-lg p-0">
          {filteredBids.length === 0 ? (
            <div className="p-8 text-center sm:p-12">
              <Trophy className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="mt-4 text-lg font-semibold text-slate-950">No bids yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Supplier proposals will appear here with shortlist, rejection, and supplier detail controls.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/requirements">Back to Requirements</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Supplier</th>
                      <th className="px-4 py-3 font-semibold">Price</th>
                      <th className="px-4 py-3 font-semibold">Delivery</th>
                      <th className="px-4 py-3 font-semibold">Submitted</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBids.map((bid) => (
                      <tr key={bid.id} className="align-top transition hover:bg-slate-50">
                        <td className="px-4 py-4">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-950">{bid.supplierName}</p>
                              <p className="text-xs text-slate-500">{bid.supplierEmail || "No email"}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {bid.supplierKycStatus === "APPROVED" ? (
                                  <Badge className="bg-emerald-100 text-emerald-800">
                                    <BadgeCheck className="h-3 w-3" />
                                    Approved
                                  </Badge>
                                ) : (
                                  <Badge className="bg-amber-100 text-amber-800">
                                    <ShieldAlert className="h-3 w-3" />
                                    KYC pending
                                  </Badge>
                                )}
                                {bid.supplierBadge && <Badge variant="outline">{bid.supplierBadge}</Badge>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-950">{formatMoney(bid.totalPrice)}</p>
                          <p className="text-xs text-slate-500">{formatMoney(bid.pricePerUnit)} per unit</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-slate-950">{bid.deliveryDays} days</p>
                          <p className="text-xs text-slate-500">{bid.paymentTerms}</p>
                        </td>
                        <td className="px-4 py-4 text-slate-600">{formatDate(bid.submittedAt)}</td>
                        <td className="px-4 py-4">
                          <Badge className={getStatusClass(bid.status)}>{bid.status}</Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedBid(bid)}>
                              <Eye className="h-4 w-4" />
                              View
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={bid.status === "SHORTLISTED"}
                              onClick={() => setConfirmAction({ bid, action: "shortlist" })}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Shortlist
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={bid.status === "REJECTED"}
                              onClick={() => setConfirmAction({ bid, action: "reject" })}
                            >
                              <ThumbsDown className="h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 p-4 lg:hidden">
                {filteredBids.map((bid) => (
                  <div key={bid.id} className="interactive-surface rounded-lg border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-950">{bid.supplierName}</p>
                        <p className="truncate text-xs text-slate-500">{bid.supplierEmail || "No email"}</p>
                      </div>
                      <Badge className={getStatusClass(bid.status)}>{bid.status}</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Total</p>
                        <p className="font-semibold text-slate-950">{formatMoney(bid.totalPrice)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Delivery</p>
                        <p className="font-semibold text-slate-950">{bid.deliveryDays} days</p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-3">
                      <Button variant="outline" onClick={() => setSelectedBid(bid)}>
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        disabled={bid.status === "SHORTLISTED"}
                        onClick={() => setConfirmAction({ bid, action: "shortlist" })}
                      >
                        Shortlist
                      </Button>
                      <Button
                        variant="destructive"
                        disabled={bid.status === "REJECTED"}
                        onClick={() => setConfirmAction({ bid, action: "reject" })}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <Dialog open={Boolean(selectedBid)} onOpenChange={(open) => !open && setSelectedBid(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Supplier proposal</DialogTitle>
            <DialogDescription>
              Review commercial terms and supplier contact details.
            </DialogDescription>
          </DialogHeader>
          {selectedBid && (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold text-slate-950">{selectedBid.supplierName}</p>
                <p className="mt-1 text-sm text-slate-600">{selectedBid.supplierEmail || "No email provided"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge className={getStatusClass(selectedBid.status)}>{selectedBid.status}</Badge>
                  {selectedBid.supplierTier && <Badge variant="outline">{selectedBid.supplierTier}</Badge>}
                  {selectedBid.supplierBadge && <Badge variant="outline">{selectedBid.supplierBadge}</Badge>}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Total price</p>
                  <p className="font-semibold text-slate-950">{formatMoney(selectedBid.totalPrice)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Delivery</p>
                  <p className="font-semibold text-slate-950">{selectedBid.deliveryDays} days</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">Covering note</p>
                <p className="mt-2 rounded-lg border border-slate-200 p-3 text-sm leading-6 text-slate-700">
                  {selectedBid.coveringNote || "No covering note provided."}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(confirmAction)} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmAction?.action === "shortlist" ? "Shortlist this supplier?" : "Reject this bid?"}
            </DialogTitle>
            <DialogDescription>
              This updates the bid row immediately and will call the matching API when the backend is connected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmAction?.action === "reject" ? "destructive" : "default"}
              onClick={submitAction}
              disabled={actionLoading}
            >
              {actionLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
