import { NextResponse } from "next/server";
import { getPublicMenu } from "@/lib/menu";

export const revalidate = 60;

export async function GET(
  _request: Request,
  { params }: { params: { restaurantId: string } }
) {
  try {
    const data = await getPublicMenu(params.restaurantId);

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Restaurant introuvable" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur API menu public:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors du chargement du menu" },
      { status: 500 }
    );
  }
}
