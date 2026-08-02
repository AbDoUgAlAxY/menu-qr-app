import { z } from "zod";
import { DEVISES_SUPPORTEES } from "@/lib/devise";

export const updateRestaurantSchema = z.object({
  devise: z.enum(DEVISES_SUPPORTEES as [string, ...string[]], {
    message: "Devise non supportée",
  }),
});
