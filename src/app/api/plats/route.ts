import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import { serializePlat } from "@/lib/serializers/plat";
import { createPlatSchema } from "@/lib/validators/plat";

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
    const plats = await prisma.plat.findMany({
      where: {
        category: {
          restaurantId,
        },
      },
      orderBy: { ordre: "asc" },
    });

    return NextResponse.json({ success: true, data: plats.map(serializePlat) });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de récupérer les plats" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

  const validation = createPlatSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error.errors[0]?.message ?? "Données invalides",
      },
      { status: 400 }
    );
  }

  try {
    const category = await prisma.category.findFirst({
      where: { id: validation.data.categoryId, restaurantId },
      select: { id: true },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Catégorie introuvable" },
        { status: 404 }
      );
    }

    const plat = await prisma.plat.create({ data: validation.data });

    return NextResponse.json(
      { success: true, data: serializePlat(plat) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de créer le plat" },
      { status: 500 }
    );
  }
}
