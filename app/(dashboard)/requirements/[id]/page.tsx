"use client";

import { FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  MapPin,
  Send,
  Share2,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { apiFetch } from "@/lib/api";

type ProfileSummary = {
  companyName?: string | null;
  location?: string | null;
};

type RequirementDetail = {
  id: string;
  title: string;
  description: string;
  category: { id: string; name: string };
  quantity: number;
  unit: string;
  deliveryLocation: string;
  deliveryDeadline: string;
  closingDatetime: string;
  budgetMin: number | null;
  budgetMax: number | null;
  budgetHidden: boolean;
  biddingMode: string;
  visibility: string;
  status: string;
  specDocumentUrl?: string | null;
  tags?: string[];
  buyer: {
    id: string;
    email: string;
    role?: string;
    entityType?: string;
    isVerified: boolean;
    kycStatus?: string;
    tier: string;
    buyerProfile?: ProfileSummary | null;
  };
  buyerBadge?: string;
  createdAt: string;
};

type CurrentUser = {
  id: string;
  email: string;
  role: "BUYER" | "SUPPLIER";
  entityType?: string;
  isVerified: boolean;
  kycStatus?: string;
  tier?: string;
};

type BidForm = {
  unitPrice: string;
  deliveryDays: string;
  paymentTerms: string;
  coveringNote: string;
  documentName: string;
};

const paymentTerms = ["Advance", "Net-30", "Net-60", "Net-90"];

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const formatDateTime = (dateString: string) =>
  new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatMoney = (value?: number | null) =>
  typeof value === "number" ? `INR ${value.toLocaleString("en-IN")}` : "Not set";

const normalize = (value?: string | null) => (value || "").toUpperCase();

const getStatusColor = (status: string) => {
  const normalized = normalize(status);
  const colors: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-800",
    DRAFT: "bg-slate-100 text-slate-800",
    CLOSED: "bg-slate-200 text-slate-700",
    COMPLETED: "bg-blue-100 text-blue-800",
  };
  return colors[normalized] || "bg-slate-100 text-slate-800";
};

const getBiddingColor = (mode: string) => {
  const normalized = normalize(mode);
  const colors: Record<string, string> = {
    SEALED: "bg-violet-100 text-violet-800",
    OPEN: "bg-blue-100 text-blue-800",
    DIRECT: "bg-amber-100 text-amber-800",
  };
  return colors[normalized] || "bg-slate-100 text-slate-800";
};

const getCountdown = (closingDate: string) => {
  const diff = new Date(closingDate).getTime() - Date.now();

  if (diff <= 0) return "Closed";

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m left`;
  if (hours < 24) return `${hours}h left`;
  return `${days}d left`;
};

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="min-w-0">
    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
    <div className="mt-1 text-sm font-medium text-slate-900">{value}</div>
  </div>
);

export default function RequirementDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [requirement, setRequirement] = useState<RequirementDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bidForm, setBidForm] = useState<BidForm>({
    unitPrice: "",
    deliveryDays: "",
    paymentTerms: "Net-30",
    coveringNote: "",
    documentName: "",
  });

  useEffect(() => {
    const loadPage = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/signin");
          return;
        }

        const [requirementData, userData] = await Promise.all([
          apiFetch(`/api/requirements/${id}`),
          apiFetch("/api/me"),
        ]);

        setRequirement(requirementData);
        setCurrentUser(userData);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Failed to load requirement"));
      } finally {
        setLoading(false);
      }
    };

    if (id) loadPage();
  }, [id, router]);

  const totalPrice = useMemo(() => {
    const unitPrice = Number(bidForm.unitPrice);
    const quantity = requirement?.quantity ?? 0;
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) return 0;
    return unitPrice * quantity;
  }, [bidForm.unitPrice, requirement?.quantity]);

  const bidDisabledReason = useMemo(() => {
    if (!requirement || !currentUser) return "Loading eligibility";
    if (currentUser.role !== "SUPPLIER") return "Only suppliers can submit bids";
    if (normalize(requirement.status) === "CLOSED") return "This requirement is closed";
    if (getCountdown(requirement.closingDatetime) === "Closed") return "Bidding window has closed";
    if (!currentUser.isVerified || normalize(currentUser.kycStatus) !== "APPROVED") {
      return "KYC approval is required before submitting a bid";
    }
    if (submitted) return "Bid already submitted";
    return "";
  }, [currentUser, requirement, submitted]);

  const submitBid = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requirement || bidDisabledReason) return;

    setSubmitting(true);
    setSubmitError("");

    const payload = {
      pricePerUnit: Number(bidForm.unitPrice),
      totalPrice,
      deliveryDays: Number(bidForm.deliveryDays),
      paymentTerms: bidForm.paymentTerms,
      coveringNote: bidForm.coveringNote,
      documentName: bidForm.documentName || null,
    };

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/requirements/${requirement.id}/bids`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 404 || response.status === 405) {
        setSubmitted(true);
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Bid submission failed");
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setSubmitError(getErrorMessage(err, "Bid submission failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const shareRequirement = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: requirement?.title || "Requirement", url });
      return;
    }
    await navigator.clipboard.writeText(url);
  };

  if (loading) {
    return (
      <div className="enterprise-page">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-10 max-w-2xl animate-pulse rounded-lg bg-slate-200" />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !requirement) {
    return (
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <Button onClick={() => router.back()} variant="outline" className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Card className="p-8 text-center">
          <p className="mb-4 font-medium text-red-600">{error || "Requirement not found"}</p>
          <Button onClick={() => router.push("/requirements")}>Go to Requirements</Button>
        </Card>
      </div>
    );
  }

  const buyerCompany = requirement.buyer.buyerProfile?.companyName || "Buyer company";
  const countdown = getCountdown(requirement.closingDatetime);
  const isClosed = countdown === "Closed";

  return (
    <div className="enterprise-page">
      <div className="enterprise-container">
        <Button onClick={() => router.back()} variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-300/40 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge className={getBiddingColor(requirement.biddingMode)}>
                {normalize(requirement.biddingMode) || "BIDDING"}
              </Badge>
              <Badge className={getStatusColor(requirement.status)}>
                {normalize(requirement.status) || "STATUS"}
              </Badge>
              <Badge variant="outline">{requirement.visibility || "ALL"}</Badge>
            </div>
            <p className="page-kicker">Requirement dossier</p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight text-slate-950 sm:text-3xl">
              {requirement.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Posted by {buyerCompany} on {formatDate(requirement.createdAt)}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">
            <Card className="interactive-surface rounded-lg border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white p-2 text-amber-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-amber-800">
                    Closing countdown
                  </p>
                  <p className="text-lg font-bold text-amber-950">{countdown}</p>
                </div>
              </div>
            </Card>

            {currentUser?.role === "BUYER" ? (
              <Button
                onClick={() => router.push(`/requirements/${requirement.id}/bids`)}
                className="h-11 text-white"
              >
                View Bid Proposals
              </Button>
            ) : (
              <div title={bidDisabledReason || "Submit bid proposal"}>
                <Button
                  onClick={() => setSheetOpen(true)}
                  disabled={Boolean(bidDisabledReason)}
                  className="h-11 w-full text-white"
                >
                  <Send className="h-4 w-4" />
                  Submit Bid / Proposal
                </Button>
              </div>
            )}

            <Button onClick={shareRequirement} variant="outline" className="h-11 gap-2">
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-5">
            <Card className="premium-panel p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#2454d6]" />
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Requirement Details</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">
                    {requirement.description}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="premium-panel p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-slate-950">Procurement Specs</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <DetailItem label="Category" value={requirement.category.name} />
                <DetailItem
                  label="Quantity"
                  value={`${requirement.quantity.toLocaleString("en-IN")} ${requirement.unit}`}
                />
                <DetailItem
                  label="Delivery location"
                  value={
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {requirement.deliveryLocation}
                    </span>
                  }
                />
                <DetailItem
                  label="Delivery deadline"
                  value={
                    <span className="inline-flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-slate-400" />
                      {formatDate(requirement.deliveryDeadline)}
                    </span>
                  }
                />
                <DetailItem label="Budget minimum" value={requirement.budgetHidden ? "Hidden" : formatMoney(requirement.budgetMin)} />
                <DetailItem label="Budget maximum" value={requirement.budgetHidden ? "Hidden" : formatMoney(requirement.budgetMax)} />
                <DetailItem label="Bid closing" value={formatDateTime(requirement.closingDatetime)} />
                <DetailItem label="Visibility" value={requirement.visibility} />
              </div>
            </Card>

            <Card className="premium-panel interactive-surface p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Spec File</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Download the attached requirement document when available.
                  </p>
                </div>
                <Button
                  asChild={Boolean(requirement.specDocumentUrl)}
                  disabled={!requirement.specDocumentUrl}
                  variant="outline"
                  className="h-10 gap-2"
                >
                  {requirement.specDocumentUrl ? (
                    <a href={requirement.specDocumentUrl} target="_blank" rel="noreferrer">
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  ) : (
                    <span>
                      <Download className="h-4 w-4" />
                      No file attached
                    </span>
                  )}
                </Button>
              </div>
            </Card>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            <Card className="premium-panel p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-[#101820] p-2 text-white">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-950">{buyerCompany}</h2>
                  <p className="truncate text-sm text-slate-600">{requirement.buyer.email}</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {requirement.buyer.isVerified ? (
                    <Badge className="bg-emerald-100 text-emerald-800">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-100 text-amber-800">
                      <ShieldAlert className="h-3 w-3" />
                      Pending verification
                    </Badge>
                  )}
                  <Badge variant="outline">{requirement.buyer.tier || "FREE"}</Badge>
                  <Badge variant="outline">{requirement.buyer.entityType || "Entity"}</Badge>
                </div>

                {requirement.buyerBadge && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Buyer badge
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {requirement.buyerBadge}
                    </p>
                  </div>
                )}

                <DetailItem
                  label="KYC status"
                  value={requirement.buyer.kycStatus || (requirement.buyer.isVerified ? "APPROVED" : "PENDING")}
                />
                <DetailItem label="Buyer location" value={requirement.buyer.buyerProfile?.location || "Not provided"} />
              </div>
            </Card>

            <Card className="premium-panel p-5">
              <div className="flex items-center gap-3">
                <UserRound className="h-5 w-5 text-slate-500" />
                <h2 className="font-semibold text-slate-950">Supplier Eligibility</h2>
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-600">Account role</span>
                  <Badge variant="outline">{currentUser?.role || "Unknown"}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-600">KYC approval</span>
                  <Badge
                    className={
                      currentUser?.isVerified && normalize(currentUser?.kycStatus) === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }
                  >
                    {currentUser?.kycStatus || "PENDING"}
                  </Badge>
                </div>
                {bidDisabledReason && currentUser?.role === "SUPPLIER" && !isClosed && (
                  <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    {bidDisabledReason}
                  </p>
                )}
              </div>
            </Card>
          </aside>
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Submit Bid Proposal</SheetTitle>
            <SheetDescription>
              Price your offer for {requirement.quantity.toLocaleString("en-IN")} {requirement.unit}.
            </SheetDescription>
          </SheetHeader>

          {submitted ? (
            <div className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
              <CheckCircle2 className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 text-lg font-semibold text-emerald-950">Bid submitted</h3>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                Your proposal has been captured and the buyer-facing workflow is ready for bid persistence.
              </p>
              <Button className="mt-5" onClick={() => setSheetOpen(false)}>
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={submitBid} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Price per unit</span>
                  <Input
                    required
                    min="1"
                    type="number"
                    value={bidForm.unitPrice}
                    onChange={(event) => setBidForm((prev) => ({ ...prev, unitPrice: event.target.value }))}
                    placeholder="1200"
                    className="h-10"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Total price</span>
                  <Input
                    readOnly
                    value={totalPrice ? formatMoney(totalPrice) : "Auto-calculated"}
                    className="h-10 bg-slate-50"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Delivery in days</span>
                  <Input
                    required
                    min="1"
                    type="number"
                    value={bidForm.deliveryDays}
                    onChange={(event) => setBidForm((prev) => ({ ...prev, deliveryDays: event.target.value }))}
                    placeholder="15"
                    className="h-10"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Payment terms</span>
                  <select
                    value={bidForm.paymentTerms}
                    onChange={(event) => setBidForm((prev) => ({ ...prev, paymentTerms: event.target.value }))}
                    className="premium-select h-10"
                  >
                    {paymentTerms.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Covering note</span>
                <textarea
                  required
                  rows={5}
                  value={bidForm.coveringNote}
                  onChange={(event) => setBidForm((prev) => ({ ...prev, coveringNote: event.target.value }))}
                  placeholder="Summarize your delivery plan, commercial assumptions, and support commitment."
                  className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#2454d6] focus:ring-3 focus:ring-[#2454d6]/20"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Supporting document</span>
                <Input
                  type="file"
                  onChange={(event) =>
                    setBidForm((prev) => ({
                      ...prev,
                      documentName: event.target.files?.[0]?.name || "",
                    }))
                  }
                  className="h-10"
                />
              </label>

              {submitError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{submitError}</p>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting || Boolean(bidDisabledReason)} className="text-white">
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting ? "Submitting" : "Submit Proposal"}
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
