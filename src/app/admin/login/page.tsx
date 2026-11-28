import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/Brand";
import { AuthorLine } from "@/components/AuthorCredit";
import { LoginForm } from "@/components/admin/forms";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-12">
      <div className="panel panel-gold w-full p-7 animate-rise">
        <div className="flex flex-col items-center text-center">
          <BrandMark size={60} />
          <p className="mt-4 chip">Espace réservé</p>
          <h1 className="mt-3 font-display text-2xl text-gold-100">
            Administration Vino-Esvi
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-gold-100/60">
            Cet espace est strictement réservé à l&apos;administrateur du jeu. Les
            participants entrent uniquement par leur lien WhatsApp personnel.
          </p>
          <p className="mt-2 rounded-lg border border-gold-400/20 bg-night-950/50 px-3 py-2 text-[0.66rem] leading-relaxed text-gold-200/55">
            ℹ️ Après une connexion réussie, une session signée de 12 h est créée :
            rouvrir /admin ne redemandera pas le code pendant cette période. Le
            bouton « Verrouiller » supprime la session immédiatement.
          </p>
        </div>
        <div className="divider-gold my-5" />
        <LoginForm />
        <p className="mt-4 text-center text-[0.65rem] text-gold-200/40">
          Code par défaut en local : <code className="text-gold-200/70">gloire2026</code>{" "}
          — modifiable avec la variable <code>ADMIN_PIN</code>.
        </p>
        <div className="mt-5 flex flex-col items-center gap-2">
          <Link href="/" className="text-[0.68rem] text-gold-200/45 hover:text-gold-200">
            Retour à l&apos;accueil du jeu
          </Link>
          <AuthorLine />
        </div>
      </div>
    </div>
  );
}
