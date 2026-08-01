import { AUTH_COOKIE_NAME, verifyToken } from "@/lib/auth";

function getCookieValue(cookieHeader: string, name: string): string | null {
  const cookie = cookieHeader
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${name}=`));

  if (!cookie) {
    return null;
  }

  return cookie.slice(name.length + 1);
}

export async function getRestaurantIdFromRequest(
  request: Request
): Promise<string | null> {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const token = getCookieValue(cookieHeader, AUTH_COOKIE_NAME);

  if (!token) {
    return null;
  }

  const payload = await verifyToken(token);

  return payload?.restaurantId ?? null;
}
