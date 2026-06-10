import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} wajib diisi`);
  }
  return value;
}

function encodeObjectPath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "File wajib diisi" }, { status: 400 });
    }

    if (!MIME_EXTENSIONS[file.type]) {
      return Response.json(
        { error: "Format gambar harus JPG, PNG, WEBP, atau GIF" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: "Ukuran gambar maksimal 5 MB" },
        { status: 400 }
      );
    }

    const extension = MIME_EXTENSIONS[file.type];
    const supabaseUrl = requiredEnv("SUPABASE_URL").replace(/\/$/, "");
    const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "vibecms-uploads";
    const filename = `${Date.now()}-${randomUUID()}.${extension}`;
    const objectPath = `uploads/${filename}`;
    const encodedPath = encodeObjectPath(objectPath);
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${encodedPath}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": file.type,
        "Cache-Control": "3600",
        "x-upsert": "false",
      },
      body: bytes,
    });

    if (!uploadResponse.ok) {
      const message = await uploadResponse.text();
      return Response.json(
        { error: message || "Gagal upload gambar ke Supabase Storage" },
        { status: 500 }
      );
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${encodedPath}`;

    return Response.json({
      url: publicUrl,
      filename,
      path: objectPath,
      bucket,
      size: file.size,
      type: file.type,
    });
  } catch {
    return Response.json({ error: "Gagal upload gambar" }, { status: 500 });
  }
}
