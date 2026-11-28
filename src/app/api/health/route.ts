import { count, sql } from "drizzle-orm";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { ensureTables } from "@/lib/bootstrap";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

/**
 * Santé de l'application : vérifie la connexion, crée les tables si elles
 * manquent (base neuve Neon/Supabase) et renvoie l'état du jeu.
 */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    await ensureTables();
    await ensureSeeded();
    const rows = await db.select({ total: count() }).from(questions);
    return Response.json({
      ok: true,
      tables: true,
      questions: Number(rows[0]?.total ?? 0),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    console.error("[health]", message);
    return Response.json({ ok: false, tables: false, error: message }, { status: 500 });
  }
}
