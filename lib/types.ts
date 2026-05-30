export type BudgetRange =
  | "under_8"
  | "8_12"
  | "12_18"
  | "18_25"
  | "over_25"
  | "flexible";

export type BodyTypePreference =
  | "hatchback"
  | "sedan"
  | "suv"
  | "mpv"
  | "any";

export type FuelPreference = "petrol" | "diesel" | "ev" | "hybrid" | "any";

export type PrimaryUse = "city" | "highway" | "family" | "mixed";

export type Priority = "mileage" | "safety" | "value" | "comfort";

export type CarBodyType = "hatchback" | "sedan" | "suv" | "mpv";

export type CarFuel = "petrol" | "diesel" | "ev" | "hybrid";

export interface QuizAnswers {
  budgetRange: BudgetRange;
  bodyType: BodyTypePreference;
  fuel: FuelPreference;
  primaryUse: PrimaryUse;
  priority: Priority;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  variant: string;
  priceLakhs: number;
  bodyType: CarBodyType;
  fuel: CarFuel;
  mileageKmpl: number;
  safetyRating: number;
  seats: number;
  features: string[];
  reviewScore: number;
  reviewSummary: string;
}

export interface ScoreComponent {
  points: number;
  reason?: string;
}

export interface ScoredCar extends Car {
  matchScore: number;
  reasons: string[];
}

export interface ShortlistRow {
  id: string;
  sessionId: string;
  answers: QuizAnswers;
  results: ScoredCar[];
  createdAt: string;
}
