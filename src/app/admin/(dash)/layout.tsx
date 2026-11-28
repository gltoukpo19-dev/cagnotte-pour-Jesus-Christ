import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { AuthorLine } from "@/components/AuthorCredit";
import { AdminNav } from "@/components/admin/AdminNav";
import { logoutAction } from "../actions";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-5 sm:px-6">
      <header className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-4">
          <Brand compact subtitle="Administration" href="/admin" />
          <span className="hidden chip sm:inline-flex">Espace protégé</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="btn-ghost !px-3 !py-1.5 !text-[0.7rem]"
            target="_blank"
            rel="noopener noreferrer"
          >
            Voir le site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              title="Supprime la session : le code sera redemandé à la prochaine visite"
              className="rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 text-[0.7rem] font-bold text-rose-100 transition hover:bg-rose-500/25"
            >
              🔒 Verrouiller
            </button>
          </form>
        </div>
      </header>

      <div className="mt-4">
        <AdminNav />
      </div>

      <main className="mt-5">{children}</main>

      <footer className="mt-10 flex flex-col items-center gap-1.5 text-center">
        <p className="text-[0.6rem] uppercase tracking-[0.2em] text-gold-200/30">
          Vino-Esvi · Administration du jeu · Gloire à Dieu
        </p>
        <AuthorLine />
      </footer>
    </div>
  );
}
