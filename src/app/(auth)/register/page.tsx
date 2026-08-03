"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import AnimatedBackground3D from "@/components/three/AnimatedBackground3D";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";
import type { ApiResponse } from "@/types";

interface RestaurantAccount {
  id: string;
  nom: string;
  email: string;
}

interface RegisterFormValues {
  nom: string;
  email: string;
  password: string;
}

type RegisterField = keyof RegisterFormValues;
type RegisterFormErrors = Partial<Record<RegisterField, string>>;

const initialFormValues: RegisterFormValues = {
  nom: "",
  email: "",
  password: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const [formValues, setFormValues] = useState<RegisterFormValues>(initialFormValues);
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [apiError, setApiError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const updateField = (field: RegisterField, value: string) => {
    setFormValues((currentValues) => ({ ...currentValues, [field]: value }));
    setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
    setApiError("");
  };

  const validateForm = (): boolean => {
    const nextErrors: RegisterFormErrors = {};

    if (!formValues.nom.trim()) {
      nextErrors.nom = "Le nom du restaurant est requis.";
    }

    if (!formValues.email.trim()) {
      nextErrors.email = "L'adresse email est requise.";
    } else if (!emailPattern.test(formValues.email)) {
      nextErrors.email = "Veuillez saisir une adresse email valide.";
    }

    if (!formValues.password) {
      nextErrors.password = "Le mot de passe est requis.";
    } else if (formValues.password.length < 8) {
      nextErrors.password = "Le mot de passe doit contenir au moins 8 caractères.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: formValues.nom.trim(),
          email: formValues.email.trim(),
          password: formValues.password,
        }),
      });
      const result = (await response.json()) as ApiResponse<RestaurantAccount>;

      if (response.ok && result.success) {
        router.push("/dashboard");
        return;
      }

      if (!result.success) {
        setApiError(
          response.status === 409
            ? "Un compte existe déjà avec cette adresse email."
            : result.error
        );
      } else {
        setApiError("Impossible de créer le compte.");
      }
    } catch {
      setApiError("Une erreur réseau est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FDF6EC] px-4 py-8 sm:px-6">
      <AnimatedBackground3D primaryColor={0x8aa362} accentColor={0xe07a5f} variant="sphere" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#FDF6EC]/30 via-[#FDF6EC]/70 to-[#FDF6EC]" />

      <section className="relative w-full max-w-md rounded-2xl border border-[#EFE3D3] bg-white/85 p-6 shadow-xl shadow-[#8AA362]/10 backdrop-blur-xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#8AA362] to-[#E07A5F] text-lg font-black text-white shadow-lg shadow-[#8AA362]/30">
            QR
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2B2118]">
            Créez votre compte restaurateur
          </h1>
          <p className="mt-2 text-sm text-[#7A6C5D]">
            Gérez votre menu et votre QR code depuis un seul espace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {apiError ? <ErrorMessage message={apiError} /> : null}
          <Input
            label="Nom du restaurant"
            type="text"
            value={formValues.nom}
            onChange={(event) => updateField("nom", event.target.value)}
            error={fieldErrors.nom}
            placeholder="Ex. Le Petit Bistro"
          />
          <Input
            label="Adresse email"
            type="email"
            value={formValues.email}
            onChange={(event) => updateField("email", event.target.value)}
            error={fieldErrors.email}
            placeholder="vous@restaurant.fr"
          />
          <Input
            label="Mot de passe"
            type="password"
            value={formValues.password}
            onChange={(event) => updateField("password", event.target.value)}
            error={fieldErrors.password}
            placeholder="8 caractères minimum"
          />
          <Button type="submit" isLoading={isLoading} disabled={isLoading}>
            {isLoading ? "Création en cours..." : "Créer mon compte"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#7A6C5D]">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#E07A5F] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E07A5F]"
          >
            Se connecter
          </Link>
        </p>
      </section>
    </main>
  );
}
