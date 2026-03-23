import { TYPE_COLORS, RARITY_STYLES } from "@/lib/constants";

export function TypePill({ type }: { type: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 rounded text-[11px] font-bold tracking-wide text-white"
      style={{ background: TYPE_COLORS[type] ?? "#999" }}
    >
      {type}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const active = status === "In Stock" || status === "Active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold ${
        active
          ? "text-pdx-green bg-pdx-green-bg"
          : "text-pdx-gold bg-pdx-gold-bg"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          active ? "bg-pdx-green" : "bg-pdx-gold"
        }`}
      />
      {status}
    </span>
  );
}

export function RarityLabel({ rarity }: { rarity: string }) {
  const style = RARITY_STYLES[rarity] ?? RARITY_STYLES.Common;
  return (
    <span
      className="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wide uppercase"
      style={{ color: style.color, background: style.bg }}
    >
      {rarity}
    </span>
  );
}
