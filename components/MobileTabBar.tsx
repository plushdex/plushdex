"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: "◉" },
  { href: "/pokemon", label: "Pokémon", icon: "❖" },
  { href: "/lines", label: "Lines", icon: "☰" },
  { href: "/news", label: "News", icon: "✦" },
  { href: "/my-collection", label: "Me", icon: "●" },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-pdx-bg/95 backdrop-blur-sm border-t border-pdx-border flex items-stretch mobile-tab-bar">
      {tabs.map((tab) => {
        const active =
          pathname === tab.href ||
          (tab.href !== "/" && pathname.startsWith(tab.href));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 px-1 no-underline"
          >
            <span
              className={`text-base leading-none ${
                active ? "text-pdx-accent" : "text-pdx-text-lt"
              }`}
            >
              {tab.icon}
            </span>
            <span
              className={`text-[10px] font-bold ${
                active ? "text-pdx-accent" : "text-pdx-text-lt"
              }`}
            >
              {tab.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
