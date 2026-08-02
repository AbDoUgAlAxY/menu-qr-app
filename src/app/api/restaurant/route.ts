import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import { updateRestaurantSchema } from "@/lib/validators/restaurant";

const RESTAURANT_SELECT = {
  id: true,
  nom: true,
  email: true,
  devise: true,
  logoUrl: true,
  couleurFond: true,
  imageFondUrl: true,
} as const;

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

export async function GET(request: Request) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return unauthorizedResponse();
  }

  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: RESTAURANT_SELECT,
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurant introuvable" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: restaurant });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de récupérer le restaurant" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return unauthorizedResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Corps de requête JSON invalide" },
      { status: 400 }
    );
  }

  const validation = updateRestaurantSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error.issues[0]?.message ?? "Données invalides",
      },
      { status: 400 }
    );
  }

  const { devise, couleurFond, imageFondUrl } = validation.data;

  try {
    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        ...(devise !== undefined ? { devise } : {}),
        // Choisir une couleur de fond retire l'image de fond (mutuellement exclusifs)
        ...(couleurFond !== undefined ? { couleurFond, imageFondUrl: null } : {}),
        ...(imageFondUrl !== undefined ? { imageFondUrl } : {}),
      },
      select: RESTAURANT_SELECT,
    });

    return NextResponse.json({ success: true, data: restaurant });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de mettre à jour le restaurant" },
      { status: 500 }
    );
  }
}
