import Link from "next/link";

export const metadata = {
  title: "Mentions légales — Menu QR",
};

export default function MentionsLegalesPage() {
  return (
    <main className="min-h-screen bg-[#FDF6EC] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#7A6C5D] hover:text-[#E07A5F] hover:underline"
        >
          ← Retour à l'accueil
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#2B2118] sm:text-3xl">Mentions légales</h1>
        <p className="mt-2 text-sm text-[#9C8C7A]">Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")}</p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#4A3F35]">
          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">1. Éditeur du site</h2>
            <p className="mt-2">
              Ce site est édité par{" "}
              <strong className="text-[#2B2118]">[Ton nom ou nom de l'entreprise]</strong>.
              <br />
              Contact : <strong className="text-[#2B2118]">[ton-email@exemple.com]</strong>
              <br />
              Statut : <strong className="text-[#2B2118]">[Particulier / Auto-entrepreneur / Entreprise]</strong>
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">2. Hébergement</h2>
            <p className="mt-2">
              Le site est hébergé par <strong className="text-[#2B2118]">Vercel Inc.</strong>, 340 S Lemon Ave
              #4133, Walnut, CA 91789, États-Unis.
            </p>
            <p className="mt-2">
              La base de données et le stockage des fichiers sont hébergés par{" "}
              <strong className="text-[#2B2118]">Supabase Inc.</strong>, sur des serveurs situés en Europe
              (Irlande).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">3. Propriété intellectuelle</h2>
            <p className="mt-2">
              L'ensemble des éléments techniques et visuels de ce site (interface, code, logo) est la
              propriété de l'éditeur, sauf mention contraire. Les contenus des menus (noms de plats,
              descriptions, photos) sont la propriété des restaurateurs qui les ont créés.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">4. Responsabilité</h2>
            <p className="mt-2">
              L'éditeur s'efforce d'assurer l'exactitude des informations diffusées sur ce site, mais ne
              peut être tenu responsable des erreurs, omissions ou indisponibilités temporaires du service.
              Les restaurateurs sont seuls responsables de l'exactitude des informations qu'ils publient sur
              leur menu (prix, disponibilité, allergènes).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#2B2118]">5. Données personnelles</h2>
            <p className="mt-2">
              Pour en savoir plus sur les données collectées et vos droits, consultez notre{" "}
              <Link href="/confidentialite" className="font-semibold text-[#E07A5F] underline-offset-2 hover:underline">
                politique de confidentialité
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
