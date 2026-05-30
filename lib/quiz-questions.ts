import type {
  BodyTypePreference,
  BudgetRange,
  FuelPreference,
  PrimaryUse,
  Priority,
  QuizAnswers,
} from "@/lib/types";

export type QuizField = keyof QuizAnswers;

export interface QuizOption<T extends string = string> {
  value: T;
  label: string;
}

export interface QuizQuestion {
  field: QuizField;
  title: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    field: "budgetRange",
    title: "What is your budget?",
    options: [
      { value: "under_8" satisfies BudgetRange, label: "Under ₹8 lakh" },
      { value: "8_12" satisfies BudgetRange, label: "₹8–12 lakh" },
      { value: "12_18" satisfies BudgetRange, label: "₹12–18 lakh" },
      { value: "18_25" satisfies BudgetRange, label: "₹18–25 lakh" },
      { value: "over_25" satisfies BudgetRange, label: "₹25 lakh+" },
      {
        value: "flexible" satisfies BudgetRange,
        label: "Flexible / not sure",
      },
    ],
  },
  {
    field: "bodyType",
    title: "Which body type do you prefer?",
    options: [
      { value: "hatchback" satisfies BodyTypePreference, label: "Hatchback" },
      { value: "sedan" satisfies BodyTypePreference, label: "Sedan" },
      { value: "suv" satisfies BodyTypePreference, label: "SUV" },
      { value: "mpv" satisfies BodyTypePreference, label: "MPV" },
      { value: "any" satisfies BodyTypePreference, label: "Any" },
    ],
  },
  {
    field: "fuel",
    title: "What fuel type do you want?",
    options: [
      { value: "petrol" satisfies FuelPreference, label: "Petrol" },
      { value: "diesel" satisfies FuelPreference, label: "Diesel" },
      { value: "ev" satisfies FuelPreference, label: "Electric (EV)" },
      { value: "hybrid" satisfies FuelPreference, label: "Hybrid (Petrol & Electric)" },
      { value: "any" satisfies FuelPreference, label: "Any" },
    ],
  },
  {
    field: "primaryUse",
    title: "How will you mostly use the car?",
    options: [
      {
        value: "city" satisfies PrimaryUse,
        label: "Mostly city driving (traffic, parking)",
      },
      {
        value: "highway" satisfies PrimaryUse,
        label: "Mostly highway / long distance",
      },
      {
        value: "family" satisfies PrimaryUse,
        label: "Family / school runs (space matters)",
      },
      {
        value: "mixed" satisfies PrimaryUse,
        label: "Mixed daily use",
      },
    ],
  },
  {
    field: "priority",
    title: "What matters most to you?",
    options: [
      {
        value: "mileage" satisfies Priority,
        label: "Lowest running costs",
      },
      { value: "safety" satisfies Priority, label: "Safety first" },
      {
        value: "value" satisfies Priority,
        label: "Best value for money",
      },
      {
        value: "comfort" satisfies Priority,
        label: "Comfort & features",
      },
    ],
  },
];

export const QUIZ_RESULT_STORAGE_KEY = "cardekho-quiz-result";
export const SHORTLIST_ID_STORAGE_KEY = "cardekho-shortlist-id";

export interface QuizResultPayload {
  answers: QuizAnswers;
  results: import("@/lib/types").ScoredCar[];
}
