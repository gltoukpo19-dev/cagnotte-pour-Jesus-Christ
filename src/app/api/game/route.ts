import { NextResponse } from "next/server";
import {
  GameRuleError,
  answerQuestion,
  continueGame,
  getPlayState,
  pauseGame,
  resumeGame,
  startGame,
} from "@/lib/game-engine";

export const dynamic = "force-dynamic";

function fail(error: unknown) {
  if (error instanceof GameRuleError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }
  console.error("[game-api]", error);
  return NextResponse.json(
    {
      error: {
        code: "SERVER_ERROR",
        message:
          "Une erreur est survenue. Vérifiez votre connexion puis réessayez.",
      },
    },
    { status: 500 },
  );
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json(
      { error: { code: "MISSING_TOKEN", message: "Lien de jeu incomplet." } },
      { status: 400 },
    );
  }
  try {
    const state = await getPlayState(token);
    return NextResponse.json({ state });
  } catch (error) {
    return fail(error);
  }
}

type Body = {
  token?: string;
  action?: "start" | "answer" | "pause" | "resume" | "continue";
  amount?: number;
  gameQuestionId?: number;
  selectedDisplayIndex?: number | null;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_BODY", message: "Requête invalide." } },
      { status: 400 },
    );
  }

  const token = body.token?.trim();
  if (!token) {
    return NextResponse.json(
      { error: { code: "MISSING_TOKEN", message: "Lien de jeu manquant." } },
      { status: 400 },
    );
  }

  try {
    switch (body.action) {
      case "start": {
        if (typeof body.amount !== "number") {
          throw new GameRuleError("INVALID_GROUP", "Choisissez un montant.", 400);
        }
        const state = await startGame(token, body.amount);
        return NextResponse.json({ state });
      }
      case "answer": {
        if (typeof body.gameQuestionId !== "number") {
          throw new GameRuleError("MISSING_QUESTION", "Question manquante.", 400);
        }
        const result = await answerQuestion(
          token,
          body.gameQuestionId,
          typeof body.selectedDisplayIndex === "number"
            ? body.selectedDisplayIndex
            : null,
        );
        return NextResponse.json({ result });
      }
      case "pause": {
        const result = await pauseGame(token);
        return NextResponse.json({ pause: result });
      }
      case "resume": {
        const state = await resumeGame(token);
        return NextResponse.json({ state });
      }
      case "continue": {
        const state = await continueGame(token);
        return NextResponse.json({ state });
      }
      default:
        throw new GameRuleError("UNKNOWN_ACTION", "Action inconnue.", 400);
    }
  } catch (error) {
    return fail(error);
  }
}
