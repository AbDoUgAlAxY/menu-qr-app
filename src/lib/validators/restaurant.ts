import { z } from "zod";
import { DEVISES_SUPPORTEES } from "@/lib/devise";

const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

export const updateRestaurantSchema = z.object({
  devise: z
    .enum(DEVISES_SUPPORTEES as [string, ...string[]], {
      message: "Devise non supportée",
    })
    .optional(),
  couleurFond: z
    .union([
      z.string().regex(hexColorRegex, "La couleur doit être au format hexadécimal (#RRGGBB)"),
      z.null(),
    ])
    .optional(),
  imageFondUrl: z.null().optional(),
});
