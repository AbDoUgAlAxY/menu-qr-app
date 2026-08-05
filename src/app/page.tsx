import Link from "next/link";
import AnimatedBackground3D from "@/components/three/AnimatedBackground3D";

const FEATURES = [
  {
    icon: "📱",
    title: "QR code à chaque table",
    description:
      "Générez un QR code prêt à imprimer. Vos clients scannent et consultent votre menu instantanément, sans rien installer.",
  },
  {
    icon: "🌍",
    title: "Menu en 3 langues",
    description:
      "Français, anglais et arabe avec mise en page adaptée, pour accueillir tous vos clients naturellement.",
  },
  {
    icon: "🎨",
    title: "Personnalisable",
    description:
      "Photos de plats, couleurs ou image de fond, devise locale : votre menu vous ressemble.",
  },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FDF6EC]">
      <AnimatedBackground3D primaryColor={0xe07a5f} accentColor={0x8aa362} variant="donut" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#FDF6EC]/20 via-[#FDF6EC]/75 to-[#FDF6EC]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Header */}
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#E07A5F] to-[#8AA362] text-sm font-black text-white shadow-sm">
              QR
            </div>
            <span className="text-lg font-bold tracking-tight text-[#2B2118]">Menu QR</span>
          </div>
          <Link
            href="/login"
            className="text-sm font-semibold text-[#4A3F35] underline-offset-2 hover:text-[#E07A5F] hover:underline"
          >
            Connexion
          </Link>
        </header>

        {/* Hero */}
        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
          <span className="mb-4 inline-block rounded-full border border-[#F0DAC8] bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#C96A4F] backdrop-blur-sm">
            Le menu digital pour votre restaurant
          </span>
          <h1 className="text-4xl font-black tracking-tight text-[#2B2118] sm:text-5xl">
            Votre menu, <span className="text-[#E07A5F]">scanné</span> en un instant.
          </h1>
          <p className="mt-5 max-w-xl text-base text-[#7A6C5D] sm:text-lg">
            Créez votre menu en ligne, générez votre QR code, et laissez vos clients découvrir
            vos plats sur leur téléphone — en français, anglais ou arabe.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-lg bg-[#E07A5F] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#E07A5F]/20 transition-colors hover:bg-[#CC6A50] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E07A5F]"
            >
              Créer mon menu gratuitement
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#E4D8C8] bg-white px-6 py-3 text-sm font-semibold text-[#4A3F35] shadow-sm transition-colors hover:bg-[#FBF3E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8AA362]"
            >
              J'ai déjà un compte
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#EFE3D3] bg-white/85 p-5 text-start shadow-sm backdrop-blur-sm"
              >
                <span className="text-2xl">{feature.icon}</span>
                <h3 className="mt-3 font-semibold text-[#2B2118]">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-[#7A6C5D]">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-center text-xs text-[#9C8C7A] sm:px-6">
          <p>© {new Date().getFullYear()} Menu QR — Menu digital pour restaurateurs</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <Link href="/mentions-legales" className="hover:text-[#E07A5F] hover:underline">
              Mentions légales
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/confidentialite" className="hover:text-[#E07A5F] hover:underline">
              Confidentialité
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
}
