"use client";

import { useCallback, useEffect, useState } from "react";
import CategoryForm, {
  type CategoryFormValues,
} from "@/components/dashboard/CategoryForm";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import type { ApiResponse, CategoryPublic } from "@/types";

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryPublic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<CategoryPublic | null>(null);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/categories", { credentials: "include" });
      const result = await readApiResponse<CategoryPublic[]>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setCategories(result.data);
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de charger les catégories."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  async function createCategory(data: CategoryFormValues): Promise<boolean> {
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await readApiResponse<CategoryPublic>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      await loadCategories();
      return true;
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de créer la catégorie."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateCategory(data: CategoryFormValues): Promise<boolean> {
    if (!editingCategory) {
      return false;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/categories/${editingCategory.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await readApiResponse<CategoryPublic>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      setEditingCategory(null);
      await loadCategories();
      return true;
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de modifier la catégorie."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteCategory(category: CategoryPublic) {
    const confirmed = window.confirm(
      `Supprimer la catégorie « ${category.nomFr} » et tous ses plats ?`
    );

    if (!confirmed) {
      return;
    }

    setError(null);
    setDeletingCategoryId(category.id);

    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await readApiResponse<{ id: string }>(response);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (editingCategory?.id === category.id) {
        setEditingCategory(null);
      }
      await loadCategories();
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de supprimer la catégorie."));
    } finally {
      setDeletingCategoryId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2B2118]">Gestion des catégories</h1>
        <p className="mt-1 text-sm text-[#7A6C5D]">Organisez les sections de votre menu.</p>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <section className="rounded-xl border border-[#EFE3D3] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-[#2B2118]">Ajouter une catégorie</h2>
        <p className="mt-1 text-sm text-[#7A6C5D]">Le nom français est obligatoire.</p>
        <div className="mt-4 max-w-xl">
          <CategoryForm onSubmit={createCategory} isSubmitting={isSubmitting} />
        </div>
      </section>

      <section aria-labelledby="categories-list-title">
        <h2 id="categories-list-title" className="text-lg font-semibold text-[#2B2118]">
          Vos catégories
        </h2>

        {isLoading ? (
          <p className="mt-4 rounded-xl border border-[#EFE3D3] bg-white p-4 text-sm text-[#7A6C5D]">
            Chargement des catégories…
          </p>
        ) : null}

        {!isLoading && categories.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#E4D8C8] bg-white p-6 text-sm text-[#7A6C5D]">
            Aucune catégorie pour le moment, ajoutez-en une.
          </p>
        ) : null}

        {!isLoading && categories.length > 0 ? (
          <div className="mt-4 space-y-3">
            {categories.map((category) => (
              <article key={category.id} className="rounded-xl border border-[#EFE3D3] bg-white p-4 shadow-sm">
                {editingCategory?.id === category.id ? (
                  <>
                    <h3 className="text-base font-semibold text-[#2B2118]">Modifier la catégorie</h3>
                    <div className="mt-4 max-w-xl">
                      <CategoryForm
                        initialValues={{ nomFr: category.nomFr }}
                        onSubmit={updateCategory}
                        onCancel={() => setEditingCategory(null)}
                        isSubmitting={isSubmitting}
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-[#2B2118]">{category.nomFr}</h3>
                      <p className="mt-1 text-sm text-[#7A6C5D]">
                        {category.plats.length} {category.plats.length > 1 ? "plats" : "plat"}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setEditingCategory(category)}
                        disabled={Boolean(deletingCategoryId) || isSubmitting}
                      >
                        Modifier
                      </Button>
                      <Button
                        type="button"
                        onClick={() => void deleteCategory(category)}
                        isLoading={deletingCategoryId === category.id}
                        disabled={Boolean(deletingCategoryId) && deletingCategoryId !== category.id}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
