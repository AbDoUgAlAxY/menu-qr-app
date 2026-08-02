export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold">Menu QR — Restaurant</h1>
      <p className="text-gray-600">
        Bienvenue. Ceci est la page d'accueil temporaire du projet.
      </p>
      <div className="flex gap-4">
        <a href="/login" className="underline">
          Connexion restaurateur
        </a>
        <a href="/register" className="underline">
          Inscription restaurateur
        </a>
      </div>
    </main>
  );
}
