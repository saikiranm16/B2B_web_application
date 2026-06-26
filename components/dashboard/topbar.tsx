"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/brand/logo";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, LogOut, LayoutDashboard, FileText, MessageSquare, User } from "lucide-react";

export function TopBar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const parts = token.split(".");
        const payload = JSON.parse(atob(parts[1]));
        setUser(payload);
      }
    } catch (err) {
      console.error("Failed to decode token:", err);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/signin";
  };

  const items =
    user?.role === "BUYER"
      ? [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/requirements", label: "Requirements", icon: FileText },
          { href: "/create-requirement", label: "Create Requirement", icon: FileText },
          { href: "/bids", label: "Bids", icon: MessageSquare },
          { href: "/messages", label: "Messages", icon: MessageSquare },
          { href: "/profile", label: "Profile", icon: User },
        ]
      : [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/requirements", label: "Browse Requirements", icon: FileText },
          { href: "/create-catalog", label: "Add Catalog", icon: FileText },
          { href: "/bids", label: "Bids", icon: MessageSquare },
          { href: "/messages", label: "Messages", icon: MessageSquare },
          { href: "/profile", label: "Profile", icon: User },
        ];

  return (
    <>
      <div className="hidden h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 shadow-sm shadow-slate-300/40 backdrop-blur md:flex">
        <div>
          <p className="page-kicker">Procurement workspace</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-900">{user?.email || "User"}</p>
            <div className="mt-1 flex items-center justify-end gap-2">
              <Badge className="bg-[#101820] text-white text-xs">{user?.tier || "FREE"}</Badge>
              <Badge variant="outline" className="text-xs">{user?.role || "USER"}</Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm shadow-slate-300/40 md:hidden">
        <div className="flex items-center gap-2 min-w-0">
          <Logo compact markClassName="h-9 w-9" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-[#101820]">ProcureLink</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email || "User"}</p>
          </div>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[290px] sm:w-[320px]">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Navigation</p>
              <div className="mt-3">
                <Logo href="/dashboard" />
              </div>
            </div>

            <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-900 truncate">{user?.email || "User"}</p>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <Badge className="bg-[#101820] text-white text-xs">{user?.tier || "FREE"}</Badge>
                <Badge variant="outline" className="text-xs">{user?.role || "USER"}</Badge>
              </div>
            </div>

            <nav className="space-y-2">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className="h-11 w-full justify-start gap-3 rounded-lg"
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}

              <Link href="/suppliers/catalog">
                <Button variant="ghost" className="h-11 w-full justify-start gap-3 rounded-lg">
                  <FileText className="h-4 w-4" />
                  {user?.role === "SUPPLIER" ? "View My Catalog" : "View Catalogs"}
                </Button>
              </Link>

              <div className="pt-3 mt-3 border-t border-slate-200">
                <Button
                  variant="ghost"
                  className="h-11 w-full justify-start gap-3 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
