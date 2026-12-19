"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  Files,
  Menu,
  Search,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from "lucide-react";

type Role = "ADMIN" | "MANAGER" | "VIEWER";

const navItems = [
  { href: "/", label: "Search Console", icon: Search },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/admin/audit", label: "Audit Logs", icon: BarChart3 },
];

const roleLabels: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  VIEWER: "Viewer",
};

export function Header() {
  const pathname = usePathname();
  const [role, setRole] = useState<Role>("VIEWER");
  const [name, setName] = useState("Demo Viewer");
  const [switching, setSwitching] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const desktopProfileRef = useRef<HTMLDivElement>(null);
  const mobileProfileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.user?.role) {
          setRole(data.user.role as Role);
          setName(data.user.name ?? `Demo ${roleLabels[data.user.role as Role]}`);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    function closeProfile(event: MouseEvent) {
      if (
        (!desktopProfileRef.current ||
          !desktopProfileRef.current.contains(event.target as Node)) &&
        (!mobileProfileRef.current ||
          !mobileProfileRef.current.contains(event.target as Node))
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", closeProfile);
    return () => document.removeEventListener("mousedown", closeProfile);
  }, []);

  async function switchRole(nextRole: Role) {
    if (switching) return;
    setSwitching(true);
    try {
      const response = await fetch("/api/auth/switch-role", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data?.session?.role !== nextRole) return;
      setRole(nextRole);
      setName(data.session.name ?? `Demo ${roleLabels[nextRole]}`);
      setProfileOpen(false);
      setMenuOpen(false);
      window.location.reload();
    } finally {
      setSwitching(false);
    }
  }

  const logo = logoFailed ? (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-600 text-white sm:size-10">
      <ShieldCheck size={20} strokeWidth={2.2} />
    </span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt=""
      className="h-9 w-auto max-w-32 object-contain sm:h-10"
      onError={() => setLogoFailed(true)}
    />
  );

  const roleControls = (compact = false) => (
    <div className={compact ? "grid grid-cols-3 gap-1" : "flex items-center gap-1"}>
      {(["ADMIN", "MANAGER", "VIEWER"] as Role[]).map((option) => (
        <button
          key={option}
          type="button"
          disabled={switching}
          onClick={() => switchRole(option)}
          className={
            compact
              ? `rounded-md px-2 py-2 text-xs font-bold ${
                  role === option
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600"
                } disabled:cursor-not-allowed disabled:opacity-60`
              : `rounded-md px-2.5 py-2 text-xs font-bold transition ${
                  role === option
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                } disabled:cursor-not-allowed disabled:opacity-60`
          }
          aria-pressed={role === option}
        >
          {roleLabels[option]}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between px-4 md:h-16 lg:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-slate-950"
          aria-label="VaultSearch home"
        >
          {logo}
          <span className="hidden text-lg font-bold md:inline">VaultSearch</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block" ref={desktopProfileRef}>
          <button
            type="button"
            disabled={switching}
            onClick={() => setProfileOpen((open) => !open)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left shadow-sm"
            aria-expanded={profileOpen}
          >
            <span className="grid size-8 place-items-center rounded-full bg-blue-50 text-blue-700">
              <UserRound size={16} />
            </span>
            <span className="hidden min-w-0 lg:block">
              <span className="block max-w-28 truncate text-xs font-bold text-slate-900">{name}</span>
              <span className="block text-[11px] text-slate-500">{roleLabels[role]}</span>
            </span>
            <ChevronDown size={14} className="text-slate-400" />
          </button>
          {profileOpen && (
            <div className="absolute right-4 top-[60px] w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg lg:right-6">
              <p className="text-xs font-medium text-slate-500">Signed in as</p>
              <p className="mt-1 truncate text-sm font-bold text-slate-900">{name}</p>
              <p className="mt-1 text-xs text-slate-500">{roleLabels[role]} role</p>
              <div className="mt-3">{roleControls()}</div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <div className="relative" ref={mobileProfileRef}>
            <button
              type="button"
              disabled={switching}
              onClick={() => setProfileOpen((open) => !open)}
              className="relative grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700"
              aria-label={`Profile: ${roleLabels[role]}`}
              aria-expanded={profileOpen}
            >
              <UserRound size={19} />
              <span className="absolute bottom-1 right-1 size-2 rounded-full border-2 border-white bg-emerald-500" />
            </button>
            {profileOpen && (
              <div className="fixed left-3 right-3 top-16 z-[60] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="text-xs font-medium text-slate-500">Signed in as</p>
                <p className="mt-1 truncate text-sm font-bold text-slate-900">{name}</p>
                <p className="mt-1 text-xs text-slate-500">{roleLabels[role]} role</p>
                <div className="mt-3">{roleControls(true)}</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((open) => !open);
              setProfileOpen(false);
            }}
            className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-slate-200 bg-white px-3 py-2 md:hidden" aria-label="Mobile">
          <div className="mx-auto grid max-w-[1680px] gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
