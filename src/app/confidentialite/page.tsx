import Link from "next/link";

export const metadata = {
  title: "Politique de confidentialité — Menu QR",
};

export default function ConfidentialitePage() {
  return (
    <main className="min-h-screen bg-[#FDF6EC] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#7A6C5D] hover:text-[#E07A5F] hover:underline"
        >
          ← Retour à l'accueil
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#2B2118] sm:text-3xl">
          Politique de confidentialité
        </h1>
        <p className="mt-2 text-sm text-[#9C8C7A]">
          Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")}
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#4A3F35]">
          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">1. Données que nous collectons</h2>
            <ul className="mt-2 list-disc space-y-1.5 ps-5">
              <li>
                <strong className="text-[#2B2118]">Pour les restaurateurs</strong> : nom du restaurant,
                adresse email, mot de passe (stocké de façon chiffrée, jamais en clair), contenu du menu
                (catégories, plats, prix, photos), préférences d'affichage (devise, couleurs).
              </li>
              <li>
                <strong className="text-[#2B2118]">Pour les clients consultant un menu</strong> : aucune
                donnée personnelle n'est collectée. La langue choisie est mémorisée uniquement sur votre
                appareil (stockage local du navigateur), jamais transmise à nos serveurs.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">2. Pourquoi nous les utilisons</h2>
            <p className="mt-2">
              Ces données servent uniquement à faire fonctionner le service : authentifier les
              restaurateurs, afficher leur menu aux clients, et générer leur QR code. Nous ne vendons ni ne
              partageons ces données avec des tiers à des fins commerciales.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">3. Où sont stockées vos données</h2>
            <p className="mt-2">
              Les données sont hébergées via Supabase, sur des serveurs situés en Europe (Irlande). Les
              photos sont compressées et stockées de la même façon.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">4. Cookies et stockage local</h2>
            <p className="mt-2">
              Un cookie technique (httpOnly, sécurisé) est utilisé pour maintenir la connexion des
              restaurateurs. Il ne sert à aucun suivi publicitaire. Le stockage local du navigateur est
              utilisé uniquement pour retenir la langue préférée d'un client sur un menu public.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">5. Vos droits</h2>
            <p className="mt-2">
              Vous pouvez à tout moment demander l'accès, la correction ou la suppression de vos données en
              nous contactant à l'adresse indiquée dans nos{" "}
              <Link
                href="/mentions-legales"
                className="font-semibold text-[#E07A5F] underline-offset-2 hover:underline"
              >
                mentions légales
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">6. Sécurité</h2>
            <p className="mt-2">
              Les mots de passe sont chiffrés avant stockage. L'accès aux données de chaque restaurateur
              est strictement isolé : un restaurateur ne peut jamais consulter ou modifier les données d'un
              autre restaurateur.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
