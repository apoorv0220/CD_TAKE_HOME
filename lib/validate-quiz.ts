import type {
  BodyTypePreference,
  BudgetRange,
  FuelPreference,
  PrimaryUse,
  Priority,
  QuizAnswers,
} from "@/lib/types";

const BUDGET_RANGES: BudgetRange[] = [
  "under_8",
  "8_12",
  "12_18",
  "18_25",
  "over_25",
  "flexible",
];

const BODY_TYPES: BodyTypePreference[] = [
  "hatchback",
  "sedan",
  "suv",
  "mpv",
  "any",
];

const FUELS: FuelPreference[] = ["petrol", "diesel", "ev", "hybrid", "any"];

const PRIMARY_USES: PrimaryUse[] = ["city", "highway", "family", "mixed"];

const PRIORITIES: Priority[] = ["mileage", "safety", "value", "comfort"];

const QUIZ_FIELDS = [
  "budgetRange",
  "bodyType",
  "fuel",
  "primaryUse",
  "priority",
] as const;

function isEnumValue<T extends string>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

export type QuizValidationResult =
  | { ok: true; answers: QuizAnswers }
  | { ok: false; error: string };

export function validateQuizBody(body: unknown): QuizValidationResult {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  const record = body as Record<string, unknown>;

  for (const field of QUIZ_FIELDS) {
    if (!(field in record)) {
      return { ok: false, error: `Missing required field: ${field}` };
    }
  }

  const { budgetRange, bodyType, fuel, primaryUse, priority } = record;

  if (!isEnumValue(budgetRange, BUDGET_RANGES)) {
    return { ok: false, error: `Invalid budgetRange: ${String(budgetRange)}` };
  }
  if (!isEnumValue(bodyType, BODY_TYPES)) {
    return { ok: false, error: `Invalid bodyType: ${String(bodyType)}` };
  }
  if (!isEnumValue(fuel, FUELS)) {
    return { ok: false, error: `Invalid fuel: ${String(fuel)}` };
  }
  if (!isEnumValue(primaryUse, PRIMARY_USES)) {
    return { ok: false, error: `Invalid primaryUse: ${String(primaryUse)}` };
  }
  if (!isEnumValue(priority, PRIORITIES)) {
    return { ok: false, error: `Invalid priority: ${String(priority)}` };
  }

  return {
    ok: true,
    answers: { budgetRange, bodyType, fuel, primaryUse, priority },
  };
}
