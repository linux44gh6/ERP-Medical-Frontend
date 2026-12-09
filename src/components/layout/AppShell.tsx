"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BedDouble,
  Bell,
  Boxes,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Globe,
  HeartPulse,
  Hospital,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Microscope,
  PackageSearch,
  PhoneCall,
  Pill,
  Plus,
  Receipt,
  ScanLine,
  Scissors,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Siren,
  Stethoscope,
  UserRoundCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { SIDEBAR_GROUPS, ROLE_PERMISSIONS } from "@/data/rbac";
import { useErp } from "@/context/ErpContext";
import { UserRole } from "@/types/erp";
import { cn } from "@/lib/utils";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { CallOverlay } from "@/components/calling/CallOverlay";
import { QuickSmsModal } from "@/components/sms/QuickSmsModal";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MessageSquare,
  Users,
  CalendarClock,
  UserRoundCheck,
  HeartPulse,
  Stethoscope,
  BedDouble,
  Siren,
  Hospital,
  Scissors,
  Microscope,
  FlaskConical,
  ScanLine,
  Pill,
  PackageSearch,
  Building2,
  Receipt,
  ShieldCheck,
  Briefcase,
  Wallet,
  Landmark,
  Boxes,
  BarChart3,
  Bell,
  Settings,
};

const ALL_ROLES = Object.keys(ROLE_PERMISSIONS) as UserRole[];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    tenants,
    activeTenant,
    switchTenant,
    currentUser,
    loginAsRole,
    logout,
    notifications,
    settings,
    patients,
    doctors,
    diagnosticOrders,
    medicines,
    invoices,
    emergencyCases,
  } = useErp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    clinical: true,
    diagnostics: true,
    "pharmacy-clinic": true,
    "medical-staff": true,
    finance: true,
    operations: true,
    system: true,
  });

  const allowedSet = useMemo(() => {
    const roleAllowed = new Set(ROLE_PERMISSIONS[currentUser.role].allowedModules);
    const tenantAllowed = new Set(activeTenant.enabledModules);
    // Super Admin always retains access to SaaS Tenants console across any tenant
    if (currentUser.role === "Super Admin") {
      tenantAllowed.add("tenants");
    }
    return new Set([...roleAllowed].filter((m) => tenantAllowed.has(m)));
  }, [currentUser.role, activeTenant.enabledModules]);

  const visibleGroups = useMemo(() => {
    return SIDEBAR_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((item) => allowedSet.has(item.id)),
    })).filter((g) => g.items.length > 0);
  }, [allowedSet]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const liveBadges: Record<string, string | undefined> = useMemo(() => {
    const activeEr = emergencyCases.filter((e) => e.status !== "Discharged").length;
    const pendingDiag = diagnosticOrders.filter(
      (d) => d.status !== "Pathologist Approved" && d.status !== "Delivered"
    ).length;
    const lowStock = medicines.filter((m) => m.stockQty <= m.reorderLevel).length;
    return {
      emergency: activeEr > 0 ? String(activeEr) : undefined,
      diagnostics: pendingDiag > 0 ? String(pendingDiag) : undefined,
      "medicine-inventory": lowStock > 0 ? String(lowStock) : undefined,
      notifications: unreadCount > 0 ? String(unreadCount) : undefined,
    };
  }, [emergencyCases, diagnosticOrders, medicines, unreadCount]);

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: { type: string; title: string; subtitle: string; href: string }[] = [];

    patients
      .filter((p) => p.fullName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.phone.includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({ type: "Patient", title: p.fullName, subtitle: `${p.id} · ${p.bloodGroup}`, href: `/patients/${p.id}` })
      );

    doctors
      .filter((d) => d.name.toLowerCase().includes(q) || d.department.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((d) =>
        results.push({ type: "Doctor", title: d.name, subtitle: `${d.department} · ${d.availability}`, href: "/doctors" })
      );

    diagnosticOrders
      .filter((o) => o.orderNumber.toLowerCase().includes(q) || o.patientName.toLowerCase().includes(q) || o.testNames.join(" ").toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((o) =>
        results.push({ type: "Lab Order", title: o.orderNumber, subtitle: `${o.patientName} · ${o.status}`, href: "/diagnostics" })
      );

    medicines
      .filter((m) => m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((m) =>
        results.push({ type: "Medicine", title: m.name, subtitle: `SKU ${m.sku} · ${m.stockQty} in stock`, href: "/medicine-inventory" })
      );

    invoices
      .filter((i) => i.invoiceNo.toLowerCase().includes(q) || i.patientName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((i) =>
        results.push({ type: "Invoice", title: i.invoiceNo, subtitle: `${i.patientName} · ${i.status}`, href: "/billing" })
      );

    return results.slice(0, 8);
  }, [globalSearch, patients, doctors, diagnosticOrders, medicines, invoices]);

  // Render full-page without shell on /login and /signup
  if (pathname === "/login" || pathname === "/signup") {
    return (
      <>
        {children}
        <ToastContainer />
      </>
    );
  }

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes("lab") || q.includes("test") || q.includes("diag")) router.push("/diagnostics");
    else if (q.includes("pharm") || q.includes("med")) router.push("/pharmacy");
    else if (q.includes("bill") || q.includes("inv")) router.push("/billing");
    else if (q.includes("doc")) router.push("/doctors");
    else if (q.includes("bed") || q.includes("ipd")) router.push("/ipd");
    else if (q.includes("app")) router.push("/appointments");
    else router.push("/patients");
    setGlobalSearch("");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#142D4E] text-slate-200">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F9D8A] text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-white">{activeTenant.name}</p>
            <p className="truncate text-[10px] font-medium text-teal-300/90">
              {activeTenant.facilityType} · {activeTenant.plan}
            </p>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-3">
        {visibleGroups.map((group) => {
          const isOpen = expandedGroups[group.id] ?? true;
          return (
            <div key={group.id}>
              <button
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200"
              >
                <span>{group.label}</span>
                {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              </button>
              {isOpen && (
                <div className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all",
                          active
                            ? "bg-[#0F9D8A] text-white shadow-sm"
                            : "text-slate-300 hover:bg-white/8 hover:text-white"
                        )}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-white" : "text-slate-400 group-hover:text-teal-300"
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {(liveBadges[item.id] ?? item.badge) && (
                          <span
                            className={cn(
                              "ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                              active
                                ? "bg-white/20 text-white"
                                : "bg-[#0F9D8A]/20 text-teal-300"
                            )}
                          >
                            {liveBadges[item.id] ?? item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Profile Card */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/6 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F9D8A] text-xs font-bold text-white">
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-[10px] text-teal-300">{currentUser.role}</p>
          </div>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative hidden w-full max-w-md sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search patients, doctors, lab orders, invoices, medicines..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
              />
              {searchFocused && globalSearch.trim().length >= 2 && (
                <div className="modal-scroll absolute left-0 right-0 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-slate-400">
                      No matching records found for &ldquo;{globalSearch}&rdquo;
                    </p>
                  ) : (
                    searchResults.map((res, i) => (
                      <Link
                        key={`${res.href}-${i}`}
                        href={res.href}
                        onClick={() => {
                          setGlobalSearch("");
                          setSearchFocused(false);
                        }}
                        className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs hover:bg-[#E6F7F4]/60"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{res.title}</p>
                          <p className="truncate text-[11px] text-slate-500">{res.subtitle}</p>
                        </div>
                        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#142D4E]">
                          {res.type}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Actions */}
            <div className="relative">
              <button
                onClick={() => {
                  setQuickAddOpen((v) => !v);
                  setRoleMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0C8272]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Quick Action</span>
              </button>
              {quickAddOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {[
                    { label: "Register New Patient", href: "/patients/new" },
                    { label: "Add New Nurse", href: "/nurses/new" },
                    { label: "Book Appointment", href: "/appointments?action=new" },
                    { label: "Create Diagnostic Order", href: "/diagnostics?action=new" },
                    { label: "Admit IPD Patient", href: "/ipd?action=new" },
                    { label: "New Pharmacy Sale", href: "/pharmacy" },
                    { label: "Generate Invoice", href: "/billing?action=new" },
                  ].map((act) => (
                    <Link
                      key={act.label}
                      href={act.href}
                      onClick={() => setQuickAddOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#E6F7F4] hover:text-[#0C8272]"
                    >
                      {act.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* RBAC Role Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setRoleMenuOpen((v) => !v);
                  setQuickAddOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                title="Switch active RBAC role"
              >
                <Shield className="h-3.5 w-3.5 text-[#0F9D8A]" />
                <span className="hidden md:inline">{currentUser.role}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {roleMenuOpen && (
                <div className="smooth-scroll absolute right-0 mt-2 max-h-96 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-2.5 pb-2 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      RBAC Role Preview (12 Roles)
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {ALL_ROLES.map((role) => (
                      <button
                        key={role}
                        onClick={() => {
                          loginAsRole(role);
                          setRoleMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                          currentUser.role === role
                            ? "bg-[#E6F7F4] font-semibold text-[#0C8272]"
                            : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        <span>{role}</span>
                        {currentUser.role === role && (
                          <span className="h-2 w-2 rounded-full bg-[#0F9D8A]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* IP Calling Center Shortcut */}
            <Link
              href="/calling"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-[#0F9D8A] hover:bg-[#E6F7F4]"
              aria-label="IP Calling Center"
              title="Open IP Calling Center"
            >
              <PhoneCall className="h-4 w-4" />
            </Link>

            {/* SMS Center Shortcut */}
            <Link
              href="/sms"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-[#142D4E] hover:bg-slate-50"
              aria-label="SMS Messaging Center"
              title="Open SMS Messaging Center"
            >
              <MessageSquare className="h-4 w-4" />
            </Link>

            {/* Notifications */}
            <Link
              href="/notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* Multi-Tenant Workspace Switcher */}
            <div className="relative hidden xl:block">
              <button
                onClick={() => {
                  setTenantMenuOpen((v) => !v);
                  setRoleMenuOpen(false);
                  setQuickAddOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
                title="Switch Tenant Organization"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="max-w-[140px] truncate">{activeTenant.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {tenantMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-2.5 pb-2 pt-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Multi-Tenant Workspaces ({tenants.length})
                    </p>
                  </div>
                  <div className="mt-1 space-y-1">
                    {tenants.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          switchTenant(t.id);
                          setTenantMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                          activeTenant.id === t.id
                            ? "bg-[#E6F7F4] text-[#0B7D6E]"
                            : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{t.name}</p>
                          <p className="truncate text-[10px] text-slate-500">
                            {t.facilityType} · {t.plan}
                          </p>
                        </div>
                        {activeTenant.id === t.id && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0F9D8A]" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 border-t border-slate-100 pt-2 flex items-center justify-between gap-2 px-1">
                    <Link
                      href="/signup"
                      onClick={() => setTenantMenuOpen(false)}
                      className="text-[11px] font-bold text-[#0F9D8A] hover:underline"
                    >
                      + Register Organization
                    </Link>
                    <Link
                      href="/tenants"
                      onClick={() => setTenantMenuOpen(false)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#142D4E]"
                    >
                      Manage All →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6">{children}</main>
      </div>

      <ToastContainer />
      <CallOverlay />
      <QuickSmsModal />
    </div>
  );
}
