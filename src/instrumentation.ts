import { ensureTables } from "@/lib/bootstrap";
import { ensureSeeded } from "@/lib/seed";

/**
 * Hook exécuté au démarrage du serveur Next.js (production et dev).
 * Crée automatiquement les tables et les données initiales sur une base
 * neuve, afin qu'un déploiement sur Neon/Supabase fonctionne même sans
 * `npx drizzle-kit push` préalable.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    await ensureTables();
    await ensureSeeded();
    console.log("[vino-esvi] schéma et données initialisés");
  } catch (error) {
    // Ne jamais empêcher le serveur de démarrer : le premier accès
    // réessaiera l'initialisation.
    console.error("[vino-esvi] initialisation différée :", error);
  }
}
