import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const UPLOAD_BUCKET = "plats-photos";

const uploadFileSchema = z.object({
  type: z.enum(["image/jpeg", "image/png", "image/webp"], {
    message: "Le fichier doit être une image JPEG, PNG ou WebP.",
  }),
  size: z
    .number()
    .positive("Le fichier sélectionné est vide.")
    .max(MAX_FILE_SIZE_BYTES, "La photo ne doit pas dépasser 5 Mo avant compression."),
});

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

export async function POST(request: Request) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return unauthorizedResponse();
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Le formulaire d’envoi est invalide." },
      { status: 400 }
    );
  }

  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json(
      { success: false, error: "Veuillez sélectionner une image à envoyer." },
      { status: 400 }
    );
  }

  const validation = uploadFileSchema.safeParse({
    type: file.type,
    size: file.size,
  });

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error.issues[0]?.message ?? "Fichier image invalide.",
      },
      { status: 400 }
    );
  }

  let compressedImage: Buffer;

  try {
    const sourceImage = Buffer.from(await file.arrayBuffer());
    compressedImage = await sharp(sourceImage)
      .resize({
        width: 1200,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return NextResponse.json(
      { success: false, error: "La compression de la photo a échoué. Veuillez réessayer." },
      { status: 500 }
    );
  }

  const path = `${restaurantId}/${randomUUID()}.webp`;

  try {
    const { error: uploadError } = await supabaseAdmin.storage
      .from(UPLOAD_BUCKET)
      .upload(path, compressedImage, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(UPLOAD_BUCKET)
      .getPublicUrl(path);

    return NextResponse.json({
      success: true,
      data: { url: publicUrlData.publicUrl },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "L’envoi de la photo a échoué. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
