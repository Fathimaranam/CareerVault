"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation, navigationItems } from "@/config/navigation";

// This is a Client Component because it needs the current URL and has to
// remember whether the small-screen menu is open.
export function MainNavigation() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="border-b border-line bg-surface md:sticky md:top-0 md:h-dvh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
      <div className="flex items-center justify-between px-5 py-4 md:py-6">
        <Link
          href={navigation.dashboard.href}
          onClick={() => setIsMenuOpen(false)}
          className="text-lg font-semibold tracking-tight text-brand"
        >
          CareerVault
        </Link>
        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="main-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="min-h-11 rounded-md border border-line px-4 text-sm font-medium md:hidden"
        >
          {isMenuOpen ? "Close menu" : "Menu"}
        </button>
      </div>

      <nav
        id="main-menu"
        aria-label="Main"
        className={`${isMenuOpen ? "block" : "hidden"} px-3 pb-4 md:block`}
      >
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded-md px-3 text-sm ${
                    isActive
                      ? "bg-brand-soft font-semibold text-brand"
                      : "text-ink-muted hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
