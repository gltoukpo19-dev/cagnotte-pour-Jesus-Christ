import Link from "next/link";
import { BrandMark } from "@/components/Brand";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-5 py-12">
      <div className="panel panel-gold w-full p-8 text-center animate-rise">
        <BrandMark size={60} />
        <p className="mt-4 chip">Page introuvable</p>
        <h1 className="mt-3 font-display text-2xl text-gold-100">
          Ce chemin ne mène à aucune porte
        </h1>
        <p className="mt-2 text-sm text-gold-100/65">
          « Cherchez et vous trouverez. » Le lien demandé n&apos;existe pas ou a
          été déplacé.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-gold">
            Retour au jeu
          </Link>
        </div>
      </div>
    </div>
  );
}
