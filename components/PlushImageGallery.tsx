"use client";

import { useState } from "react";
import Image from "next/image";

interface ImageData {
  angle: string;
  url: string;
  isPrimary: boolean;
}

const ANGLE_LABELS: Record<string, string> = {
  front: "Front",
  side: "Side",
  back: "Back",
  tag_hang: "Hang Tag",
  tag_tush: "Tush Tag",
  other: "Other",
};

export function PlushImageGallery({
  images,
  plushName,
}: {
  images: ImageData[];
  plushName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[activeIndex] : null;

  return (
    <div>
      {/* Main image */}
      <div className="bg-gradient-to-br from-pdx-border-light to-[#E5E3DE] border border-pdx-border rounded-card aspect-square flex items-center justify-center mb-2 overflow-hidden relative">
        {activeImage ? (
          <Image
            src={activeImage.url}
            alt={`${plushName} — ${ANGLE_LABELS[activeImage.angle] ?? activeImage.angle}`}
            fill
            className="object-contain p-2"
            sizes="(max-width: 640px) 100vw, 400px"
            priority
          />
        ) : (
          <div className="text-center">
            <svg
              width={48}
              height={48}
              viewBox="0 0 48 48"
              fill="none"
              className="opacity-30 mx-auto mb-1"
            >
              <rect
                x="4"
                y="10"
                width="40"
                height="28"
                rx="4"
                stroke="#8E8C86"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="22"
                r="5"
                stroke="#8E8C86"
                strokeWidth="2"
              />
              <path
                d="M4 34l12-9 8 6 12-12 8 8"
                stroke="#8E8C86"
                strokeWidth="2"
              />
            </svg>
            <div className="text-xs text-pdx-text-lt">No image yet</div>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      <div className="grid grid-cols-5 gap-1.5">
        {hasImages ? (
          images.map((img, i) => (
            <button
              key={img.angle}
              onClick={() => setActiveIndex(i)}
              className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                i === activeIndex
                  ? "border-pdx-accent"
                  : "border-pdx-border hover:border-pdx-accent/40"
              }`}
            >
              <Image
                src={img.url}
                alt={ANGLE_LABELS[img.angle] ?? img.angle}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            </button>
          ))
        ) : (
          // Placeholder slots when no images
          ["Front", "Side", "Back", "Tag"].map((label) => (
            <div
              key={label}
              className="aspect-square rounded-lg bg-gradient-to-br from-pdx-card-alt to-pdx-border-light border border-pdx-border flex items-center justify-center"
            >
              <span className="text-[10px] text-pdx-text-lt font-semibold">
                {label}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
