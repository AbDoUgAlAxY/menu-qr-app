import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import { updateCategorySchema } from "@/lib/validators/category";

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

function notFoundResponse() {
  return NextResponse.json(
    { success: false, error: "Catégorie introuvable" },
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

  const validation = updateCategorySchema.safeParse(body);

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
      where: { id: params.id, restaurantId },
      select: { id: true },
    });

    if (!category) {
      return notFoundResponse();
    }

    const updatedCategory = await prisma.category.update({
      where: { id: category.id },
      data: validation.data,
    });

    return NextResponse.json({ success: true, data: updatedCategory });
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return notFoundResponse();
    }

    return NextResponse.json(
      { success: false, error: "Impossible de modifier la catégorie" },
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
    const category = await prisma.category.findFirst({
      where: { id: params.id, restaurantId },
      select: { id: true },
    });

    if (!category) {
      return notFoundResponse();
    }

    await prisma.category.delete({ where: { id: category.id } });

    return NextResponse.json({ success: true, data: { id: category.id } });
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return notFoundResponse();
    }

    return NextResponse.json(
      { success: false, error: "Impossible de supprimer la catégorie" },
      { status: 500 }
    );
  }
}
