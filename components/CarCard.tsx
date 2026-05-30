import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ScoredCar } from "@/lib/types";

interface CarCardProps {
  car: ScoredCar;
  rank: number;
}

function formatFuel(fuel: string): string {
  if (fuel === "ev") return "Electric";
  return fuel.charAt(0).toUpperCase() + fuel.slice(1);
}

export function CarCard({ car, rank }: CarCardProps) {
  const mileageLabel =
    car.fuel === "ev"
      ? "Electric"
      : `${car.mileageKmpl} kmpl`;

  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-medium text-muted-foreground">
          #{rank} match
        </p>
        <CardTitle>
          {car.make} {car.model}
        </CardTitle>
        <CardDescription>
          {car.variant} · ₹{car.priceLakhs} lakh · {car.bodyType} ·{" "}
          {formatFuel(car.fuel)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
            {car.matchScore}% match
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            {mileageLabel}
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            Safety {car.safetyRating}/5
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            {car.seats} seats
          </span>
        </div>

        <ul className="list-inside list-disc space-y-1 text-sm">
          {car.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {car.reviewSummary}
        </p>
      </CardContent>
    </Card>
  );
}
