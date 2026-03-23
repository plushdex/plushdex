import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TypePill, StatusPill, RarityLabel } from "@/components/TypePill";
import { FakeGuideSection } from "@/components/FakeGuideSection";
import { PlushImageGallery } from "@/components/PlushImageGallery";
import { CollectionButtons } from "@/components/CollectionButtons";
import { getPlushImageUrl } from "@/lib/constants";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: plush } = await supabase
    .from("plush_full")
    .select("name, pokemon_name, line_name")
    .eq("id", parseInt(id))
    .single();

  if (!plush) return { title: "Plush Not Found — PlushDex" };

  return {
    title: `${plush.name} — PlushDex`,
    description: `${plush.name} from the ${plush.line_name} line. Part of the ${plush.pokemon_name} plush catalogue on PlushDex.`,
  };
}

export default async function PlushDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch the plush entry with joined data
  const { data: plush } = await supabase
    .from("plush_full")
    .select("*")
    .eq("id", parseInt(id))
    .single();

  if (!plush) notFound();

  // Fetch all images for this plush
  const { data: images } = await supabase
    .from("plush_images")
    .select("*")
    .eq("plush_id", plush.id)
    .order("is_primary", { ascending: false });

  // Fetch more plush for the same Pokémon
  const { data: morePlush } = await supabase
    .from("plush_full")
    .select("*")
    .eq("pokemon_id", plush.pokemon_id)
    .neq("id", plush.id)
    .limit(4);

  const imageUrls = (images ?? []).map((img) => ({
    angle: img.angle,
    url: getPlushImageUrl(img.storage_path),
    isPrimary: img.is_primary,
  }));

  return (
    <div className="max-w-content mx-auto px-4 md:px-6 py-6 pb-20 md:pb-14">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 mb-4 flex-wrap text-[13px]">
        <Link href="/pokemon" className="font-semibold text-pdx-blue no-underline hover:underline">
          Pokémon
        </Link>
        <span className="text-pdx-text-lt">/</span>
        <Link
          href={`/pokemon/${plush.pokemon_id}`}
          className="font-semibold text-pdx-blue no-underline hover:underline"
        >
          {plush.pokemon_name}
        </Link>
        <span className="text-pdx-text-lt">/</span>
        <span className="font-semibold text-pdx-text-lt">{plush.name}</span>
      </div>

      {/* Two column layout */}
      <div className="flex gap-5 flex-wrap mb-5">
        {/* Left: Images */}
        <div className="flex-1 min-w-[260px]">
          <PlushImageGallery images={imageUrls} plushName={plush.name} />
        </div>

        {/* Right: Details */}
        <div className="flex-1 min-w-[320px]">
          <div className="flex justify-between items-start mb-1">
            <div className="text-xs font-bold text-pdx-accent uppercase tracking-wide">
              {plush.line_name}
            </div>
          </div>

          <h1 className="font-serif text-2xl font-bold text-pdx-text mb-2.5 leading-tight">
            {plush.name}
          </h1>

          <div className="flex gap-2 flex-wrap mb-3">
            <StatusPill status={plush.status} />
            <RarityLabel rarity={plush.rarity} />
            {plush.exclusive && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-pdx-purple-bg text-pdx-purple">
                Exclusive: {plush.exclusive}
              </span>
            )}
          </div>

          <p className="text-sm text-pdx-text-md leading-relaxed mb-3">
            {plush.description}
          </p>

          {/* Collection / Wishlist buttons */}
          <CollectionButtons plushId={plush.id} />

          {/* Price + Restock highlight */}
          <div className="grid grid-cols-2 gap-px bg-pdx-border rounded-card overflow-hidden mb-4">
            <div className="bg-pdx-card p-3.5">
              <div className="text-[11px] font-bold text-pdx-text-lt uppercase tracking-wide mb-0.5">
                Retail Price
              </div>
              <div className="font-serif text-2xl font-bold text-pdx-green">
                {plush.price ?? "—"}
              </div>
            </div>
            <div className="bg-pdx-card p-3.5">
              <div className="text-[11px] font-bold text-pdx-text-lt uppercase tracking-wide mb-0.5">
                Last Restocked
              </div>
              <div
                className={`font-serif text-2xl font-bold ${
                  plush.last_restock ? "text-pdx-text" : "text-pdx-text-lt"
                }`}
              >
                {plush.last_restock ?? "—"}
              </div>
            </div>
          </div>

          {/* Product details table */}
          <div className="bg-pdx-card border border-pdx-border rounded-card px-4">
            {[
              { label: "Product Line", value: plush.line_name },
              { label: "Manufacturer", value: plush.brand },
              { label: "Retailer", value: plush.retailer },
              { label: "Year Released", value: plush.year_released },
              { label: "Size", value: plush.size },
              { label: "Weight", value: plush.weight },
              { label: "Materials", value: plush.materials },
              { label: "SKU", value: plush.sku },
              { label: "Regions", value: plush.regions?.join(", ") },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                className={`flex justify-between items-center py-2.5 ${
                  i < arr.length - 1 ? "border-b border-pdx-border-light" : ""
                }`}
              >
                <span className="text-[13px] text-pdx-text-lt font-semibold">
                  {row.label}
                </span>
                <span className="text-[13px] text-pdx-text font-semibold text-right">
                  {row.value ?? "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tag & Authentication Info */}
      {(plush.hang_tag_info || plush.tush_tag_info) && (
        <div className="bg-pdx-card border border-pdx-border rounded-card p-5 mb-5">
          <h2 className="font-serif text-[17px] font-bold text-pdx-text mb-3 pb-2 border-b-2 border-pdx-border">
            Tag & Authentication Info
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plush.hang_tag_info && (
              <div>
                <div className="text-xs font-bold text-pdx-text-lt uppercase tracking-wide mb-1">
                  Hang Tag
                </div>
                <p className="text-[13px] text-pdx-text-md leading-relaxed">
                  {plush.hang_tag_info}
                </p>
              </div>
            )}
            {plush.tush_tag_info && (
              <div>
                <div className="text-xs font-bold text-pdx-text-lt uppercase tracking-wide mb-1">
                  Tush Tag
                </div>
                <p className="text-[13px] text-pdx-text-md leading-relaxed">
                  {plush.tush_tag_info}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* How to Spot a Fake */}
      <FakeGuideSection
        riskLevel={plush.fake_risk_level}
        tips={plush.fake_tips ?? []}
        knownCounterfeits={plush.fake_known_counterfeits}
      />

      {/* More plush for this Pokémon */}
      {morePlush && morePlush.length > 0 && (
        <div>
          <h2 className="font-serif text-[17px] font-bold text-pdx-text mb-3 pb-2 border-b-2 border-pdx-border">
            More {plush.pokemon_name} Plush
          </h2>
          <div className="bg-pdx-card border border-pdx-border rounded-card overflow-hidden">
            {morePlush.map((p, i) => (
              <Link
                key={p.id}
                href={`/plush/${p.id}`}
                className={`flex items-center gap-2.5 px-4 py-2.5 no-underline hover:bg-pdx-card-alt transition-colors ${
                  i < morePlush.length - 1
                    ? "border-b border-pdx-border-light"
                    : ""
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pdx-border-light to-pdx-border flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-pdx-text truncate">
                    {p.name}
                  </div>
                  <div className="text-[11px] text-pdx-text-lt">
                    {p.line_name} · {p.price}
                  </div>
                </div>
                <StatusPill status={p.status} />
                <RarityLabel rarity={p.rarity} />
                <span className="text-pdx-text-lt">›</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
