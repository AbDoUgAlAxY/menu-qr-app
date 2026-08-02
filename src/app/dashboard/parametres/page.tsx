"use client";

import { useCallback, useEffect, useState } from "react";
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
}

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function ParametresPage() {
  const [restaurant, setRestaurant] = useState<RestaurantSettings | null>(null);
  const [selectedDevise, setSelectedDevise] = useState<Devise>("EUR");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de charger les paramètres."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRestaurant();
  }, [loadRestaurant]);

  async function handleSave() {
    setError(null);
    setSuccessMessage(null);
    setIsSaving(true);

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
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configurez les préférences de votre restaurant.
        </p>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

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

            {successMessage ? (
              <p className="text-sm text-emerald-700" role="status">
                {successMessage}
              </p>
            ) : null}

            <Button
              type="button"
              onClick={() => void handleSave()}
              isLoading={isSaving}
              disabled={!restaurant || selectedDevise === restaurant.devise}
            >
              Enregistrer
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
