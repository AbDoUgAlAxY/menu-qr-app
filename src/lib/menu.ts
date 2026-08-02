import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { CategoryPublic, RestaurantPublic } from "@/types";

export interface PublicMenuData {
  restaurant: RestaurantPublic;
  categories: CategoryPublic[];
}

export const getPublicMenu = cache(async function getPublicMenu(
  restaurantId: string
): Promise<PublicMenuData | null> {
  if (!restaurantId || typeof restaurantId !== "string") {
    return null;
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      nom: true,
      logoUrl: true,
      devise: true,
      couleurFond: true,
      imageFondUrl: true,
      categories: {
        orderBy: { ordre: "asc" },
        select: {
          id: true,
          nomFr: true,
          nomEn: true,
          nomAr: true,
          ordre: true,
          plats: {
            where: { disponible: true },
            orderBy: { ordre: "asc" },
            select: {
              id: true,
              nomFr: true,
              nomEn: true,
              nomAr: true,
              descriptionFr: true,
              descriptionEn: true,
              descriptionAr: true,
              prix: true,
              photoUrl: true,
              disponible: true,
            },
          },
        },
      },
    },
  });

  if (!restaurant) {
    return null;
  }

  const { categories, ...restaurantData } = restaurant;

  const serializedCategories: CategoryPublic[] = categories.map((cat) => ({
    id: cat.id,
    nomFr: cat.nomFr,
    nomEn: cat.nomEn,
    nomAr: cat.nomAr,
    ordre: cat.ordre,
    plats: cat.plats.map((plat) => ({
      id: plat.id,
      nomFr: plat.nomFr,
      nomEn: plat.nomEn,
      nomAr: plat.nomAr,
      descriptionFr: plat.descriptionFr,
      descriptionEn: plat.descriptionEn,
      descriptionAr: plat.descriptionAr,
      prix: Number(plat.prix),
      photoUrl: plat.photoUrl,
      disponible: plat.disponible,
    })),
  }));

  return {
    restaurant: restaurantData,
    categories: serializedCategories,
  };
});
