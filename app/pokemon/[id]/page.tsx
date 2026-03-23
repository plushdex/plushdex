import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TypePill, StatusPill, RarityLabel } from "@/components/TypePill";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("pokemon").select("name").eq("id", parseInt(id)).single();
  return { title: data ? `${data.name} Plush — PlushDex` : "Pokémon — PlushDex" };
}

export default async function PokemonDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: pokemon } = await supabase
    .from("pokemon_with_counts")
    .select("*")
    .eq("id", parseInt(id))
    .single();

  if (!pokemon) notFound();

  const { data: plushList } = await supabase
    .from("plush_full")
    .select("*")
    .eq("pokemon_id", pokemon.id)
    .order("name");

  return (
    <div className="max-w-content mx-auto px-4 md:px-6 py-6 pb-20 md:pb-14">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 mb-4 text-[13px]">
        <Link href="/pokemon" className="font-semibold text-pdx-blue no-underline hover:underline">Pokémon</Link>
        <span className="text-pdx-text-lt">/</span>
        <span className="font-semibold text-pdx-text-lt">{pokemon.name}</span>
      </div>

      {/* Header card */}
      <div className="bg-pdx-card border border-pdx-border rounded-card p-5 mb-4 flex items-center gap-5">
        <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-pdx-border-light to-pdx-border flex-shrink-0" />
        <div className="flex-1">
          <div className="text-xs font-bold text-pdx-text-lt mb-0.5">
            #{String(pokemon.id).padStart(4, "0")} · Generation {pokemon.generation}
          </div>
          <h1 className="font-serif text-3xl font-bold text-pdx-text mb-1.5">{pokemon.name}</h1>
          <div className="flex gap-1">{pokemon.types?.map((t: string) => <TypePill key={t} type={t} />)}</div>
        </div>
        <div className="text-right">
          <div className="font-serif text-4xl font-bold text-pdx-accent leading-none">{pokemon.plush_count}</div>
          <div className="text-xs font-bold text-pdx-text-lt">known plush</div>
        </div>
      </div>

      {/* Plush catalogue */}
      <h2 className="font-serif text-[17px] font-bold text-pdx-text mb-3 pb-2 border-b-2 border-pdx-border">
        Plush Catalogue
      </h2>

      {!plushList || plushList.length === 0 ? (
        <div className="bg-pdx-card border border-pdx-border rounded-card p-8 text-center">
          <p className="text-sm text-pdx-text-lt">No plush catalogued for {pokemon.name} yet.</p>
        </div>
      ) : (
        <div className="bg-pdx-card border border-pdx-border rounded-card overflow-hidden">
          {/* Header row — desktop only */}
          <div className="hidden md:grid grid-cols-[40px_1fr_120px_70px_70px_80px_90px_28px] px-4 py-2 border-b border-pdx-border text-[11px] font-bold text-pdx-text-lt uppercase tracking-wide">
            <span /><span>Name</span><span>Retailer</span><span>Size</span><span>Price</span><span>Status</span><span>Rarity</span><span />
          </div>
          {plushList.map((p, i) => (
            <Link
              key={p.id}
              href={`/plush/${p.id}`}
              className={`grid grid-cols-[40px_1fr_auto_28px] md:grid-cols-[40px_1fr_120px_70px_70px_80px_90px_28px] items-center gap-2 px-4 py-2.5 no-underline hover:bg-pdx-card-alt transition-colors ${
                i < plushList.length - 1 ? "border-b border-pdx-border-light" : ""
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pdx-border-light to-pdx-border flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-pdx-text truncate">{p.name}</div>
                <div className="text-[11px] text-pdx-text-lt">{p.line_name}</div>
              </div>
              <div className="hidden md:block text-xs text-pdx-text-md truncate">{p.retailer?.split(",")[0]}</div>
              <div className="hidden md:block text-[13px] font-bold text-pdx-text">{p.size}</div>
              <div className="hidden md:block text-[13px] font-bold text-pdx-green">{p.price}</div>
              <div className="hidden md:block"><StatusPill status={p.status} /></div>
              <div className="hidden md:block"><RarityLabel rarity={p.rarity} /></div>
              {/* Mobile: show status inline */}
              <div className="md:hidden"><StatusPill status={p.status} /></div>
              <span className="text-pdx-text-lt text-center">›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
