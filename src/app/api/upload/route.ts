import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { compressAndUploadImage, ImageUploadError } from "@/lib/image-upload";

export const runtime = "nodejs";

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
      { success: false, error: "Le formulaire d'envoi est invalide." },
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

  try {
    const url = await compressAndUploadImage(file, `${restaurantId}/plats`, {
      maxWidth: 1200,
      maxHeight: 1200,
      quality: 80,
    });

    return NextResponse.json({ success: true, data: { url } });
  } catch (error) {
    if (error instanceof ImageUploadError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      { success: false, error: "L'envoi de la photo a échoué. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
