import { Metadata } from "next";
import PublicMenuView from "@/components/menu/PublicMenuView";
import { getPublicMenu } from "@/lib/menu";

export const revalidate = 60;

interface PageProps {
  params: {
    restaurantId: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await getPublicMenu(params.restaurantId);
  if (!data) {
    return {
      title: "Menu introuvable — QR Code",
    };
  }
  return {
    title: `Menu — ${data.restaurant.nom}`,
    description: `Consultez le menu digital de ${data.restaurant.nom}`,
  };
}

export default async function PublicMenuPage({ params }: PageProps) {
  const data = await getPublicMenu(params.restaurantId);

  if (!data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FDF6EC] px-4 text-center">
        <div className="max-w-sm rounded-3xl border border-[#EFE3D3] bg-white p-8 shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#2B2118]">Menu introuvable</h1>
          <p className="mt-2 text-xs text-[#7A6C5D]">
            Ce restaurant n&apos;existe pas ou son menu n&apos;est pas disponible actuellement.
          </p>
        </div>
      </main>
    );
  }

  return (
    <PublicMenuView
      restaurant={data.restaurant}
      categories={data.categories}
    />
  );
}
