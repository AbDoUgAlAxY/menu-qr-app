"use client";

import type { Langue } from "@/types";

interface LanguageSwitcherProps {
  currentLang: Langue;
  onLanguageChange: (lang: Langue) => void;
}

const LANGUAGES: { code: Langue; label: string; flag: string }[] = [
  { code: "fr", label: "FR", flag: "🇫🇷" },
  { code: "en", label: "EN", flag: "🇬🇧" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
];

export default function LanguageSwitcher({
  currentLang,
  onLanguageChange,
}: LanguageSwitcherProps) {
  return (
    <div
      tabIndex={-1}
      role="group"
      aria-label="Sélecteur de langue"
      className="inline-flex items-center gap-1 rounded-full border border-[#EFE3D3] bg-white/90 p-1 shadow-sm backdrop-blur-md"
    >
      {LANGUAGES.map((lang) => {
        const isActive = currentLang === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onLanguageChange(lang.code)}
            aria-pressed={isActive}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 ${
              isActive
                ? "bg-[#E07A5F] text-white shadow-md scale-105"
                : "text-[#7A6C5D] hover:text-[#2B2118] hover:bg-[#FBF3E7]"
            }`}
          >
            <span>{lang.flag}</span>
            <span>{lang.label}</span>
          </button>
        );
      })}
    </div>
  );
}
