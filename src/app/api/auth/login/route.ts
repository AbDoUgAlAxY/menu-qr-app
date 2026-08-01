import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  createToken,
  verifyPassword,
} from "@/lib/auth";
import {
  clearFailedLogins,
  getClientIp,
  isLoginRateLimited,
  recordFailedLogin,
} from "@/lib/login-rate-limit";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth";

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

  const validation = loginSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { success: false, error: validation.error.errors[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  }

  const { email, password } = validation.data;
  const clientIp = getClientIp(request.headers);

  if (isLoginRateLimited(clientIp)) {
    return NextResponse.json(
      {
        success: false,
        error: "Trop de tentatives de connexion. Réessayez dans 15 minutes",
      },
      { status: 429 }
    );
  }

  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { email },
      select: { id: true, nom: true, email: true, passwordHash: true },
    });

    if (!restaurant || !(await verifyPassword(password, restaurant.passwordHash))) {
      recordFailedLogin(clientIp);

      return NextResponse.json(
        { success: false, error: "Email ou mot de passe incorrect" },
        { status: 401 }
      );
    }

    clearFailedLogins(clientIp);

    const token = await createToken({ restaurantId: restaurant.id });
    const response = NextResponse.json({
      success: true,
      data: {
        id: restaurant.id,
        nom: restaurant.nom,
        email: restaurant.email,
      },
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
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de se connecter" },
      { status: 500 }
    );
  }
}
