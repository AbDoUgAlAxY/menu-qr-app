import { randomUUID } from "crypto";
import sharp from "sharp";
import { supabaseAdmin } from "@/lib/supabase";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const UPLOAD_BUCKET = "plats-photos";
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class ImageUploadError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface CompressOptions {
  maxWidth: number;
  maxHeight: number;
  quality: number;
}

/**
 * Valide, compresse (WebP) et envoie une image vers Supabase Storage.
 * Réutilisée pour les photos de plats et l'image de fond du menu.
 */
export async function compressAndUploadImage(
  file: File,
  pathPrefix: string,
  options: CompressOptions
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new ImageUploadError("Le fichier doit être une image JPEG, PNG ou WebP.", 400);
  }

  if (file.size <= 0) {
    throw new ImageUploadError("Le fichier sélectionné est vide.", 400);
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ImageUploadError("La photo ne doit pas dépasser 5 Mo avant compression.", 400);
  }

  let compressedImage: Buffer;

  try {
    const sourceImage = Buffer.from(await file.arrayBuffer());
    compressedImage = await sharp(sourceImage)
      .resize({
        width: options.maxWidth,
        height: options.maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: options.quality })
      .toBuffer();
  } catch {
    throw new ImageUploadError("La compression de la photo a échoué. Veuillez réessayer.", 500);
  }

  const path = `${pathPrefix}/${randomUUID()}.webp`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from(UPLOAD_BUCKET)
    .upload(path, compressedImage, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new ImageUploadError("L'envoi de la photo a échoué. Veuillez réessayer.", 500);
  }

  const { data: publicUrlData } = supabaseAdmin.storage.from(UPLOAD_BUCKET).getPublicUrl(path);

  return publicUrlData.publicUrl;
}
