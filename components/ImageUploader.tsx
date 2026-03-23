"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase-client";
import { plushImagePath, getPlushImageUrl } from "@/lib/constants";

interface Props {
  plushId: number;
  existingImages?: { angle: string; storage_path: string }[];
  onUploadComplete?: () => void;
}

const ANGLES = [
  { key: "front", label: "Front" },
  { key: "side", label: "Side" },
  { key: "back", label: "Back" },
  { key: "tag_hang", label: "Hang Tag" },
  { key: "tag_tush", label: "Tush Tag" },
] as const;

export function ImageUploader({
  plushId,
  existingImages = [],
  onUploadComplete,
}: Props) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeAngle, setActiveAngle] = useState<string | null>(null);

  const supabase = createClient();

  const existingAngles = new Set(existingImages.map((img) => img.angle));

  const handleUpload = async (
    file: File,
    angle: string
  ) => {
    setError(null);
    setUploading(angle);

    try {
      // Validate file
      if (!file.type.startsWith("image/")) {
        throw new Error("Please select an image file");
      }
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Image must be under 5MB");
      }

      // Determine extension from file type
      const ext = file.type === "image/png" ? "png" : "jpg";
      const path = plushImagePath(plushId, angle, ext);

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("plush-images")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true, // Replace if exists
        });

      if (uploadError) throw uploadError;

      // Insert or update the plush_images record
      const { error: dbError } = await supabase
        .from("plush_images")
        .upsert(
          {
            plush_id: plushId,
            angle: angle,
            storage_path: path,
            is_primary: angle === "front",
          },
          { onConflict: "plush_id,angle" }
        );

      if (dbError) throw dbError;

      onUploadComplete?.();
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(null);
      setActiveAngle(null);
    }
  };

  const triggerFileSelect = (angle: string) => {
    setActiveAngle(angle);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeAngle) {
      handleUpload(file, activeAngle);
    }
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-5 gap-2">
        {ANGLES.map(({ key, label }) => {
          const hasImage = existingAngles.has(key);
          const isUploading = uploading === key;
          const existingPath = existingImages.find(
            (img) => img.angle === key
          )?.storage_path;

          return (
            <button
              key={key}
              onClick={() => triggerFileSelect(key)}
              disabled={isUploading}
              className={`aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all cursor-pointer
                ${
                  hasImage
                    ? "border-pdx-green bg-pdx-green-bg"
                    : "border-pdx-border hover:border-pdx-accent/40 bg-pdx-bg"
                }
                ${isUploading ? "opacity-60 cursor-wait" : ""}
              `}
            >
              {isUploading ? (
                <span className="text-xs text-pdx-text-lt font-bold animate-pulse">
                  Uploading...
                </span>
              ) : hasImage ? (
                <>
                  <span className="text-sm text-pdx-green">✓</span>
                  <span className="text-[10px] font-bold text-pdx-green">
                    {label}
                  </span>
                  <span className="text-[9px] text-pdx-text-lt">
                    Replace
                  </span>
                </>
              ) : (
                <>
                  <span className="text-lg text-pdx-text-lt">+</span>
                  <span className="text-[10px] font-bold text-pdx-text-lt">
                    {label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-2 text-xs font-semibold text-pdx-accent bg-pdx-accent-bg px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <p className="mt-2 text-[11px] text-pdx-text-lt">
        Click any slot to upload. JPG or PNG, max 5MB. Front image is
        used as the primary thumbnail.
      </p>
    </div>
  );
}
