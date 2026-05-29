"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  User,
  Wallet,
  HeartHandshake,
  CalendarDays,
  Users,
  Megaphone,
  LineChart,
  ShieldCheck,
  Receipt,
  FolderClosed,
  Settings,
  LogOut,
  Menu,
  X,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const memberNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/contributions", label: "Contributions", icon: Wallet },
  { href: "/dashboard/welfare", label: "Welfare", icon: HeartHandshake },
  { href: "/dashboard/events", label: "Events", icon: CalendarDays },
  { href: "/dashboard/directory", label: "Directory", icon: Users },
  { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
  { href: "/dashboard/financials", label: "Transparency", icon: LineChart },
  { href: "/dashboard/profile", label: "My profile", icon: User },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/contributions", label: "Contributions", icon: Wallet },
  { href: "/admin/welfare", label: "Welfare", icon: HeartHandshake },
  { href: "/admin/expenses", label: "Expenses", icon: Receipt },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/documents", label: "Documents", icon: FolderClosed },
  { href: "/admin/reports", label: "Reports", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  variant,
  member,
  isAdmin,
  children,
}: {
  variant: "member" | "admin";
  member: {
    full_name: string;
    email: string;
    profile_photo: string | null;
    role: string;
  };
  isAdmin: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const nav = variant === "admin" ? adminNav : memberNav;

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-brand-700 focus-ring"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      <div className="lg:flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
            <Logo size="sm" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 lg:hidden focus-ring"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="flex h-[calc(100vh-4rem)] flex-col">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <Avatar
                src={member.profile_photo}
                name={member.full_name}
                size={40}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {member.full_name}
                </p>
                <p className="truncate text-xs capitalize text-slate-500">
                  {member.role}
                </p>
              </div>
            </div>

            <ul className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {nav.map((item) => {
                const active =
                  item.href === "/dashboard" || item.href === "/admin"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                        active
                          ? "bg-brand-600 text-white shadow-soft"
                          : "text-slate-600 hover:bg-slate-100 hover:text-brand-700",
                      )}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-slate-100 p-3">
              {isAdmin && variant === "member" && (
                <Link
                  href="/admin"
                  className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-accent-700 hover:bg-accent-50"
                >
                  <ShieldCheck size={18} />
                  Admin console
                </Link>
              )}
              {variant === "admin" && (
                <Link
                  href="/dashboard"
                  className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <LayoutDashboard size={18} />
                  Member view
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </div>
          </nav>
        </aside>

        {open && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main content */}
        <main className="min-h-screen flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
