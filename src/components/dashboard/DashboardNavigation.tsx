"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import type { ApiResponse } from "@/types";

const navigationItems = [
  { href: "/dashboard", label: "Accueil" },
  { href: "/dashboard/categories", label: "Catégories" },
  { href: "/dashboard/plats", label: "Plats" },
  { href: "/dashboard/qrcode", label: "QR code" },
  { href: "/dashboard/parametres", label: "Paramètres" },
];

function isActivePath(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

export default function DashboardNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setError(null);
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      const result = (await response.json()) as ApiResponse<null>;

      if (!result.success) {
        throw new Error(result.error);
      }

      router.replace("/login");
      router.refresh();
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "La déconnexion a échoué. Réessayez."
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:gap-8">
          <Link href="/dashboard" className="text-lg font-bold text-indigo-700">
            Menu QR
          </Link>
          <nav aria-label="Navigation du dashboard" className="flex flex-wrap gap-2">
            {navigationItems.map((item) => {
              const active = isActivePath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-100 text-indigo-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="w-full lg:w-40">
          <Button
            type="button"
            variant="secondary"
            onClick={handleLogout}
            isLoading={isLoggingOut}
          >
            Se déconnecter
          </Button>
        </div>
      </div>
      {error ? (
        <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 lg:px-8">
          <ErrorMessage message={error} />
        </div>
      ) : null}
    </header>
  );
}
