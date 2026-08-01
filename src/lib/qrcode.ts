import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";

const QR_CODE_OPTIONS = {
  errorCorrectionLevel: "H" as const,
  margin: 2,
  width: 1000,
};

function getMenuUrl(restaurantId: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");

  if (!appUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL doit être défini pour générer le QR code.");
  }

  return `${appUrl}/menu/${restaurantId}`;
}

export async function getOrCreateRestaurantQrCode(restaurantId: string) {
  const urlCible = getMenuUrl(restaurantId);
  const existingQrCode = await prisma.qrCode.findUnique({
    where: { restaurantId },
  });

  if (existingQrCode?.urlCible === urlCible) {
    return existingQrCode;
  }

  return prisma.qrCode.upsert({
    where: { restaurantId },
    create: { restaurantId, urlCible },
    update: { urlCible },
  });
}

export function generateQrCodePng(urlCible: string): Promise<Buffer> {
  return QRCode.toBuffer(urlCible, QR_CODE_OPTIONS);
}

export function toResponseBody(bytes: Uint8Array): ArrayBuffer {
  const responseBody = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(responseBody).set(bytes);

  return responseBody;
}
