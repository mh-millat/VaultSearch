"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Search Console" },
  { href: "/documents", label: "Documents" },
  { href: "/upload", label: "Upload" },
  { href: "/admin/audit", label: "Audit Logs" },
];

export function Footer() {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="min-w-0">
          <Link href="/" className="flex items-center gap-2 text-slate-950" aria-label="VaultSearch home">
            {logoFailed ? (
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-600 text-white">
                <ShieldCheck size={19} />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/logo.png"
                alt=""
                className="h-9 w-auto max-w-32 object-contain"
                onError={() => setLogoFailed(true)}
              />
            )}
            <span className="text-base font-bold">VaultSearch</span>
          </Link>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Permission-Aware Enterprise Knowledge &amp; Document Search
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-blue-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="text-sm text-slate-500 lg:text-right">
          <p>
            Built by{" "}
            <a
              href="https://millatsarker.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 hover:text-blue-800 hover:underline"
            >
              Md. Millat Sarker Himel
            </a>
          </p>
          <p className="mt-1">© 2026 VaultSearch</p>
        </div>
      </div>
    </footer>
  );
}
