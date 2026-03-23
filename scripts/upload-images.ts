#!/usr/bin/env node

/**
 * PlushDex Bulk Image Upload Script
 *
 * Usage:
 *   npx tsx scripts/upload-images.ts ./images-folder
 *
 * Expected folder structure:
 *   images-folder/
 *     1/              ← plush_id
 *       front.jpg
 *       side.jpg
 *       back.jpg
 *       tag_hang.jpg
 *       tag_tush.jpg
 *     2/
 *       front.jpg
 *       ...
 *
 * Requires environment variables:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const VALID_ANGLES = ["front", "side", "back", "tag_hang", "tag_tush", "other"];

async function uploadFolder(folderPath: string) {
  const entries = fs.readdirSync(folderPath, { withFileTypes: true });
  let uploaded = 0;
  let skipped = 0;
  let errors = 0;

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const plushId = parseInt(entry.name);
    if (isNaN(plushId)) {
      console.warn(`Skipping non-numeric folder: ${entry.name}`);
      skipped++;
      continue;
    }

    const plushDir = path.join(folderPath, entry.name);
    const files = fs.readdirSync(plushDir);

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
        console.warn(`  Skipping non-image: ${file}`);
        skipped++;
        continue;
      }

      const angle = path.basename(file, ext).toLowerCase();
      if (!VALID_ANGLES.includes(angle)) {
        console.warn(`  Unknown angle "${angle}" in ${file}, using "other"`);
      }

      const finalAngle = VALID_ANGLES.includes(angle) ? angle : "other";
      const storagePath = `${plushId}/${finalAngle}${ext}`;
      const filePath = path.join(plushDir, file);
      const fileBuffer = fs.readFileSync(filePath);

      const contentType =
        ext === ".png" ? "image/png" :
        ext === ".webp" ? "image/webp" :
        "image/jpeg";

      console.log(`Uploading ${storagePath}...`);

      const { error: uploadError } = await supabase.storage
        .from("plush-images")
        .upload(storagePath, fileBuffer, {
          contentType,
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        console.error(`  ✗ Upload failed: ${uploadError.message}`);
        errors++;
        continue;
      }

      // Upsert database record
      const { error: dbError } = await supabase.from("plush_images").upsert(
        {
          plush_id: plushId,
          angle: finalAngle,
          storage_path: storagePath,
          is_primary: finalAngle === "front",
        },
        { onConflict: "plush_id,angle" }
      );

      if (dbError) {
        console.error(`  ✗ DB record failed: ${dbError.message}`);
        errors++;
        continue;
      }

      console.log(`  ✓ ${storagePath}`);
      uploaded++;
    }
  }

  console.log(`\nDone! ${uploaded} uploaded, ${skipped} skipped, ${errors} errors.`);
}

// Main
const folder = process.argv[2];
if (!folder) {
  console.error("Usage: npx tsx scripts/upload-images.ts ./images-folder");
  process.exit(1);
}

if (!fs.existsSync(folder)) {
  console.error(`Folder not found: ${folder}`);
  process.exit(1);
}

uploadFolder(folder);
