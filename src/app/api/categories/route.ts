import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import { serializePlat } from "@/lib/serializers/plat";
import { createCategorySchema } from "@/lib/validators/category";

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
    const categories = await prisma.category.findMany({
      where: { restaurantId },
      orderBy: { ordre: "asc" },
      include: {
        plats: {
          orderBy: { ordre: "asc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: categories.map((category) => ({
        ...category,
        plats: category.plats.map(serializePlat),
      })),
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de récupérer les catégories" },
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

  const validation = createCategorySchema.safeParse(body);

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
    const category = await prisma.category.create({
      data: {
        ...validation.data,
        restaurantId,
      },
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de créer la catégorie" },
      { status: 500 }
    );
  }
}
