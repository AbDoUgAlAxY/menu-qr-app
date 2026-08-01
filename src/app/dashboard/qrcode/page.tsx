"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import type { ApiResponse, CategoryPublic } from "@/types";

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>;
}

function getRequestErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function QrCodePage() {
  const [targetUrl, setTargetUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isMenuEmpty, setIsMenuEmpty] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [imageVersion, setImageVersion] = useState(0);

  useEffect(() => {
    async function loadQrCodeDetails() {
      try {
        const response = await fetch("/api/qrcode", {
          credentials: "include",
          method: "HEAD",
        });

        if (!response.ok) {
          throw new Error("Impossible de charger le lien de votre menu.");
        }

        const url = response.headers.get("X-QRCode-Target-Url");

        if (!url) {
          throw new Error("Le lien de votre menu est indisponible.");
        }

        setTargetUrl(url);
      } catch (requestError: unknown) {
        setImageError(
          getRequestErrorMessage(requestError, "Impossible de charger le QR code.")
        );
      }
    }

    async function loadMenuStatus() {
      try {
        const response = await fetch("/api/categories", { credentials: "include" });
        const result = await readApiResponse<CategoryPublic[]>(response);

        if (result.success) {
          setIsMenuEmpty(result.data.every((category) => category.plats.length === 0));
        }
      } catch {
        // L'avertissement de menu vide est informatif et ne bloque pas le QR code.
      }
    }

    void loadQrCodeDetails();
    void loadMenuStatus();
  }, []);

  const qrImageUrl = imageVersion === 0 ? "/api/qrcode" : `/api/qrcode?version=${imageVersion}`;

  async function handleCopyLink() {
    if (!targetUrl) {
      return;
    }

    setCopyMessage(null);
    setIsCopying(true);

    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopyMessage("Lien copié dans le presse-papiers.");
    } catch {
      setCopyMessage("Impossible de copier le lien. Sélectionnez-le puis copiez-le manuellement.");
    } finally {
      setIsCopying(false);
    }
  }

  function retryImageLoad() {
    setImageError(null);
    setIsImageLoading(true);
    setImageVersion((currentVersion) => currentVersion + 1);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Votre QR code</h1>
        <p className="mt-1 text-sm text-slate-600">
          Imprimez-le ou partagez le lien pour permettre à vos clients d&apos;accéder à votre menu.
        </p>
      </div>

      {isMenuEmpty ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Votre menu est vide. Ajoutez des catégories et des plats avant de partager ce QR code.
        </p>
      ) : null}

      {imageError ? <ErrorMessage message={imageError} /> : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">QR code de votre menu</h2>
        <div className="mt-5 flex justify-center">
          <div
            className="relative flex aspect-square w-full max-w-sm items-center justify-center rounded-xl bg-slate-100 p-4"
            aria-busy={isImageLoading}
          >
            {isImageLoading ? (
              <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" aria-label="Chargement du QR code" />
            ) : null}
            <img
              src={qrImageUrl}
              alt="QR code du menu"
              className={`h-full w-full object-contain transition-opacity ${
                isImageLoading ? "absolute opacity-0" : "opacity-100"
              }`}
              onError={() => {
                setImageError("Le QR code n'a pas pu être chargé. Réessayez dans un instant.");
                setIsImageLoading(false);
              }}
              onLoad={() => setIsImageLoading(false)}
            />
          </div>
        </div>

        {imageError ? (
          <div className="mx-auto mt-4 max-w-xs">
            <Button type="button" variant="secondary" onClick={retryImageLoad}>
              Réessayer
            </Button>
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Lien de votre menu</h2>
        <p className="mt-2 break-all rounded-lg bg-slate-50 p-3 font-mono text-sm text-slate-700 select-all">
          {targetUrl ?? "Chargement du lien…"}
        </p>
        <div className="mt-4 max-w-xs">
          <Button
            type="button"
            variant="secondary"
            onClick={() => void handleCopyLink()}
            isLoading={isCopying}
            disabled={!targetUrl}
          >
            Copier le lien
          </Button>
        </div>
        {copyMessage ? <p className="mt-3 text-sm text-slate-600" role="status">{copyMessage}</p> : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Télécharger</h2>
        <p className="mt-1 text-sm text-slate-600">
          Le PNG est idéal pour le web. Le PDF A4 est prêt à imprimer.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <a
            href="/api/qrcode"
            download="qrcode-menu.png"
            className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Télécharger en PNG
          </a>
          <a
            href="/api/qrcode/pdf"
            download="qrcode-menu.pdf"
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
          >
            Télécharger en PDF
          </a>
        </div>
      </section>
    </div>
  );
}
