import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { compressAndUploadImage, ImageUploadError } from "@/lib/image-upload";
import { prisma } from "@/lib/prisma";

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
    // Image de fond plus large qu'une photo de plat, mais compressée davantage
    // car elle occupe tout l'écran en continu pendant la navigation du client.
    const url = await compressAndUploadImage(file, `${restaurantId}/fond`, {
      maxWidth: 1600,
      maxHeight: 1600,
      quality: 70,
    });

    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { imageFondUrl: url, couleurFond: null },
      select: { imageFondUrl: true, couleurFond: true },
    });

    return NextResponse.json({ success: true, data: restaurant });
  } catch (error) {
    if (error instanceof ImageUploadError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      { success: false, error: "L'envoi de l'image de fond a échoué. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
