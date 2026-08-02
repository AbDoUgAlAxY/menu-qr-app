export type Devise = "DZD" | "EUR" | "USD";

export const DEVISES_SUPPORTEES: readonly Devise[] = ["DZD", "EUR", "USD"];

const DEVISE_LABELS: Record<Devise, string> = {
  DZD: "Dinar algérien (DA)",
  EUR: "Euro (€)",
  USD: "Dollar américain ($)",
};

const DEVISE_SYMBOLS: Record<Devise, string> = {
  DZD: "DA",
  EUR: "€",
  USD: "$",
};

export function isDevise(value: unknown): value is Devise {
  return typeof value === "string" && (DEVISES_SUPPORTEES as string[]).includes(value);
}

export function getDeviseLabel(devise: Devise): string {
  return DEVISE_LABELS[devise];
}

/**
 * Formate un prix pour affichage, ex: formatPrix(8.5, "EUR") -> "8.50 €"
 * Le symbole DA est placé après le montant comme c'est l'usage courant en Algérie,
 * les autres devises suivent le même format pour rester cohérent visuellement.
 */
export function formatPrix(prix: number, devise: Devise): string {
  return `${prix.toFixed(2)} ${DEVISE_SYMBOLS[devise]}`;
}
