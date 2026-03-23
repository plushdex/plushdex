// Nav.tsx — Full implementation should be migrated from plushdex-v12.jsx
// This is a starter that shows the structure with Next.js Link components

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-client";
import type { Profile } from "@/lib/types";

export function Nav() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .single()
          .then(({ data: p }) => setProfile(p));
      }
    });
  }, []);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/pokemon", label: "Pokémon" },
    { href: "/lines", label: "Plush Lines" },
    { href: "/news", label: "News" },
  ];

  return (
    <nav className="sticky top-0 z-50 h-[54px] flex items-center justify-between px-4 md:px-6 bg-pdx-bg/90 backdrop-blur-sm border-b border-pdx-border">
      <div className="flex items-center gap-5">
        <Link
          href="/"
          className="flex items-center gap-2 no-underline"
        >
          <span className="text-lg">◉</span>
          <span className="hidden md:inline font-serif text-base font-bold text-pdx-text tracking-tight">
            PlushDex
          </span>
        </Link>
        <div className="hidden md:flex gap-0.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-md text-[13px] font-bold no-underline transition-colors ${
                pathname === item.href
                  ? "bg-pdx-accent-bg text-pdx-accent"
                  : "text-pdx-text-md hover:text-pdx-text"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <Link
          href="/submit"
          className="hidden md:inline-block px-3.5 py-1.5 rounded-lg border border-pdx-accent/40 text-pdx-accent text-xs font-bold no-underline hover:bg-pdx-accent-bg transition-colors"
        >
          + Submit
        </Link>
        {/* TODO: Search bar, user menu — migrate from v12 */}
        {!user ? (
          <Link
            href="/auth/signin"
            className="px-3.5 py-1.5 rounded-lg border border-pdx-border bg-pdx-card text-pdx-text text-xs font-bold no-underline"
          >
            Sign In
          </Link>
        ) : (
          <div className="w-7 h-7 rounded-full bg-pdx-accent-bg flex items-center justify-center text-xs font-extrabold text-pdx-accent">
            {profile?.is_admin ? "A" : "C"}
          </div>
        )}
      </div>
    </nav>
  );
}
