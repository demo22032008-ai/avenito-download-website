"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Features", href: "#features" },
  { label: "What's New", href: "#whats-new" },
  { label: "Download", href: "#download" },
  { label: "Support", href: "#faq" },
];

interface DownloadNavbarProps {
  latestVersionName?: string | null;
}

export function DownloadNavbar({ latestVersionName }: DownloadNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#080B10]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-3 text-white transition hover:opacity-90"
          aria-label="Avenito Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#111720] shadow-lg shadow-[#21F1A8]/10">
            <Image
              src="/images/avenito-logo.png"
              alt="Avenito logo"
              width={36}
              height={36}
              className="h-9 w-9 object-cover"
              priority
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight text-white">
              Avenito
            </span>
            {latestVersionName ? (
              <span className="font-mono text-[10px] tracking-wide text-[#21F1A8]">
                v{latestVersionName}
              </span>
            ) : (
              <span className="text-[10px] text-[#A1AAB5]">Android</span>
            )}
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#A1AAB5] transition hover:bg-white/[0.05] hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#download"
            className="inline-flex items-center gap-2 rounded-full bg-[#21F1A8] px-4 py-2 text-sm font-semibold text-[#080B10] shadow-lg shadow-[#21F1A8]/20 transition hover:bg-[#3bf5b5] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            Download App
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#111720]/80 text-white transition hover:border-white/25 md:hidden"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#080B10]/95 backdrop-blur-2xl md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#A1AAB5] transition hover:bg-white/[0.05] hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#download"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#21F1A8] px-4 py-3 text-sm font-semibold text-[#080B10] transition hover:bg-[#3bf5b5]"
            >
              <Download className="h-4 w-4" />
              Download App
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
