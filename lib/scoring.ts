import type {
  BodyTypePreference,
  BudgetRange,
  Car,
  FuelPreference,
  Priority,
  PrimaryUse,
  QuizAnswers,
  ScoreComponent,
  ScoredCar,
} from "@/lib/types";


const BUDGET_RANGES: Record<
  Exclude<BudgetRange, "flexible">,
  { min: number; max: number }
> = {
  under_8: { min: 0, max: 8 },
  "8_12": { min: 8, max: 12 },
  "12_18": { min: 12, max: 18 },
  "18_25": { min: 18, max: 25 },
  over_25: { min: 25, max: 999 },
};


/** Seed EVs use mileageKmpl 0; treat as competitive for mileage-based rules. */
function effectiveMileage(car: Car): number {
  if (car.fuel === "ev") {
    return 22;
  }
  return car.mileageKmpl;
}


function normalize(value: number, min: number, max: number): number {
  if (max === min) {
    return 10;
  }
  return ((value - min) / (max - min)) * 20;
}


export function scoreBudget(
  priceLakhs: number,
  budgetRange: BudgetRange
): ScoreComponent {
  if (budgetRange === "flexible") {
    return { points: 20, reason: "Flexible budget — open to options" };
  }


  const { min, max } = BUDGET_RANGES[budgetRange];
  if (priceLakhs >= min && priceLakhs < max) {
    return { points: 30, reason: "Within your budget" };
  }


  const tenPctAbove = max * 1.1;
  const tenPctBelow = min * 0.9;


  if (priceLakhs > max && priceLakhs <= tenPctAbove) {
    return { points: 12, reason: "Slightly above budget" };
  }


  if (min > 0 && priceLakhs < min && priceLakhs >= tenPctBelow) {
    return { points: 22, reason: "Under budget — room to upgrade" };
  }


  if (budgetRange === "under_8" && priceLakhs < min) {
    return { points: 22, reason: "Under budget — room to upgrade" };
  }


  return { points: 0, reason: "Outside budget" };
}


export function scoreBodyType(
  carBody: Car["bodyType"],
  userBody: BodyTypePreference
): ScoreComponent {
  if (userBody === "any") {
    return { points: 12, reason: "Open to any body type" };
  }
  if (carBody === userBody) {
    return { points: 20, reason: `Matches your ${userBody} preference` };
  }
  return { points: 0 };
}


export function scoreFuel(
  carFuel: Car["fuel"],
  userFuel: FuelPreference
): ScoreComponent {
  if (userFuel === "any") {
    return { points: 10, reason: "Open to any fuel type" };
  }
  if (carFuel === userFuel) {
    return { points: 15, reason: `Matches your ${userFuel} preference` };
  }
  return { points: 0 };
}


export function scorePrimaryUse(
  car: Car,
  primaryUse: PrimaryUse
): ScoreComponent {
  const kmpl = effectiveMileage(car);


  switch (primaryUse) {
    case "city": {
      const cityFriendly = kmpl >= 18 || car.bodyType === "hatchback";
      if (cityFriendly) {
        return {
          points: 15,
          reason: "City-friendly mileage and compact size",
        };
    }
      return {
        points: 8,
        reason: "Usable for city driving",
      };
    }
    case "highway": {
      const highwayReady = kmpl >= 15 && car.safetyRating >= 4;
      if (highwayReady) {
        return {
          points: 15,
          reason: "Strong highway mileage and safety",
        };
    }
      return {
        points: 8,
        reason: "Decent for occasional highway trips",
      };
    }
    case "family": {
      if (car.bodyType === "suv" || car.bodyType === "mpv" || car.seats >= 7) {
        return {
          points: 15,
          reason: "Spacious for family and school runs",
        };
    }
      if (car.seats >= 5) {
        return {
          points: 10,
          reason: "Adequate seating for small families",
        };
    }
      return { points: 5, reason: "Compact but workable for families" };
}
    case "mixed": {
      let points = 12;
      let reason = "Balanced for mixed daily use";
      const balancedMileage = kmpl >= 15 && kmpl <= 20;
      if (balancedMileage && car.safetyRating >= 4) {
        points += 3;
        reason = "Well-balanced mileage and safety for mixed use";
      }
      return { points, reason };
    }
    default:
      return { points: 0 };
}
}


function priorityMetric(car: Car, priority: Priority): number {
  switch (priority) {
    case "mileage":
      return effectiveMileage(car);
    case "safety":
      return car.safetyRating;
    case "value":
      return (car.safetyRating + car.reviewScore) / car.priceLakhs;
    case "comfort":
      return car.features.length;
    default:
      return 0;
  }
}


function priorityReason(priority: Priority, car: Car): string {
  switch (priority) {
    case "mileage":
      return car.fuel === "ev"
        ? "Electric — low running costs"
        : `Strong mileage at ${car.mileageKmpl} kmpl`;
    case "safety":
      return `Safety rating ${car.safetyRating}/5`;
    case "value":
      return "Strong safety and reviews for the price";
    case "comfort":
      return `${car.features.length} comfort & convenience features`;
    default:
      return "";
  }
}


export function scorePriority(
  car: Car,
  priority: Priority,
  candidateCars: Car[]
): ScoreComponent {
  const values = candidateCars.map((c) => priorityMetric(c, priority));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const metric = priorityMetric(car, priority);
  const points = Math.round(normalize(metric, min, max));
  return {
    points,
    reason: priorityReason(priority, car),
  };
}


interface InternalScore {
  car: Car;
  matchScore: number;
  components: {
    budget: ScoreComponent;
    body: ScoreComponent;
    fuel: ScoreComponent;
    use: ScoreComponent;
    priority: ScoreComponent;
  };
}


function pickReasons(components: InternalScore["components"]): string[] {
  const entries = [
    { key: "budget", ...components.budget },
    { key: "body", ...components.body },
    { key: "fuel", ...components.fuel },
    { key: "use", ...components.use },
    { key: "priority", ...components.priority },
  ]
    .filter((e) => e.reason && e.points > 0)
    .sort((a, b) => b.points - a.points);


  const reasons: string[] = [];
  const budget = components.budget;
  if (budget.reason && budget.points >= 12 && !reasons.includes(budget.reason)) {
    reasons.push(budget.reason);
  }


  for (const e of entries) {
    if (e.reason && reasons.length < 4 && !reasons.includes(e.reason)) {
      reasons.push(e.reason);
    }
}


  if (components.priority.points >= 12 && components.priority.reason) {
    if (!reasons.includes(components.priority.reason)) {
      if (reasons.length >= 4) {
        reasons.pop();
      }
      reasons.push(components.priority.reason);
    }
}


  while (reasons.length < 2) {
    const next = entries.find((e) => e.reason && !reasons.includes(e.reason));
    if (!next?.reason) {
      break;
    }
    reasons.push(next.reason);
}


  return reasons.slice(0, 4);
}


export function scoreCars(answers: QuizAnswers, cars: Car[]): ScoredCar[] {
  const partial = cars.map((car) => ({
    car,
    budget: scoreBudget(car.priceLakhs, answers.budgetRange),
    body: scoreBodyType(car.bodyType, answers.bodyType),
    fuel: scoreFuel(car.fuel, answers.fuel),
    use: scorePrimaryUse(car, answers.primaryUse),
  }));


  const inBudgetCars = partial
    .filter((p) => p.budget.points > 0)
    .map((p) => p.car);
  const candidateCars =
    inBudgetCars.length >= 3 ? inBudgetCars : cars.map((c) => c);


  const scored: InternalScore[] = partial.map((p) => {
    const priority = scorePriority(p.car, answers.priority, candidateCars);
    const raw =
      p.budget.points +
      p.body.points +
      p.fuel.points +
      p.use.points +
      priority.points;
    return {
      car: p.car,
      matchScore: Math.min(100, raw),
      components: {
        budget: p.budget,
        body: p.body,
        fuel: p.fuel,
        use: p.use,
        priority,
      },
    };
});


  scored.sort((a, b) => b.matchScore - a.matchScore);


  const inBudget = scored.filter((s) => s.components.budget.points > 0);
  const pool = inBudget.length >= 3 ? inBudget : scored;


  return pool.slice(0, 5).map((s) => ({
    ...s.car,
    matchScore: s.matchScore,
    reasons: pickReasons(s.components),
  }));
}