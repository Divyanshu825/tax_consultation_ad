import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminStorage } from "@/lib/firebase/admin";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_DOC_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/csv",
]);

export async function POST(request: Request) {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  const storage = getAdminStorage();
  if (!storage) {
    return NextResponse.json(
      {
        error:
          "Firebase Storage is not configured. Set FIREBASE_STORAGE_BUCKET or NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET in .env.local, or paste an external HTTPS URL.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = ((formData.get("folder") as string) || "public/uploads").replace(
      /[^a-zA-Z0-9/_-]/g,
      ""
    );

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isDoc = ALLOWED_DOC_TYPES.has(file.type);

    if (!isImage && !isDoc) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Allowed: JPG, PNG, WEBP, AVIF, PDF, XLSX, DOCX, CSV.",
        },
        { status: 400 }
      );
    }

    const maxBytes = isImage ? 5 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds limit (${isImage ? "5MB" : "15MB"}).` },
        { status: 400 }
      );
    }

    const bucket = storage.bucket();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectPath = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const gcsFile = bucket.file(objectPath);
    await gcsFile.save(buffer, {
      metadata: {
        contentType: file.type,
      },
    });
    await gcsFile.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${objectPath}`;
    return NextResponse.json({ ok: true, url: publicUrl, filename: file.name }, { status: 201 });
  } catch (error) {
    console.error("Storage upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 500 }
    );
  }
}
