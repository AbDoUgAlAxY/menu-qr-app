import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, createToken, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Corps de requête JSON invalide" },
      { status: 400 }
    );
  }

  const validation = registerSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { success: false, error: validation.error.errors[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  }

  const { nom, email, password } = validation.data;

  try {
    const existingRestaurant = await prisma.restaurant.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingRestaurant) {
      return NextResponse.json(
        { success: false, error: "Un compte existe déjà avec cette adresse email" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const restaurant = await prisma.restaurant.create({
      data: { nom, email, passwordHash },
      select: { id: true, nom: true, email: true },
    });
    const token = await createToken({ restaurantId: restaurant.id });
    const response = NextResponse.json({
      success: true,
      data: restaurant,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, error: "Un compte existe déjà avec cette adresse email" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Impossible de créer le compte" },
      { status: 500 }
    );
  }
}
