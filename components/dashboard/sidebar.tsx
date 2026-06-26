"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { LayoutDashboard, FileText, MessageSquare, User, LogOut, LibraryBig } from "lucide-react";
import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

const buyerNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/requirements", label: "Requirements", icon: FileText },
  { href: "/create-requirement", label: "Create Requirement", icon: FileText },
  { href: "/bids", label: "Bids", icon: MessageSquare },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User }
];

const supplierNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/requirements", label: "Browse Requirements", icon: FileText },
  { href: "/create-catalog", label: "Add Catalog", icon: FileText },
  { href: "/bids", label: "Bids", icon: MessageSquare },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User }
];

export function Sidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<"BUYER" | "SUPPLIER" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRole = async () => {
      try {
        const user = await apiFetch("/api/me");
        setRole(user.role);
      } catch (err) {
        console.error("Failed to load role:", err);
      } finally {
        setLoading(false);
      }
    };
    loadRole();
  }, []);

  const items = role === "BUYER" ? buyerNavItems : supplierNavItems;

  const NavContent = () => (
    <nav className="space-y-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant="ghost"
              className={`h-10 w-full justify-start gap-3 rounded-lg px-3 ${
                isActive
                  ? "bg-[#eef4ff] text-[#173b8f] shadow-none ring-1 ring-blue-100 hover:bg-[#eef4ff]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        );
      })}

      {/* Role-aware catalog view */}
      <Link href="/suppliers/catalog">
        <Button
          variant="ghost"
          className="h-10 w-full justify-start gap-3 rounded-lg px-3 text-slate-600 hover:bg-slate-100 hover:text-slate-950"
        >
          <LibraryBig className="h-4 w-4" />
          {role === "SUPPLIER" ? "View My Catalog" : "View Catalogs"}
        </Button>
      </Link>

      <div className="mt-5 border-t border-slate-200 pt-5">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Workspace
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {loading ? "Loading" : role === "BUYER" ? "Buyer desk" : "Supplier desk"}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        className="mt-3 h-10 w-full justify-start gap-3 rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/signin";
        }}
      >
        <LogOut className="h-4 w-4" />
        Logout
      </Button>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white/95 px-4 py-5 shadow-sm shadow-slate-300/40 md:flex">
        <div className="mb-7 px-2">
          <Logo href="/dashboard" />
        </div>
        <NavContent />
      </aside>
    </>
  );
}
