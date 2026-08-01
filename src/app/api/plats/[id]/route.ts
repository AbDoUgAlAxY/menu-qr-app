import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import { serializePlat } from "@/lib/serializers/plat";
import { updatePlatSchema } from "@/lib/validators/plat";

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

function notFoundResponse() {
  return NextResponse.json(
    { success: false, error: "Plat introuvable" },
    { status: 404 }
  );
}

function isNotFoundError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025"
  );
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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

  const validation = updatePlatSchema.safeParse(body);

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
    const plat = await prisma.plat.findFirst({
      where: {
        id: params.id,
        category: {
          restaurantId,
        },
      },
      select: { id: true },
    });

    if (!plat) {
      return notFoundResponse();
    }

    if (validation.data.categoryId) {
      const targetCategory = await prisma.category.findFirst({
        where: { id: validation.data.categoryId, restaurantId },
        select: { id: true },
      });

      if (!targetCategory) {
        return NextResponse.json(
          { success: false, error: "Catégorie introuvable" },
          { status: 404 }
        );
      }
    }

    const updatedPlat = await prisma.plat.update({
      where: { id: plat.id },
      data: validation.data,
    });

    return NextResponse.json({ success: true, data: serializePlat(updatedPlat) });
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return notFoundResponse();
    }

    return NextResponse.json(
      { success: false, error: "Impossible de modifier le plat" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return unauthorizedResponse();
  }

  try {
    const plat = await prisma.plat.findFirst({
      where: {
        id: params.id,
        category: {
          restaurantId,
        },
      },
      select: { id: true },
    });

    if (!plat) {
      return notFoundResponse();
    }

    await prisma.plat.delete({ where: { id: plat.id } });

    return NextResponse.json({ success: true, data: { id: plat.id } });
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return notFoundResponse();
    }

    return NextResponse.json(
      { success: false, error: "Impossible de supprimer le plat" },
      { status: 500 }
    );
  }
}
