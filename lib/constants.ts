// ============================================================
// PlushDex Constants
// ============================================================

// Pokémon type colors
export const TYPE_COLORS: Record<string, string> = {
  Normal: "#9DA0AA",
  Fire: "#E8735A",
  Water: "#5A9AE8",
  Electric: "#D4A840",
  Grass: "#62B570",
  Ice: "#70C8D0",
  Fighting: "#C06858",
  Poison: "#A06AA0",
  Ground: "#C8A858",
  Flying: "#8898E8",
  Psychic: "#E06888",
  Bug: "#98B038",
  Rock: "#A89840",
  Ghost: "#7868A8",
  Dragon: "#6858E8",
  Dark: "#585060",
  Steel: "#9898C0",
  Fairy: "#D888A8",
};

// News category styling
export const CATEGORY_STYLES: Record<
  string,
  { color: string; bg: string }
> = {
  "New Release": { color: "#4A70A0", bg: "#EEF4FA" },
  Restock: { color: "#2D8A55", bg: "#EEF8F2" },
  Event: { color: "#7B5EA7", bg: "#F3EFF8" },
  "Database Update": { color: "#B8860B", bg: "#FBF6EB" },
};

// Fake risk level colors
export const RISK_COLORS: Record<
  string,
  { color: string; bg: string }
> = {
  High: { color: "#C84432", bg: "#FDF2EF" },
  Medium: { color: "#B8860B", bg: "#FBF6EB" },
  Low: { color: "#2D8A55", bg: "#EEF8F2" },
};

// Rarity colors (mapped to Tailwind classes in components)
export const RARITY_STYLES: Record<
  string,
  { color: string; bg: string }
> = {
  Common: { color: "#2D8A55", bg: "#EEF8F2" },
  Uncommon: { color: "#4A7FBA", bg: "#EDF4FB" },
  Rare: { color: "#B8860B", bg: "#FBF6EB" },
  Grail: { color: "#C84432", bg: "#FDF2EF" },
};

// Region labels
export const REGIONS: Record<string, string> = {
  NA: "North America",
  EU: "Europe",
  JP: "Japan",
  AU: "Australia",
  KR: "South Korea",
};

// Supabase storage helpers
export function getPlushImageUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/plush-images/${path}`;
}

// Standard image path for a plush
export function plushImagePath(
  plushId: number,
  angle: string = "front",
  ext: string = "jpg"
): string {
  return `${plushId}/${angle}.${ext}`;
}
