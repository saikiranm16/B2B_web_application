"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type TierLimitDetail = {
  feature?: string;
  tier?: string;
};

export function TierLimitModal() {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<TierLimitDetail>({});

  useEffect(() => {
    const onTierLimit = (event: Event) => {
      const customEvent = event as CustomEvent<TierLimitDetail>;
      setDetail(customEvent.detail || {});
      setOpen(true);
    };

    window.addEventListener("procurelink:tier-limit", onTierLimit);
    return () => window.removeEventListener("procurelink:tier-limit", onTierLimit);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <DialogTitle>Upgrade required</DialogTitle>
          <DialogDescription>
            Your current plan has reached the limit for {detail.feature || "this feature"}.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-950">Current</p>
            <p className="mt-2 text-2xl font-bold text-slate-950">{detail.tier || "Free"}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Core marketplace access with starter limits.
            </p>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
            <p className="text-sm font-semibold text-teal-950">Growth</p>
            <p className="mt-2 text-2xl font-bold text-teal-950">Higher limits</p>
            <p className="mt-2 text-sm leading-6 text-teal-800">
              Expanded usage, richer bid views, and discovery signals.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Later
          </Button>
          <Button asChild className="bg-teal-700 text-white hover:bg-teal-800">
            <Link href="/upgrade">Upgrade</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
