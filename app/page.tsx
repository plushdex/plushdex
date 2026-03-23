import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import { TypePill } from "@/components/TypePill";
import { StatusPill } from "@/components/StatusPill";
import { CATEGORY_STYLES } from "@/lib/constants";

export default async function HomePage() {
  const supabase = await createClient();

  // Fetch top Pokémon by plush count
  const { data: topPokemon } = await supabase
    .from("pokemon_with_counts")
    .select("*")
    .order("plush_count", { ascending: false })
    .limit(8);

  // Fetch plush lines
  const { data: lines } = await supabase
    .from("lines_with_counts")
    .select("*")
    .order("plush_count", { ascending: false })
    .limit(6);

  // Fetch latest news
  const { data: news } = await supabase
    .from("news")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(3);

  // Fetch recently added plush
  const { data: recentPlush } = await supabase
    .from("plush_full")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(6);

  // Totals for hero stats
  const { count: plushCount } = await supabase
    .from("plush")
    .select("*", { count: "exact", head: true });

  const { count: pokemonCount } = await supabase
    .from("pokemon")
    .select("*", { count: "exact", head: true });

  const { count: lineCount } = await supabase
    .from("plush_lines")
    .select("*", { count: "exact", head: true });

  return (
    <div className="max-w-content mx-auto px-4 md:px-6">
      {/* ═══ HERO ═══ */}
      <div className="relative py-10 md:py-14 mb-8 border-b border-pdx-border overflow-hidden">
        {/* Decorative dot pattern */}
        <div
          className="absolute top-0 right-0 bottom-0 w-2/5 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#C84432 1.2px, transparent 1.2px)`,
            backgroundSize: "14px 14px",
          }}
        />
        <div className="relative">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-pdx-text mb-2 leading-tight tracking-tight">
            Pokémon Plush
            <br />
            Database
          </h1>
          <p className="text-[15px] text-pdx-text-md mb-6 leading-relaxed max-w-md">
            Cataloguing every Pokémon plush ever made. Browse by Pokémon,
            plush line, or search for specific products.
          </p>
          <div className="inline-grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-x-10">
            {[
              { n: plushCount?.toLocaleString() ?? "—", l: "Plush" },
              { n: pokemonCount?.toLocaleString() ?? "—", l: "Pokémon" },
              { n: lineCount?.toLocaleString() ?? "—", l: "Lines" },
              { n: "28 yrs", l: "History" },
            ].map((stat) => (
              <div key={stat.l}>
                <div className="font-serif text-2xl font-bold text-pdx-accent leading-none">
                  {stat.n}
                </div>
                <div className="text-[11px] font-bold text-pdx-text-lt uppercase tracking-wider mt-1">
                  {stat.l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ MOST COLLECTED POKÉMON ═══ */}
      <section className="mb-8">
        <div className="flex justify-between items-baseline mb-3 pb-2 border-b-2 border-pdx-border">
          <h2 className="font-serif text-[17px] font-bold">
            Most Collected Pokémon
          </h2>
          <Link
            href="/pokemon"
            className="text-[13px] font-bold text-pdx-blue hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="bg-pdx-card border border-pdx-border rounded-card overflow-hidden">
          {topPokemon?.map((p, i) => (
            <Link
              key={p.id}
              href={`/pokemon/${p.id}`}
              className="flex items-center gap-3 px-4 py-2 border-b border-pdx-border-light last:border-b-0 hover:bg-pdx-card-alt transition-colors"
            >
              <span
                className={`text-[13px] font-extrabold w-5 text-right ${
                  i < 3 ? "text-pdx-accent" : "text-pdx-text-lt"
                }`}
              >
                {i + 1}
              </span>
              {/* Thumbnail placeholder — replace with real image */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pdx-border-light to-pdx-border flex-shrink-0" />
              <span className="text-[13px] font-bold text-pdx-text-lt">
                #{String(p.id).padStart(4, "0")}
              </span>
              <span className="text-sm font-bold text-pdx-text flex-1">
                {p.name}
              </span>
              <div className="flex gap-1">
                {p.types?.map((t: string) => (
                  <TypePill key={t} type={t} />
                ))}
              </div>
              <span className="font-serif text-base font-bold text-pdx-accent min-w-[40px] text-right">
                {p.plush_count}
              </span>
              <span className="text-pdx-text-lt">›</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══ PLUSH LINES ═══ */}
      <section className="mb-8">
        <div className="flex justify-between items-baseline mb-3 pb-2 border-b-2 border-pdx-border">
          <h2 className="font-serif text-[17px] font-bold">Plush Lines</h2>
          <Link
            href="/lines"
            className="text-[13px] font-bold text-pdx-blue hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lines?.map((l) => (
            <Link
              key={l.id}
              href={`/lines/${l.id}`}
              className="bg-pdx-card border border-pdx-border rounded-card p-4 hover:border-pdx-accent/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-pdx-border-light to-pdx-border flex-shrink-0" />
                <div>
                  <div className="text-[15px] font-bold text-pdx-text">
                    {l.name}
                  </div>
                  <div className="text-xs text-pdx-text-lt">
                    {l.brand} · {l.year_start}–
                    {l.year_end ?? "Present"}
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-serif text-base font-bold text-pdx-accent">
                  {l.plush_count} plush
                </span>
                <StatusPill status={l.status} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══ SUBMIT CTA ═══ */}
      <div className="mb-8 p-6 rounded-card bg-pdx-accent-bg border border-pdx-accent/15 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-base font-extrabold text-pdx-text mb-1">
            Know a plush we're missing?
          </div>
          <div className="text-[13px] text-pdx-text-md">
            Help us build the most complete Pokémon plush database.
          </div>
        </div>
        <Link
          href="/submit"
          className="bg-pdx-accent text-white px-5 py-2.5 rounded-lg text-[13px] font-bold whitespace-nowrap hover:bg-pdx-accent-hover transition-colors"
        >
          Submit a Plush →
        </Link>
      </div>

      {/* ═══ LATEST NEWS ═══ */}
      <section className="mb-8">
        <div className="flex justify-between items-baseline mb-3 pb-2 border-b-2 border-pdx-border">
          <h2 className="font-serif text-[17px] font-bold">Latest News</h2>
          <Link
            href="/news"
            className="text-[13px] font-bold text-pdx-blue hover:underline"
          >
            All news →
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {news?.map((post) => {
            const cs = CATEGORY_STYLES[post.category] ?? {
              color: "#5C5A54",
              bg: "#F0EEEA",
            };
            return (
              <Link
                key={post.id}
                href={`/news/${post.id}`}
                className="bg-pdx-card border border-pdx-border rounded-card px-4 py-3.5 hover:shadow-sm transition-shadow"
                style={{ borderLeftWidth: 3, borderLeftColor: cs.color }}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold"
                    style={{ color: cs.color, background: cs.bg }}
                  >
                    {post.category}
                  </span>
                  <span className="text-xs text-pdx-text-lt font-semibold">
                    {new Date(post.published_at).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric", year: "numeric" }
                    )}
                  </span>
                </div>
                <div className="text-sm font-bold text-pdx-text">
                  {post.title}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
