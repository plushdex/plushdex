import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {},
      },
    }
  );

  // Check auth + admin status
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  // Parse the multipart form data
  const formData = await request.formData();
  const file = formData.get("file") as File;
  const plushId = formData.get("plush_id") as string;
  const angle = formData.get("angle") as string;

  if (!file || !plushId || !angle) {
    return NextResponse.json(
      { error: "Missing file, plush_id, or angle" },
      { status: 400 }
    );
  }

  // Validate file
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
  }

  const ext = file.type === "image/png" ? "png" : "jpg";
  const path = `${plushId}/${angle}.${ext}`;

  // Upload to storage
  const buffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("plush-images")
    .upload(path, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  // Upsert the database record
  const { error: dbError } = await supabase.from("plush_images").upsert(
    {
      plush_id: parseInt(plushId),
      angle,
      storage_path: path,
      is_primary: angle === "front",
      uploaded_by: user.id,
    },
    { onConflict: "plush_id,angle" }
  );

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/plush-images/${path}`;

  return NextResponse.json({ success: true, url: publicUrl, path });
}
