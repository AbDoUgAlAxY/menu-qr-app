"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";
import type { ApiResponse } from "@/types";

interface RestaurantAccount {
  id: string;
  nom: string;
  email: string;
}

interface LoginFormValues {
  email: string;
  password: string;
}

type LoginField = keyof LoginFormValues;
type LoginFormErrors = Partial<Record<LoginField, string>>;

const initialFormValues: LoginFormValues = {
  email: "",
  password: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const [formValues, setFormValues] = useState<LoginFormValues>(initialFormValues);
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({});
  const [apiError, setApiError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const updateField = (field: LoginField, value: string) => {
    setFormValues((currentValues) => ({ ...currentValues, [field]: value }));
    setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
    setApiError("");
  };

  const validateForm = (): boolean => {
    const nextErrors: LoginFormErrors = {};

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
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
          response.status === 401
            ? "Email ou mot de passe incorrect."
            : result.error,
        );
      } else {
        setApiError("Impossible de se connecter.");
      }
    } catch {
      setApiError("Une erreur réseau est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Connectez-vous</h1>
          <p className="mt-2 text-sm text-slate-600">
            Accédez à l&apos;espace de gestion de votre restaurant.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {apiError ? <ErrorMessage message={apiError} /> : null}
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
            placeholder="Votre mot de passe"
          />
          <Button type="submit" isLoading={isLoading} disabled={isLoading}>
            {isLoading ? "Connexion en cours..." : "Se connecter"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-600 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            S&apos;inscrire
          </Link>
        </p>
      </section>
    </main>
  );
}
