"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { DEVISES_SUPPORTEES, getDeviseLabel, isDevise, type Devise } from "@/lib/devise";
import type { ApiResponse } from "@/types";

interface RestaurantSettings {
  id: string;
  nom: string;
  email: string;
  devise: string;
  logoUrl: string | null;
  couleurFond: string | null;
  imageFondUrl: string | null;
}

const COULEURS_PREDEFINIES = [
  { label: "Noir élégant", value: "#0f172a" },
  { label: "Vert olive", value: "#3f4a3d" },
  { label: "Bordeaux", value: "#4a1220" },
  { label: "Bleu nuit", value: "#0c1e3e" },
  { label: "Terracotta", value: "#5c3a2e" },
];

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function ParametresPage() {
  const [restaurant, setRestaurant] = useState<RestaurantSettings | null>(null);
  const [selectedDevise, setSelectedDevise] = useState<Devise>("EUR");
  const [selectedCouleur, setSelectedCouleur] = useState<string>("#0f172a");
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingDevise, setIsSavingDevise] = useState(false);
  const [isSavingCouleur, setIsSavingCouleur] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isRemovingImage, setIsRemovingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadRestaurant = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/restaurant", { credentials: "include" });
      const result = await readApiResponse<RestaurantSettings>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setRestaurant(result.data);
      if (isDevise(result.data.devise)) {
        setSelectedDevise(result.data.devise);
      }
      if (result.data.couleurFond) {
        setSelectedCouleur(result.data.couleurFond);
      }
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de charger les paramètres."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRestaurant();
  }, [loadRestaurant]);

  async function handleSaveDevise() {
    setError(null);
    setSuccessMessage(null);
    setIsSavingDevise(true);

    try {
      const response = await fetch("/api/restaurant", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ devise: selectedDevise }),
      });
      const result = await readApiResponse<RestaurantSettings>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setRestaurant(result.data);
      setSuccessMessage("Devise mise à jour avec succès.");
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible d'enregistrer la devise."));
    } finally {
      setIsSavingDevise(false);
    }
  }

  async function handleSaveCouleur() {
    setError(null);
    setSuccessMessage(null);
    setIsSavingCouleur(true);

    try {
      const response = await fetch("/api/restaurant", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couleurFond: selectedCouleur }),
      });
      const result = await readApiResponse<RestaurantSettings>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setRestaurant(result.data);
      setSuccessMessage("Couleur de fond appliquée. L'image de fond précédente a été retirée.");
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible d'enregistrer la couleur."));
    } finally {
      setIsSavingCouleur(false);
    }
  }

  async function handleUploadImage(file: File) {
    setError(null);
    setSuccessMessage(null);
    setIsUploadingImage(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/upload/background", {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await readApiResponse<{ imageFondUrl: string | null; couleurFond: string | null }>(
        response
      );

      if (!result.success) {
        throw new Error(result.error);
      }

      setRestaurant((current) =>
        current
          ? { ...current, imageFondUrl: result.data.imageFondUrl, couleurFond: result.data.couleurFond }
          : current
      );
      setSuccessMessage("Image de fond appliquée avec succès.");
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible d'envoyer l'image de fond."));
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemoveImage() {
    setError(null);
    setSuccessMessage(null);
    setIsRemovingImage(true);

    try {
      const response = await fetch("/api/restaurant", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageFondUrl: null }),
      });
      const result = await readApiResponse<RestaurantSettings>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setRestaurant(result.data);
      setSuccessMessage("Image de fond retirée.");
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de retirer l'image de fond."));
    } finally {
      setIsRemovingImage(false);
    }
  }

  const hasImageFond = Boolean(restaurant?.imageFondUrl);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configurez les préférences de votre restaurant.
        </p>
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      {successMessage ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
          {successMessage}
        </p>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Devise du menu</h2>
        <p className="mt-1 text-sm text-slate-600">
          Les prix de vos plats seront affichés dans cette devise, pour vous et pour vos clients.
        </p>

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-600">Chargement…</p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid gap-2 sm:grid-cols-3">
              {DEVISES_SUPPORTEES.map((devise) => {
                const isActive = selectedDevise === devise;

                return (
                  <button
                    key={devise}
                    type="button"
                    onClick={() => setSelectedDevise(devise)}
                    aria-pressed={isActive}
                    className={`rounded-lg border px-4 py-3 text-start text-sm font-medium transition-colors ${
                      isActive
                        ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {getDeviseLabel(devise)}
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              onClick={() => void handleSaveDevise()}
              isLoading={isSavingDevise}
              disabled={!restaurant || selectedDevise === restaurant.devise}
            >
              Enregistrer la devise
            </Button>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Fond du menu public</h2>
        <p className="mt-1 text-sm text-slate-600">
          Personnalisez l'arrière-plan que vos clients verront en consultant votre menu.
          Choisissez soit une couleur unie, soit une image — les deux options s'excluent mutuellement.
        </p>

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-600">Chargement…</p>
        ) : (
          <div className="mt-5 space-y-6">
            {/* Couleur unie */}
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Couleur unie</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {COULEURS_PREDEFINIES.map((couleur) => (
                  <button
                    key={couleur.value}
                    type="button"
                    title={couleur.label}
                    onClick={() => setSelectedCouleur(couleur.value)}
                    aria-pressed={selectedCouleur === couleur.value}
                    className={`h-10 w-10 rounded-full border-2 transition-transform ${
                      selectedCouleur === couleur.value
                        ? "scale-110 border-indigo-600"
                        : "border-slate-200"
                    }`}
                    style={{ backgroundColor: couleur.value }}
                  />
                ))}
                <label className="flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-3 text-xs font-medium text-slate-600">
                  Personnalisée
                  <input
                    type="color"
                    value={selectedCouleur}
                    onChange={(event) => setSelectedCouleur(event.target.value)}
                    className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Préférez une couleur foncée pour garder un bon contraste avec le texte du menu.
              </p>
              <div className="mt-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleSaveCouleur()}
                  isLoading={isSavingCouleur}
                >
                  Appliquer cette couleur
                </Button>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-800">Image de fond</h3>
              <p className="mt-1 text-xs text-slate-500">JPEG, PNG ou WebP, 5 Mo maximum.</p>

              {hasImageFond && restaurant?.imageFondUrl ? (
                <div className="mt-3 flex items-start gap-3">
                  <img
                    src={restaurant.imageFondUrl}
                    alt="Aperçu de l'image de fond actuelle"
                    className="h-20 w-32 rounded-lg border border-slate-200 object-cover"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void handleRemoveImage()}
                    isLoading={isRemovingImage}
                  >
                    Retirer l'image
                  </Button>
                </div>
              ) : null}

              <div className="mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isUploadingImage}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleUploadImage(file);
                    }
                  }}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:me-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
                />
                {isUploadingImage ? (
                  <p className="mt-2 text-sm text-slate-600" role="status">
                    Envoi de l'image…
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
