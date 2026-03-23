"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-client";

export function CollectionButtons({ plushId }: { plushId: number }) {
  const [user, setUser] = useState<any>(null);
  const [inCollection, setInCollection] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const [{ data: col }, { data: wish }] = await Promise.all([
          supabase
            .from("collections")
            .select("plush_id")
            .eq("user_id", user.id)
            .eq("plush_id", plushId)
            .maybeSingle(),
          supabase
            .from("wishlists")
            .select("plush_id")
            .eq("user_id", user.id)
            .eq("plush_id", plushId)
            .maybeSingle(),
        ]);
        setInCollection(!!col);
        setInWishlist(!!wish);
      }
      setLoading(false);
    };
    check();
  }, [plushId]);

  const toggleCollection = async () => {
    if (!user) {
      window.location.href = "/auth/signin";
      return;
    }
    if (inCollection) {
      await supabase
        .from("collections")
        .delete()
        .eq("user_id", user.id)
        .eq("plush_id", plushId);
      setInCollection(false);
    } else {
      await supabase
        .from("collections")
        .insert({ user_id: user.id, plush_id: plushId });
      setInCollection(true);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      window.location.href = "/auth/signin";
      return;
    }
    if (inWishlist) {
      await supabase
        .from("wishlists")
        .delete()
        .eq("user_id", user.id)
        .eq("plush_id", plushId);
      setInWishlist(false);
    } else {
      await supabase
        .from("wishlists")
        .insert({ user_id: user.id, plush_id: plushId });
      setInWishlist(true);
    }
  };

  if (loading) {
    return (
      <div className="flex gap-2 mb-4">
        <div className="flex-1 h-10 rounded-lg bg-pdx-border-light animate-pulse" />
        <div className="flex-1 h-10 rounded-lg bg-pdx-border-light animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex gap-2 mb-4 flex-col sm:flex-row">
      <button
        onClick={toggleCollection}
        className={`flex-1 py-2.5 px-3.5 rounded-lg border text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
          inCollection
            ? "border-pdx-green bg-pdx-green-bg text-pdx-green"
            : "border-pdx-border bg-pdx-card text-pdx-text-md hover:border-pdx-green/40"
        }`}
      >
        <span className="text-[15px]">{inCollection ? "✓" : "+"}</span>
        {inCollection ? "In Collection" : "Add to Collection"}
      </button>
      <button
        onClick={toggleWishlist}
        className={`flex-1 py-2.5 px-3.5 rounded-lg border text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
          inWishlist
            ? "border-[#C06080] bg-[#FFF0F4] text-[#C06080]"
            : "border-pdx-border bg-pdx-card text-pdx-text-md hover:border-[#C06080]/40"
        }`}
      >
        <span className="text-[15px]">{inWishlist ? "♥" : "♡"}</span>
        {inWishlist ? "Wishlisted" : "Add to Wishlist"}
      </button>
    </div>
  );
}
