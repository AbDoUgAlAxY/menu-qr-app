export type Langue = "fr" | "en" | "ar";

export interface RestaurantPublic {
  id: string;
  nom: string;
  logoUrl: string | null;
  devise: string;
  couleurFond: string | null;
  imageFondUrl: string | null;
}

export interface CategoryPublic {
  id: string;
  nomFr: string;
  nomEn: string | null;
  nomAr: string | null;
  ordre: number;
  plats: PlatPublic[];
}

export interface PlatPublic {
  id: string;
  nomFr: string;
  nomEn: string | null;
  nomAr: string | null;
  descriptionFr: string | null;
  descriptionEn: string | null;
  descriptionAr: string | null;
  prix: number;
  photoUrl: string | null;
  disponible: boolean;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
