import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { QuestionForm } from "@/components/admin/forms";
import { toggleQuestionAction } from "../../actions";
import { QUESTION_CATEGORY_LABELS } from "@/lib/questions";

export const dynamic = "force-dynamic";

const CATEGORY_STYLES: Record<string, string> = {
  reflexion: "bg-amber-400/15 text-amber-100 border-amber-300/30",
  verset: "bg-sky-400/15 text-sky-100 border-sky-300/30",
  image: "bg-fuchsia-400/15 text-fuchsia-100 border-fuchsia-300/30",
};

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const category =
    cat && ["reflexion", "verset", "image"].includes(cat) ? cat : null;

  const [rows, allRows] = await Promise.all([
    category
      ? db
          .select()
          .from(questions)
          .where(eq(questions.category, category))
          .orderBy(desc(questions.id))
      : db.select().from(questions).orderBy(desc(questions.id)),
    db.select({ id: questions.id, category: questions.category, active: questions.active }).from(questions),
  ]);

  const counts = {
    reflexion: allRows.filter((row) => row.category === "reflexion").length,
    verset: allRows.filter((row) => row.category === "verset").length,
    image: allRows.filter((row) => row.category === "image").length,
  };

  return (
    <div className="space-y-4">
      <section className="panel panel-gold rounded-3xl p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-200/55">
              Banque de questions
            </p>
            <h1 className="mt-1 font-display text-2xl text-gold-100">
              {allRows.length} questions disponibles
            </h1>
            <p className="mt-1 text-xs text-gold-100/55">
              Chaque question servie est enregistrée : elle ne reviendra plus pour
              le même participant.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["reflexion", "verset", "image"] as const).map((key) => (
              <span
                key={key}
                className={`rounded-full border px-3 py-1 text-[0.62rem] font-bold ${CATEGORY_STYLES[key]}`}
              >
                {QUESTION_CATEGORY_LABELS[key]} · {counts[key]}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="/admin/questions"
            className={`btn-ghost !px-3 !py-1.5 !text-[0.68rem] ${!category ? "!border-gold-300/70 !text-gold-100" : ""}`}
          >
            Toutes
          </a>
          {(["reflexion", "verset", "image"] as const).map((key) => (
            <a
              key={key}
              href={`/admin/questions?cat=${key}`}
              className={`btn-ghost !px-3 !py-1.5 !text-[0.68rem] ${category === key ? "!border-gold-300/70 !text-gold-100" : ""}`}
            >
              {QUESTION_CATEGORY_LABELS[key]}
            </a>
          ))}
        </div>
      </section>

      <section className="panel rounded-3xl p-5">
        <h2 className="font-display text-lg text-gold-100">
          Ajouter une question authentique
        </h2>
        <p className="mb-4 text-xs text-gold-100/55">
          Les propositions sont mélangées automatiquement à chaque partie.
        </p>
        <QuestionForm />
      </section>

      <section className="panel overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-display text-lg text-gold-100">
            {category ? QUESTION_CATEGORY_LABELS[category] : "Toutes les questions"}
          </h2>
          <span className="chip">{rows.length} affichée(s)</span>
        </div>
        <div className="scroll-area overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-xs">
            <thead className="bg-night-950/70 text-[0.55rem] uppercase tracking-[0.12em] text-gold-200/55">
              <tr>
                <th className="px-4 py-2.5">#</th>
                <th className="px-4 py-2.5">Catégorie</th>
                <th className="px-4 py-2.5">Question</th>
                <th className="px-4 py-2.5">Bonne réponse</th>
                <th className="px-4 py-2.5">Référence</th>
                <th className="px-4 py-2.5">État</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gold-200/45">
                    Aucune question dans cette catégorie.
                  </td>
                </tr>
              )}
              {rows.map((question) => (
                <tr
                  key={question.id}
                  className="border-t border-gold-400/10 align-top text-gold-100/70 hover:bg-white/5"
                >
                  <td className="px-4 py-2.5">{question.id}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[0.58rem] font-bold ${CATEGORY_STYLES[question.category] ?? ""}`}
                    >
                      {QUESTION_CATEGORY_LABELS[question.category] ?? question.category}
                    </span>
                  </td>
                  <td className="max-w-md px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      {question.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={question.imageUrl}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-lg border border-gold-400/25 object-cover"
                        />
                      )}
                      <div>
                        <p className="text-gold-100/85">{question.prompt}</p>
                        <p className="mt-1 text-[0.62rem] text-gold-200/40">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[200px] px-4 py-2.5 text-emerald-200/85">
                    {question.options[question.correctIndex]}
                  </td>
                  <td className="px-4 py-2.5 text-[0.66rem] uppercase tracking-[0.08em] text-gold-300/70">
                    {question.reference}
                  </td>
                  <td className="px-4 py-2.5">
                    <form action={toggleQuestionAction}>
                      <input type="hidden" name="questionId" value={question.id} />
                      <input
                        type="hidden"
                        name="active"
                        value={question.active ? "true" : "false"}
                      />
                      <button
                        type="submit"
                        className={`rounded-full border px-2.5 py-1 text-[0.6rem] font-bold ${
                          question.active
                            ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100"
                            : "border-rose-400/40 bg-rose-500/15 text-rose-100"
                        }`}
                      >
                        {question.active ? "Active" : "Désactivée"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
