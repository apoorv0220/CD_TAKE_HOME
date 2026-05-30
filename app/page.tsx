import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-10 px-4 py-16">
      <div className="space-y-4">
        <p className="text-sm font-medium text-muted-foreground">
          Car buying made simpler
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Not sure which car to buy?
        </h1>
        <p className="text-muted-foreground">
          Answer five quick questions about budget, body type, fuel, and how
          you&apos;ll use the car. Get a ranked shortlist with clear reasons
          for each match.
        </p>
      </div>

      <Button render={<Link href="/quiz" />} size="lg" className="w-full sm:w-auto">
        Find my cars
      </Button>
    </div>
  );
}
