import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { NextResponse } from "next/server";
import { getRestaurantIdFromRequest } from "@/lib/auth-context";
import { prisma } from "@/lib/prisma";
import {
  generateQrCodePng,
  getOrCreateRestaurantQrCode,
  toResponseBody,
} from "@/lib/qrcode";

export const runtime = "nodejs";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const QR_SIZE = 260;
const MAX_TEXT_WIDTH = 460;

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Non autorisé" },
    { status: 401 }
  );
}

function getFittingFontSize(
  font: PDFFont,
  text: string,
  preferredSize: number,
  minimumSize: number
): number {
  for (let size = preferredSize; size >= minimumSize; size -= 1) {
    if (font.widthOfTextAtSize(text, size) <= MAX_TEXT_WIDTH) {
      return size;
    }
  }

  return minimumSize;
}

function drawCenteredText(
  page: PDFPage,
  font: PDFFont,
  text: string,
  y: number,
  preferredSize: number,
  minimumSize: number,
  color: ReturnType<typeof rgb>
) {
  const size = getFittingFontSize(font, text, preferredSize, minimumSize);
  const textWidth = font.widthOfTextAtSize(text, size);

  page.drawText(text, {
    color,
    font,
    size,
    x: (page.getWidth() - textWidth) / 2,
    y,
  });
}

export async function GET(request: Request) {
  const restaurantId = await getRestaurantIdFromRequest(request);

  if (!restaurantId) {
    return unauthorizedResponse();
  }

  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { nom: true },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurant introuvable" },
        { status: 404 }
      );
    }

    const qrCode = await getOrCreateRestaurantQrCode(restaurantId);
    const png = await generateQrCodePng(qrCode.urlCible);
    const pdfDocument = await PDFDocument.create();
    const page = pdfDocument.addPage([A4_WIDTH, A4_HEIGHT]);
    const font = await pdfDocument.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDocument.embedFont(StandardFonts.HelveticaBold);
    const qrImage = await pdfDocument.embedPng(png);
    const qrX = (page.getWidth() - QR_SIZE) / 2;
    const qrY = (page.getHeight() - QR_SIZE) / 2 - 10;

    drawCenteredText(
      page,
      boldFont,
      restaurant.nom,
      qrY + QR_SIZE + 70,
      22,
      12,
      rgb(0.06, 0.09, 0.16)
    );
    page.drawImage(qrImage, {
      height: QR_SIZE,
      width: QR_SIZE,
      x: qrX,
      y: qrY,
    });
    drawCenteredText(
      page,
      font,
      "Scannez pour voir notre menu",
      qrY - 36,
      15,
      12,
      rgb(0.28, 0.33, 0.41)
    );

    const pdf = await pdfDocument.save();

    return new Response(toResponseBody(pdf), {
      headers: {
        "Content-Disposition": 'attachment; filename="qrcode-menu.pdf"',
        "Content-Type": "application/pdf",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Impossible de générer le PDF du QR code" },
      { status: 500 }
    );
  }
}
