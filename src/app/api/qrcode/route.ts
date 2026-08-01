import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import {
  generateQrCodePng,
  getOrCreateRestaurantQrCode,
  toResponseBody,
} from "@/lib/qrcode";

export const runtime = "nodejs";

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

async function getQrCodeForRequest(request: Request) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return null;
  }

  return getOrCreateRestaurantQrCode(restaurantId);
}

export async function HEAD(request: Request) {
  try {
    const qrCode = await getQrCodeForRequest(request);

    if (!qrCode) {
      return unauthorizedResponse();
    }

    return new Response(null, {
      headers: {
        "Content-Disposition": 'inline; filename="qrcode-menu.png"',
        "X-QRCode-Target-Url": qrCode.urlCible,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de préparer le QR code" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const qrCode = await getQrCodeForRequest(request);

    if (!qrCode) {
      return unauthorizedResponse();
    }

    const png = await generateQrCodePng(qrCode.urlCible);

    return new Response(toResponseBody(png), {
      headers: {
        "Content-Disposition": 'inline; filename="qrcode-menu.png"',
        "Content-Type": "image/png",
        "X-QRCode-Target-Url": qrCode.urlCible,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de générer le QR code" },
      { status: 500 }
    );
  }
}
