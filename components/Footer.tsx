import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-pdx-border max-w-content mx-auto px-4 md:px-6 py-6 mb-16 md:mb-0">
      <div className="flex justify-between items-start flex-wrap gap-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-sm">◉</span>
            <span className="font-serif text-sm font-bold text-pdx-text">
              PlushDex
            </span>
          </div>
          <p className="text-[13px] text-pdx-text-lt max-w-[300px] leading-relaxed">
            A community-built database cataloguing every Pokémon plush
            ever made. Not affiliated with The Pokémon Company or
            Nintendo.
          </p>
        </div>
        <div className="flex gap-6">
          <div>
            <div className="text-[11px] font-bold text-pdx-text-lt uppercase tracking-wider mb-2">
              Browse
            </div>
            {[
              { label: "Pokémon", href: "/pokemon" },
              { label: "Plush Lines", href: "/lines" },
              { label: "News", href: "/news" },
            ].map((item) => (
              <div key={item.href} className="mb-1">
                <Link
                  href={item.href}
                  className="text-[13px] font-semibold text-pdx-text-md no-underline hover:text-pdx-text"
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </div>
          <div>
            <div className="text-[11px] font-bold text-pdx-text-lt uppercase tracking-wider mb-2">
              Contribute
            </div>
            <div className="mb-1">
              <Link
                href="/submit"
                className="text-[13px] font-semibold text-pdx-text-md no-underline hover:text-pdx-text"
              >
                Submit a Plush
              </Link>
            </div>
            <p className="text-[13px] text-pdx-text-md max-w-[200px] leading-relaxed">
              Built by collectors, for collectors.
            </p>
          </div>
        </div>
      </div>
      <div className="text-[11px] text-pdx-text-lt mt-5 pt-3 border-t border-pdx-border-light">
        Pokémon and all related properties are trademarks of The Pokémon
        Company, Nintendo, Game Freak, and Creatures Inc.
      </div>
    </footer>
  );
}
