import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { saveShortlist } from "@/lib/db";
import type { ScoredCar } from "@/lib/types";
import { validateQuizBody } from "@/lib/validate-quiz";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const record = body as Record<string, unknown>;
  const { sessionId, answers, results } = record;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    return NextResponse.json(
      { error: "Missing or invalid sessionId" },
      { status: 400 }
    );
  }

  const answerValidation = validateQuizBody(answers);
  if (!answerValidation.ok) {
    return NextResponse.json({ error: answerValidation.error }, { status: 400 });
  }

  if (!Array.isArray(results) || results.length === 0) {
    return NextResponse.json(
      { error: "results must be a non-empty array" },
      { status: 400 }
    );
  }

  const id = randomUUID();
  saveShortlist({
    id,
    sessionId: sessionId.trim(),
    answers: answerValidation.answers,
    results: results as ScoredCar[],
  });

  return NextResponse.json({ id });
}
