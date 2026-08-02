"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { getDeviseLabel, isDevise } from "@/lib/devise";
import type { ApiResponse, CategoryPublic } from "@/types";

interface RestaurantSummary {
  nom: string;
  devise: string;
}

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

const shortcuts = [
  {
    href: "/dashboard/categories",
    title: "Catégories",
    description: "Organisez les sections de votre menu.",
  },
  {
    href: "/dashboard/plats",
    title: "Plats",
    description: "Ajoutez et gérez vos plats, prix et photos.",
  },
  {
    href: "/dashboard/qrcode",
    title: "QR code",
    description: "Téléchargez et imprimez votre QR code.",
  },
  {
    href: "/dashboard/parametres",
    title: "Paramètres",
    description: "Choisissez la devise de votre menu.",
  },
];

export default function DashboardHomePage() {
  const [restaurant, setRestaurant] = useState<RestaurantSummary | null>(null);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [platsCount, setPlatsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);

    try {
      const [restaurantResponse, categoriesResponse] = await Promise.all([
        fetch("/api/restaurant", { credentials: "include" }),
        fetch("/api/categories", { credentials: "include" }),
      ]);

      const restaurantResult = await readApiResponse<RestaurantSummary>(restaurantResponse);
      const categoriesResult = await readApiResponse<CategoryPublic[]>(categoriesResponse);

      if (!restaurantResult.success) {
        throw new Error(restaurantResult.error);
      }
      if (!categoriesResult.success) {
        throw new Error(categoriesResult.error);
      }

      setRestaurant(restaurantResult.data);
      setCategoriesCount(categoriesResult.data.length);
      setPlatsCount(
        categoriesResult.data.reduce((total, category) => total + category.plats.length, 0)
      );
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError, "Impossible de charger le tableau de bord."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {isLoading || !restaurant ? "Bonjour" : `Bonjour, ${restaurant.nom}`}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Voici un aperçu de votre menu.
        </p>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      {isLoading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Chargement…
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-600">Catégories</p>
            <p className="mt-2 text-3xl font-bold text-indigo-700">{categoriesCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-600">Plats</p>
            <p className="mt-2 text-3xl font-bold text-indigo-700">{platsCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-600">Devise</p>
            <p className="mt-2 text-3xl font-bold text-indigo-700">
              {restaurant && isDevise(restaurant.devise)
                ? getDeviseLabel(restaurant.devise).split(" ")[0]
                : "—"}
            </p>
          </div>
        </div>
      )}

      {!isLoading && categoriesCount === 0 ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Votre menu est encore vide.{" "}
          <Link href="/dashboard/categories" className="font-semibold underline">
            Ajoutez votre première catégorie
          </Link>{" "}
          pour commencer.
        </p>
      ) : null}

      <div>
        <h2 className="text-lg font-semibold text-slate-900">Accès rapide</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {shortcuts.map((shortcut) => (
            <Link
              key={shortcut.href}
              href={shortcut.href}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-50"
            >
              <h3 className="font-semibold text-slate-900">{shortcut.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{shortcut.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
