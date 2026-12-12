"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({
  groups,
  showRewards,
}: {
  groups: { amount: number; short: string }[];
  showRewards?: boolean;
}) {
  const pathname = usePathname();
  const links = [
    { href: "/admin", label: "Tableau de bord" },
    ...groups.map((group) => ({
      href: `/admin/groupes/${group.amount}`,
      label: `${group.short} F`,
    })),
    { href: "/admin/questions", label: "Banque de questions" },
    ...(showRewards ? [{ href: "/admin/recompenses", label: "🏆 Récompenses" }] : []),
    { href: "/admin/guide", label: "Procédures du jeu" },
  ];

  return (
    <nav className="flex gap-1.5 overflow-x-auto pb-1">
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[0.7rem] font-bold transition ${
              active
                ? "border-gold-300/70 bg-gradient-to-r from-gold-300 to-gold-500 text-[#211303]"
                : "border-gold-400/20 bg-night-950/50 text-gold-200/70 hover:border-gold-400/45 hover:text-gold-100"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
