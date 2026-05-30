import { NextResponse } from "next/server";

import carsSeed from "@/data/cars.seed.json";
import { scoreCars } from "@/lib/scoring";
import type { Car } from "@/lib/types";
import { validateQuizBody } from "@/lib/validate-quiz";

const cars = carsSeed as Car[];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const validation = validateQuizBody(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const results = scoreCars(validation.answers, cars);

  return NextResponse.json({ results });
}
