"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";
import type { ApiResponse } from "@/types";

export interface PlatCategoryOption {
  id: string;
  nomFr: string;
}

export interface PlatFormValues {
  categoryId: string;
  nomFr: string;
  prix: number;
  descriptionFr?: string;
  photoUrl?: string;
  disponible: boolean;
}

export interface PlatFormInitialValues {
  categoryId: string;
  nomFr: string;
  prix: number;
  descriptionFr: string | null;
  photoUrl: string | null;
  disponible: boolean;
}

interface PlatFormProps {
  categories: PlatCategoryOption[];
  initialValues?: PlatFormInitialValues;
  onSubmit: (data: PlatFormValues) => Promise<boolean> | boolean;
  onCancel?: () => void;
  isSubmitting: boolean;
}

interface PlatFormState {
  categoryId: string;
  nomFr: string;
  prix: string;
  descriptionFr: string;
  photoUrl: string;
  disponible: boolean;
}

interface UploadPhotoData { url: string; }

function getInitialState(initialValues: PlatFormInitialValues | undefined, categories: PlatCategoryOption[]): PlatFormState {
  return {
    categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
    nomFr: initialValues?.nomFr ?? "",
    prix: initialValues ? String(initialValues.prix) : "",
    descriptionFr: initialValues?.descriptionFr ?? "",
    photoUrl: initialValues?.photoUrl ?? "",
    disponible: initialValues?.disponible ?? true,
  };
}

function getUploadErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Impossible d’envoyer la photo. Vérifiez votre connexion puis réessayez.";
}

export default function PlatForm({
  categories,
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: PlatFormProps) {
  const [form, setForm] = useState<PlatFormState>(() => getInitialState(initialValues, categories));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm(getInitialState(initialValues, categories));
    setValidationError(null);
    setUploadError(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }, [categories, initialValues]);

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/upload", { method: "POST", credentials: "include", body });
      const result = (await response.json()) as ApiResponse<UploadPhotoData>;

      if (!response.ok || !result.success || !result.data.url) {
        throw new Error(result.success ? "Impossible d’envoyer la photo. Veuillez réessayer." : result.error);
      }

      setForm((current) => ({ ...current, photoUrl: result.data.url }));
    } catch (error: unknown) {
      setUploadError(getUploadErrorMessage(error));
    } finally {
      setIsUploading(false);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    }
  }

  function removePhoto() {
    setForm((current) => ({ ...current, photoUrl: "" }));
    setUploadError(null);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isUploading) {
      return;
    }

    const nomFr = form.nomFr.trim();
    const prix = Number(form.prix);
    const descriptionFr = form.descriptionFr.trim();
    const photoUrl = form.photoUrl.trim();

    if (!form.categoryId) {
      setValidationError("Choisissez une catégorie.");
      return;
    }

    if (!nomFr) {
      setValidationError("Le nom du plat est requis.");
      return;
    }

    if (!Number.isFinite(prix) || prix <= 0) {
      setValidationError("Le prix doit être un nombre positif.");
      return;
    }

    setValidationError(null);
    const submitted = await onSubmit({
      categoryId: form.categoryId,
      nomFr,
      prix,
      descriptionFr: descriptionFr || undefined,
      photoUrl: photoUrl || undefined,
      disponible: form.disponible,
    });

    if (!initialValues && submitted) {
      setForm(getInitialState(undefined, categories));
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    }
  }

  const submitLabel = initialValues ? "Enregistrer les modifications" : "Ajouter le plat";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {validationError ? <ErrorMessage message={validationError} /> : null}
      {uploadError ? <ErrorMessage message={uploadError} /> : null}

      <div>
        <label htmlFor="plat-category" className="mb-1.5 block text-sm font-medium text-slate-700">
          Catégorie
        </label>
        <select
          id="plat-category"
          value={form.categoryId}
          onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
          disabled={isSubmitting || categories.length === 0}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {categories.length === 0 ? <option value="">Aucune catégorie disponible</option> : null}
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nomFr}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Nom du plat"
        type="text"
        value={form.nomFr}
        onChange={(event) => setForm((current) => ({ ...current, nomFr: event.target.value }))}
        placeholder="Ex. Salade César"
      />

      <Input
        label="Prix"
        type="number"
        value={form.prix}
        onChange={(event) => setForm((current) => ({ ...current, prix: event.target.value }))}
        placeholder="Ex. 8.50"
      />

      <div>
        <label htmlFor="plat-description" className="mb-1.5 block text-sm font-medium text-slate-700">
          Description (optionnelle)
        </label>
        <textarea
          id="plat-description"
          value={form.descriptionFr}
          onChange={(event) => setForm((current) => ({ ...current, descriptionFr: event.target.value }))}
          rows={4}
          placeholder="Décrivez brièvement le plat"
          className="block w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      <div>
        <label htmlFor="plat-photo" className="mb-1.5 block text-sm font-medium text-slate-700">
          Photo du plat (optionnelle)
        </label>
        <input
          ref={photoInputRef}
          id="plat-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => void handlePhotoChange(event)}
          disabled={isSubmitting || isUploading}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:me-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
        />
        {isUploading ? (
          <p className="mt-2 text-sm text-slate-600" role="status">
            Envoi de la photo…
          </p>
        ) : null}
        <p className="mt-1.5 text-xs text-slate-500">JPEG, PNG ou WebP, 5 Mo maximum.</p>

        {form.photoUrl ? (
          <div className="mt-3 flex items-start gap-3">
            {/* A remote Supabase Storage URL is used directly to avoid requiring a Next.js image domain config. */}
            <img
              src={form.photoUrl}
              alt="Aperçu de la photo du plat"
              className="h-24 w-24 rounded-lg border border-slate-200 object-cover"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={removePhoto}
              disabled={isSubmitting || isUploading}
            >
              Supprimer la photo
            </Button>
          </div>
        ) : null}
      </div>

      <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={form.disponible}
          onChange={(event) =>
            setForm((current) => ({ ...current, disponible: event.target.checked }))
          }
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        Disponible à la commande
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" isLoading={isSubmitting} disabled={categories.length === 0 || isUploading}>
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting || isUploading}>
            Annuler
          </Button>
        ) : null}
      </div>
    </form>
  );
}
