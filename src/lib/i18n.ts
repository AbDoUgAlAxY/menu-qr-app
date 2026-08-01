import fr from "@/i18n/fr.json";
import en from "@/i18n/en.json";
import ar from "@/i18n/ar.json";
import type { Langue } from "@/types";

type TranslationDict = Record<string, Record<string, string>>;

const dicts: Record<Langue, TranslationDict> = {
  fr: fr as TranslationDict,
  en: en as TranslationDict,
  ar: ar as TranslationDict,
};

export function getTranslation(lang: Langue, section: string, key: string): string {
  const currentDict = dicts[lang] || dicts.fr;
  const fallbackDict = dicts.fr;

  const sectionObj = currentDict[section];
  if (sectionObj && typeof sectionObj[key] === "string" && sectionObj[key].trim() !== "") {
    return sectionObj[key];
  }

  const fallbackSection = fallbackDict[section];
  if (fallbackSection && typeof fallbackSection[key] === "string") {
    return fallbackSection[key];
  }

  return key;
}
