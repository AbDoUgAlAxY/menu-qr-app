import { z } from "zod";

const platFields = {
  categoryId: z.string().uuid("La catégorie doit être un UUID valide"),
  nomFr: z.string().trim().min(1, "Le nom français est requis"),
  nomEn: z.string().trim().optional(),
  nomAr: z.string().trim().optional(),
  descriptionFr: z.string().trim().optional(),
  descriptionEn: z.string().trim().optional(),
  descriptionAr: z.string().trim().optional(),
  prix: z.number().positive("Le prix doit être positif"),
  photoUrl: z.string().url("L'URL de la photo est invalide").optional(),
  disponible: z.boolean().optional(),
  ordre: z.number().int().optional(),
};

export const createPlatSchema = z.object({
  ...platFields,
  disponible: z.boolean().default(true),
  ordre: z.number().int().default(0),
});

export const updatePlatSchema = z.object(platFields).partial();
