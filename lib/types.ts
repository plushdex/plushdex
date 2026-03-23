// ============================================================
// PlushDex TypeScript Types
// ============================================================

export interface Pokemon {
  id: number;
  name: string;
  types: string[];
  generation: number;
  plush_count?: number;
}

export interface PlushLine {
  id: string;
  name: string;
  brand: string;
  year_start: number | null;
  year_end: number | null;
  status: "Active" | "Discontinued";
  price_range: string | null;
  size_range: string | null;
  description: string | null;
  plush_count?: number;
}

export interface Plush {
  id: number;
  name: string;
  pokemon_id: number;
  line_id: string | null;
  brand: string | null;
  retailer: string | null;
  year_released: number | null;
  price: string | null;
  currency: string;
  size: string | null;
  weight: string | null;
  materials: string | null;
  sku: string | null;
  regions: string[];
  status: "In Stock" | "Retired";
  rarity: "Common" | "Uncommon" | "Rare" | "Grail";
  exclusive: string | null;
  last_restock: string | null;
  description: string | null;
  hang_tag_info: string | null;
  tush_tag_info: string | null;
  fake_risk_level: "Low" | "Medium" | "High" | null;
  fake_tips: string[];
  fake_known_counterfeits: string | null;
  created_at: string;
  updated_at: string;

  // Joined fields (from plush_full view)
  pokemon_name?: string;
  pokemon_types?: string[];
  pokemon_gen?: number;
  line_name?: string;
  line_brand?: string;
  primary_image?: string | null;
}

export interface PlushImage {
  id: number;
  plush_id: number;
  angle: "front" | "side" | "back" | "tag_hang" | "tag_tush" | "other";
  storage_path: string;
  is_primary: boolean;
  width: number | null;
  height: number | null;
  created_at: string;
}

export interface NewsArticle {
  id: number;
  title: string;
  summary: string | null;
  body: string[];
  category: "New Release" | "Restock" | "Event" | "Database Update";
  author: string;
  pokemon_mentioned: string[];
  lines_mentioned: string[];
  published_at: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  is_admin: boolean;
}

export interface Submission {
  id: number;
  pokemon_name: string;
  pokemon_dex: number | null;
  plush_name: string;
  line_name: string | null;
  brand: string | null;
  retailer: string | null;
  year_released: number | null;
  price: string | null;
  currency: string;
  size: string | null;
  weight: string | null;
  materials: string | null;
  sku: string | null;
  regions: string[];
  status_suggestion: "In Stock" | "Retired" | null;
  rarity_suggestion: "Common" | "Uncommon" | "Rare" | "Grail" | null;
  exclusive: string | null;
  description: string | null;
  hang_tag_info: string | null;
  tush_tag_info: string | null;
  submitter_name: string | null;
  notes: string | null;
  review_status: "pending" | "approved" | "rejected";
  submitted_by: string | null;
  created_at: string;
}

export interface EditSuggestion {
  id: number;
  plush_id: number;
  fields: string[];
  correction: string;
  reason: string | null;
  contact: string | null;
  review_status: "pending" | "approved" | "rejected";
  created_at: string;
}

// Helper: get the full public URL for a plush image
export function getImageUrl(
  supabaseUrl: string,
  storagePath: string
): string {
  return `${supabaseUrl}/storage/v1/object/public/plush-images/${storagePath}`;
}

// Helper: get the pending image URL (requires auth)
export function getPendingImageUrl(
  supabaseUrl: string,
  storagePath: string
): string {
  return `${supabaseUrl}/storage/v1/object/pending-images/${storagePath}`;
}
