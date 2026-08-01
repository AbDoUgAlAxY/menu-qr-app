"use client";

import { useState } from "react";
import type { Langue, PlatPublic } from "@/types";

interface PlatCardProps {
  plat: PlatPublic;
  langue: Langue;
}

export default function PlatCard({ plat, langue }: PlatCardProps) {
  const [imageError, setImageError] = useState(false);

  // Resolution with FR fallback
  const getNom = (): string => {
    if (langue === "ar" && plat.nomAr && plat.nomAr.trim() !== "") {
      return plat.nomAr;
    }
    if (langue === "en" && plat.nomEn && plat.nomEn.trim() !== "") {
      return plat.nomEn;
    }
    return plat.nomFr;
  };

  const getDescription = (): string | null => {
    if (langue === "ar" && plat.descriptionAr && plat.descriptionAr.trim() !== "") {
      return plat.descriptionAr;
    }
    if (langue === "en" && plat.descriptionEn && plat.descriptionEn.trim() !== "") {
      return plat.descriptionEn;
    }
    return plat.descriptionFr || null;
  };

  const nom = getNom();
  const description = getDescription();

  const formattedPrix = new Intl.NumberFormat(
    langue === "ar" ? "ar-SA" : langue === "en" ? "en-US" : "fr-FR",
    {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }
  ).format(plat.prix);

  return (
    <article className="group relative flex flex-row items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-lg backdrop-blur-sm transition-all duration-200 hover:border-amber-500/40 hover:bg-slate-900 hover:shadow-amber-500/5">
      {/* Content Side */}
      <div className="flex flex-1 flex-col justify-between text-start min-w-0 space-y-2">
        <div>
          <h3 className="text-base font-bold tracking-tight text-white group-hover:text-amber-400 transition-colors">
            {nom}
          </h3>
          {description ? (
            <p className="mt-1 text-xs sm:text-sm text-slate-400 line-clamp-2 leading-relaxed">
              {description}
            </p>
          ) : null}
        </div>

        <div className="pt-1 flex items-center gap-2">
          <span className="inline-block rounded-lg bg-amber-500/10 px-2.5 py-1 text-sm font-extrabold text-amber-400 border border-amber-500/20">
            {formattedPrix}
          </span>
        </div>
      </div>

      {/* Image Thumbnail / Clean Placeholder */}
      <div className="relative h-24 w-24 sm:h-28 sm:w-28 flex-shrink-0 overflow-hidden rounded-xl bg-slate-800 border border-slate-700/80 shadow-inner">
        {plat.photoUrl && !imageError ? (
          <img
            src={plat.photoUrl}
            alt={nom}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-600">
            <svg
              className="h-8 w-8 text-amber-500/40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span className="mt-1 text-[10px] font-medium text-slate-500">Menu</span>
          </div>
        )}
      </div>
    </article>
  );
}
