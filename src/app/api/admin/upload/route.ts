import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";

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

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function POST(request: Request) {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment variables.",
      },
      { status: 503 }
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = (
      (formData.get("folder") as string) || "taxpecharcha/blogs/covers"
    ).replace(/[^a-zA-Z0-9/_-]/g, "");
    const folder = rawFolder.startsWith("taxpecharcha/")
      ? rawFolder
      : `taxpecharcha/${rawFolder}`;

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

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: isImage ? "image" : "raw",
      use_filename: true,
      unique_filename: true,
    });

    return NextResponse.json(
      {
        ok: true,
        url: result.secure_url,
        publicId: result.public_id,
        filename: file.name,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 500 }
    );
  }
}
