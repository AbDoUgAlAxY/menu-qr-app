"use client";

import { useEffect, useMemo, useState } from "react";
import LanguageSwitcher from "@/components/menu/LanguageSwitcher";
import PlatCard from "@/components/menu/PlatCard";
import { getTranslation } from "@/lib/i18n";
import type { CategoryPublic, Langue, RestaurantPublic } from "@/types";

interface PublicMenuViewProps {
  restaurant: RestaurantPublic;
  categories: CategoryPublic[];
}

const STORAGE_KEY = "menu_langue";

export default function PublicMenuView({
  restaurant,
  categories,
}: PublicMenuViewProps) {
  const [langue, setLangue] = useState<Langue>("fr");
  const [activeCategoryId, setActiveCategoryId] = useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const savedLang = localStorage.getItem(STORAGE_KEY) as Langue | null;
      if (savedLang && (savedLang === "fr" || savedLang === "en" || savedLang === "ar")) {
        setLangue(savedLang);
      }
    } catch {
      // localStorage error fallback
    }
  }, []);

  const handleLanguageChange = (newLang: Langue) => {
    setLangue(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch {
      // localStorage error fallback
    }
  };

  const getCategoryNom = (cat: CategoryPublic): string => {
    if (langue === "ar" && cat.nomAr && cat.nomAr.trim() !== "") {
      return cat.nomAr;
    }
    if (langue === "en" && cat.nomEn && cat.nomEn.trim() !== "") {
      return cat.nomEn;
    }
    return cat.nomFr;
  };

  const filteredCategories = useMemo(() => {
    return categories.map((cat) => {
      if (activeCategoryId !== "all" && cat.id !== activeCategoryId) {
        return { ...cat, plats: [] };
      }

      if (!searchQuery.trim()) {
        return cat;
      }

      const q = searchQuery.toLowerCase();
      const filteredPlats = cat.plats.filter((p) => {
        const nom = (p.nomAr || "") + (p.nomEn || "") + (p.nomFr || "");
        const desc = (p.descriptionAr || "") + (p.descriptionEn || "") + (p.descriptionFr || "");
        return nom.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
      });

      return { ...cat, plats: filteredPlats };
    });
  }, [categories, activeCategoryId, searchQuery]);

  const totalPlatsCount = useMemo(() => {
    return categories.reduce((acc, cat) => acc + cat.plats.length, 0);
  }, [categories]);

  const isRtl = langue === "ar";
  const hasCustomBackground = Boolean(restaurant.imageFondUrl || restaurant.couleurFond);

  const backgroundStyle: React.CSSProperties = restaurant.imageFondUrl
    ? {
        backgroundImage: `url(${restaurant.imageFondUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }
    : restaurant.couleurFond
      ? { backgroundColor: restaurant.couleurFond }
      : {};

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      lang={langue}
      style={backgroundStyle}
      className={`relative min-h-screen font-sans transition-all ${
        hasCustomBackground ? "" : "bg-[#FDF6EC]"
      } ${mounted ? "opacity-100" : "opacity-90"}`}
    >
      {/* Voile clair semi-transparent : garde le texte lisible quel que soit le fond choisi */}
      {hasCustomBackground ? (
        <div className="pointer-events-none fixed inset-0 z-0 bg-[#FDF6EC]/75" aria-hidden="true" />
      ) : null}

      <div className="relative z-10 text-[#2B2118]">
        <header className="sticky top-0 z-30 border-b border-[#EFE3D3] bg-[#FDF6EC]/90 backdrop-blur-md shadow-sm">
          <div className="mx-auto max-w-md px-4 py-4 sm:max-w-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {restaurant.logoUrl ? (
                  <img
                    src={restaurant.logoUrl}
                    alt={restaurant.nom}
                    className="h-11 w-11 flex-shrink-0 rounded-xl object-cover border border-[#E07A5F]/30 shadow-sm"
                  />
                ) : (
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E07A5F] to-[#8AA362] text-white font-black text-lg shadow-sm">
                    {restaurant.nom.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 text-start">
                  <h1 className="text-lg font-black tracking-tight text-[#2B2118] truncate">
                    {restaurant.nom}
                  </h1>
                  <p className="text-xs text-[#C96A4F] font-medium">
                    {getTranslation(langue, "menu", "titre")}
                  </p>
                </div>
              </div>

              <LanguageSwitcher
                currentLang={langue}
                onLanguageChange={handleLanguageChange}
              />
            </div>

            <div className="mt-3">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={getTranslation(langue, "menu", "rechercher")}
                  className="w-full rounded-xl border border-[#EFE3D3] bg-white py-2.5 ps-10 pe-4 text-xs sm:text-sm text-[#2B2118] placeholder-[#B3A392] focus:border-[#E07A5F] focus:outline-none focus:ring-1 focus:ring-[#E07A5F] transition-all shadow-sm"
                />
                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-[#B3A392]">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {categories.length > 0 ? (
              <nav
                aria-label="Navigation par catégorie"
                className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth"
              >
                <button
                  type="button"
                  onClick={() => setActiveCategoryId("all")}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeCategoryId === "all"
                      ? "bg-[#E07A5F] text-white shadow-sm"
                      : "bg-white text-[#7A6C5D] hover:bg-[#FBF3E7] hover:text-[#2B2118] border border-[#EFE3D3]"
                  }`}
                >
                  {getTranslation(langue, "menu", "tous")} ({totalPlatsCount})
                </button>

                {categories.map((cat) => {
                  const isActive = activeCategoryId === cat.id;
                  const catName = getCategoryNom(cat);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategoryId(cat.id)}
                      className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-[#E07A5F] text-white shadow-sm"
                          : "bg-white text-[#7A6C5D] hover:bg-[#FBF3E7] hover:text-[#2B2118] border border-[#EFE3D3]"
                      }`}
                    >
                      {catName} ({cat.plats.length})
                    </button>
                  );
                })}
              </nav>
            ) : null}
          </div>
        </header>

        <main className="mx-auto max-w-md px-4 py-6 sm:max-w-xl space-y-8">
          {categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E4D8C8] bg-white/60 p-8 text-center">
              <p className="text-sm text-[#7A6C5D]">
                {getTranslation(langue, "menu", "aucunPlat")}
              </p>
            </div>
          ) : (
            filteredCategories.map((cat) => {
              const catName = getCategoryNom(cat);
              if (activeCategoryId !== "all" && cat.id !== activeCategoryId) {
                return null;
              }

              return (
                <section key={cat.id} className="space-y-4">
                  <div className="flex items-center gap-3 border-b border-[#EFE3D3] pb-2">
                    <h2 className="text-lg font-black tracking-tight text-[#2B2118] text-start">
                      {catName}
                    </h2>
                    <span className="h-1 flex-1 rounded-full bg-[#EFE3D3]" />
                  </div>

                  {cat.plats.length === 0 ? (
                    <p className="text-xs text-[#9C8C7A] italic text-start">
                      {getTranslation(langue, "menu", "aucunPlat")}
                    </p>
                  ) : (
                    <div className="grid gap-3">
                      {cat.plats.map((plat) => (
                        <PlatCard key={plat.id} plat={plat} langue={langue} devise={restaurant.devise} />
                      ))}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </main>

        <footer className="mt-12 border-t border-[#EFE3D3] bg-[#FDF6EC] py-6 text-center text-xs text-[#9C8C7A]">
          <p>© {new Date().getFullYear()} {restaurant.nom} • Menu Digital QR</p>
        </footer>
      </div>
    </div>
  );
}
