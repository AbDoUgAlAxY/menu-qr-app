import { z } from "zod";

const categoryFields = {
  nomFr: z.string().trim().min(1, "Le nom français est requis"),
  nomEn: z.string().trim().optional(),
  nomAr: z.string().trim().optional(),
  ordre: z.number().int().optional(),
};

export const createCategorySchema = z.object({
  ...categoryFields,
  ordre: z.number().int().default(0),
});

export const updateCategorySchema = z.object(categoryFields).partial();
