"use client";

import { useCallback, useEffect, useState } from "react";
import PlatForm, {
  type PlatFormInitialValues,
  type PlatFormValues,
} from "@/components/dashboard/PlatForm";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatPrix, isDevise, type Devise } from "@/lib/devise";
import type { ApiResponse, CategoryPublic, PlatPublic } from "@/types";

interface EditingPlat extends PlatFormInitialValues {
  id: string;
}

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function formatPrice(price: number, devise: Devise): string {
  return formatPrix(price, devise);
}

export default function PlatsPage() {
  const [categories, setCategories] = useState<CategoryPublic[]>([]);
  const [devise, setDevise] = useState<Devise>("EUR");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingPlatId, setDeletingPlatId] = useState<string | null>(null);
  const [editingPlat, setEditingPlat] = useState<EditingPlat | null>(null);

  const loadMenu = useCallback(async () => {
    setIsLoading(true);

    try {
      const [categoriesResponse, restaurantResponse] = await Promise.all([
        fetch("/api/categories", { credentials: "include" }),
        fetch("/api/restaurant", { credentials: "include" }),
      ]);
      const result = await readApiResponse<CategoryPublic[]>(categoriesResponse);
      const restaurantResult = await readApiResponse<{ devise: string }>(restaurantResponse);

      if (!result.success) {
        throw new Error(result.error);
      }

      setCategories(result.data);

      if (restaurantResult.success && isDevise(restaurantResult.data.devise)) {
        setDevise(restaurantResult.data.devise);
      }
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de charger les plats."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMenu();
  }, [loadMenu]);

  async function createPlat(data: PlatFormValues): Promise<boolean> {
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/plats", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await readApiResponse<PlatPublic>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      await loadMenu();
      return true;
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de créer le plat."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updatePlat(data: PlatFormValues): Promise<boolean> {
    if (!editingPlat) {
      return false;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/plats/${editingPlat.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await readApiResponse<PlatPublic>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setEditingPlat(null);
      await loadMenu();
      return true;
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de modifier le plat."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deletePlat(plat: PlatPublic) {
    const confirmed = window.confirm(`Supprimer le plat « ${plat.nomFr} » ?`);

    if (!confirmed) {
      return;
    }

    setError(null);
    setDeletingPlatId(plat.id);

    try {
      const response = await fetch(`/api/plats/${plat.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await readApiResponse<{ id: string }>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (editingPlat?.id === plat.id) {
        setEditingPlat(null);
      }
      await loadMenu();
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de supprimer le plat."));
    } finally {
      setDeletingPlatId(null);
    }
  }

  function startEditing(plat: PlatPublic, categoryId: string) {
    setEditingPlat({
      id: plat.id,
      categoryId,
      nomFr: plat.nomFr,
      prix: plat.prix,
      descriptionFr: plat.descriptionFr,
      photoUrl: plat.photoUrl,
      disponible: plat.disponible,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Gestion des plats</h1>
        <p className="mt-1 text-sm text-slate-600">Ajoutez, modifiez et rendez vos plats disponibles.</p>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Ajouter un plat</h2>
        {isLoading ? <p className="mt-3 text-sm text-slate-600">Chargement des catégories…</p> : null}
        {!isLoading && categories.length === 0 ? (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Créez d'abord une catégorie avant d'ajouter un plat.
          </p>
        ) : null}
        <div className="mt-4 max-w-2xl">
          <PlatForm categories={categories} onSubmit={createPlat} isSubmitting={isSubmitting} />
        </div>
      </section>

      <section aria-labelledby="plats-list-title">
        <h2 id="plats-list-title" className="text-lg font-semibold text-slate-900">
          Vos plats par catégorie
        </h2>

        {isLoading ? (
          <p className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
            Chargement des plats…
          </p>
        ) : null}

        {!isLoading && categories.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
            Aucune catégorie pour le moment. Ajoutez-en une pour commencer votre menu.
          </p>
        ) : null}

        {!isLoading && categories.length > 0 ? (
          <div className="mt-4 space-y-5">
            {categories.map((category) => (
              <section key={category.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-base font-semibold text-slate-900">{category.nomFr}</h3>
                  <span className="text-sm text-slate-500">
                    {category.plats.length} {category.plats.length > 1 ? "plats" : "plat"}
                  </span>
                </div>

                {category.plats.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">Aucun plat dans cette catégorie.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {category.plats.map((plat) => (
                      <article key={plat.id} className="rounded-lg border border-slate-200 p-4">
                        {editingPlat?.id === plat.id ? (
                          <>
                            <h4 className="font-semibold text-slate-900">Modifier le plat</h4>
                            <div className="mt-4 max-w-2xl">
                              <PlatForm
                                categories={categories}
                                initialValues={editingPlat}
                                onSubmit={updatePlat}
                                onCancel={() => setEditingPlat(null)}
                                isSubmitting={isSubmitting}
                              />
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-semibold text-slate-900">{plat.nomFr}</h4>
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    plat.disponible
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-slate-200 text-slate-700"
                                  }`}
                                >
                                  {plat.disponible ? "Disponible" : "Indisponible"}
                                </span>
                              </div>
                              <p className="mt-2 text-lg font-semibold text-indigo-700">
                                {formatPrice(plat.prix, devise)}
                              </p>
                              {plat.descriptionFr ? (
                                <p className="mt-2 text-sm text-slate-600">{plat.descriptionFr}</p>
                              ) : null}
                            </div>
                            <div className="flex flex-col gap-2 sm:min-w-32">
                              <Button
                                type="button"
                                variant="secondary"
                                onClick={() => startEditing(plat, category.id)}
                                disabled={Boolean(deletingPlatId) || isSubmitting}
                              >
                                Modifier
                              </Button>
                              <Button
                                type="button"
                                onClick={() => void deletePlat(plat)}
                                isLoading={deletingPlatId === plat.id}
                                disabled={Boolean(deletingPlatId) && deletingPlatId !== plat.id}
                              >
                                Supprimer
                              </Button>
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
