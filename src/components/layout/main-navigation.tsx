"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { navigation, navigationItems } from "@/config/navigation";

// This is a Client Component because it needs the current address and has to
// remember whether the small-screen menu is open.
export function MainNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="border-b border-line md:sticky md:top-0 md:h-dvh md:w-60 md:flex md:shrink-0 md:flex-col md:overflow-y-auto md:border-r md:border-b-0">
      <div className="flex min-h-16 items-center justify-between px-5 md:shrink-0 md:px-7 md:pt-12 md:pb-6">
        <Link
          href={navigation.dashboard.href}
          onClick={closeMenu}
          className="font-serif text-2xl font-medium tracking-tight"
        >
          CareerVault
        </Link>
        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="main-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="-mr-3 min-h-11 px-3 font-medium text-brand hover:text-brand-strong md:hidden"
        >
          {isMenuOpen ? "Close menu" : "Menu"}
        </button>
      </div>

      <nav
        id="main-menu"
        aria-label="Main"
        className={`${isMenuOpen ? "block" : "hidden"} px-5 pb-5 md:flex md:flex-1 md:flex-col md:px-7`}
      >
        {/* The address of some pages is only known when they are opened. Until
            then, the menu shows without the line under the current section. */}
        <Suspense fallback={<Sections onSelect={closeMenu} />}>
          <SectionsWithCurrent onSelect={closeMenu} />
        </Suspense>
        {/* At the bottom of the sidebar, away from the sections. */}
        <div className="mt-3 border-t border-line pt-3 md:mt-auto">
          <LogoutButton />
        </div>
      </nav>
    </header>
  );
}

type SectionsProps = {
  /** The address of the open page, if it is known. */
  pathname?: string;
  onSelect: () => void;
};

function SectionsWithCurrent(props: SectionsProps) {
  return <Sections {...props} pathname={usePathname()} />;
}

function Sections({ pathname, onSelect }: SectionsProps) {
  return (
    <ul>
      {navigationItems.map((item) => {
        const isActive =
          pathname === item.href || pathname?.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={onSelect}
              className={`group flex min-h-11 items-center md:text-[0.9375rem] ${
                isActive ? "font-medium" : "text-ink-muted hover:text-ink"
              }`}
            >
              {/* The line sits under the words, not under the whole row. */}
              <span
                className={`relative border-b-2 border-transparent py-0.5 transition-colors ${
                  isActive ? "" : "group-hover:border-line"
                }`}
              >
                {item.label}
                {isActive && <HandDrawnUnderline />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Stretches to the width of the words above it. The line keeps its thickness.
function HandDrawnUnderline() {
  return (
    <svg
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute top-full -left-0.5 h-2 w-[calc(100%+0.375rem)] max-w-none -translate-y-1 text-brand"
    >
      <path
        d="M1 5C14 1.5 27 6.5 43 4.2S71 2 82 4.6 94 5 99 2.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
