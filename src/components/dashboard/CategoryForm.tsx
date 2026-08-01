"use client";

import { useEffect, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";

export interface CategoryFormValues {
  nomFr: string;
}

interface CategoryFormProps {
  initialValues?: CategoryFormValues;
  onSubmit: (data: CategoryFormValues) => Promise<boolean> | boolean;
  onCancel?: () => void;
  isSubmitting: boolean;
}

export default function CategoryForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: CategoryFormProps) {
  const [nomFr, setNomFr] = useState(initialValues?.nomFr ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setNomFr(initialValues?.nomFr ?? "");
    setValidationError(null);
  }, [initialValues]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nom = nomFr.trim();

    if (!nom) {
      setValidationError("Le nom de la catégorie est requis.");
      return;
    }

    setValidationError(null);
    const submitted = await onSubmit({ nomFr: nom });

    if (!initialValues && submitted) {
      setNomFr("");
    }
  }

  const submitLabel = initialValues ? "Enregistrer les modifications" : "Ajouter la catégorie";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {validationError ? <ErrorMessage message={validationError} /> : null}
      <Input
        label="Nom de la catégorie"
        type="text"
        value={nomFr}
        onChange={(event) => setNomFr(event.target.value)}
        placeholder="Ex. Entrées"
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Annuler
          </Button>
        ) : null}
      </div>
    </form>
  );
}
