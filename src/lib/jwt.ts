import { jwtVerify, SignJWT } from "jose";

const TOKEN_EXPIRATION = "7d";

export const AUTH_COOKIE_NAME = "auth_token";

export interface TokenPayload {
  restaurantId: string;
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET n'est pas configuré");
  }

  return new TextEncoder().encode(secret);
}

export async function createToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ restaurantId: payload.restaurantId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRATION)
    .sign(getJwtSecret());
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (typeof payload.restaurantId !== "string") {
      return null;
    }

    return { restaurantId: payload.restaurantId };
  } catch {
    return null;
  }
}
