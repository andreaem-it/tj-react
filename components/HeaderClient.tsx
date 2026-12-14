"use client";

import Link from "next/link";
import TechJournalLogo from "./TechJournalLogo";
import { useState } from "react";
import dynamic from "next/dynamic";
import type { MegamenuPost } from "./NavBar";

interface HeaderClientProps {
  categoryLinks?: Record<string, string>;
  megamenuBySlug: Record<string, MegamenuPost[]>;
}

function DesktopNavFallback() {
  return (
    <nav className="hidden md:flex items-center gap-6 py-3 border-t border-border flex-wrap">
      <Link href="/" className="inline-flex min-h-11 items-center text-foreground hover:text-accent transition-colors text-base font-medium py-2">
        Ultime Notizie
      </Link>
      <Link href="/apple" className="inline-flex min-h-11 items-center text-foreground hover:text-accent transition-colors text-base font-medium py-2">
        Apple
      </Link>
      <Link href="/apps" className="inline-flex min-h-11 items-center text-foreground hover:text-accent transition-colors text-base font-medium py-2">
        Apps
      </Link>
      <Link href="/tech" className="inline-flex min-h-11 items-center text-foreground hover:text-accent transition-colors text-base font-medium py-2">
        Tech
      </Link>
      <Link href="/gaming" className="inline-flex min-h-11 items-center text-foreground hover:text-accent transition-colors text-base font-medium py-2">
        Gaming
      </Link>
      <Link
        href="/search"
        className="ml-auto inline-flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Cerca"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </Link>
    </nav>
  );
}

const NavBar = dynamic(() => import("./NavBar"), {
  loading: () => <DesktopNavFallback />,
});
const ThemeToggle = dynamic(() => import("./ThemeToggle"), {
  loading: () => (
    <span className="flex items-center gap-1" aria-hidden>
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface-overlay text-foreground">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
      <span className="inline-flex h-11 w-11 rounded-full border border-border bg-surface-overlay" />
    </span>
  ),
});

export default function HeaderClient({ categoryLinks, megamenuBySlug }: HeaderClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header-bg pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-[10px] sm:px-4 xl:px-12">
        <div className="flex items-center justify-between py-3 gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground transition-colors hover:text-accent md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Apri menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <Link href="/" className="flex h-11 items-center shrink-0 min-w-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="TechJournal">
            <TechJournalLogo />
          </Link>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://www.facebook.com/techjournal.it"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-accent md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Facebook"
            >
              <span className="text-lg font-semibold">f</span>
            </a>
            <a
              href="https://www.instagram.com/techjournal.it"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-accent md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Instagram"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>
            <ThemeToggle />
          </div>
        </div>
        <NavBar
          categoryLinks={categoryLinks}
          megamenuBySlug={megamenuBySlug}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      </div>
    </header>
  );
}
