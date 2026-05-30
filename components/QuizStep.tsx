import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { QuizOption } from "@/lib/quiz-questions";

interface QuizStepProps {
  title: string;
  options: QuizOption[];
  selected: string | undefined;
  onSelect: (value: string) => void;
  name: string;
}

export function QuizStep({
  title,
  options,
  selected,
  onSelect,
  name,
}: QuizStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3" role="radiogroup" aria-label={title}>
          {options.map((option) => {
            const id = `${name}-${option.value}`;
            const isSelected = selected === option.value;

            return (
              <label key={option.value} htmlFor={id} className="block">
                <Card
                  size="sm"
                  className={cn(
                    "cursor-pointer py-0",
                    isSelected
                      ? "bg-primary/5 ring-primary"
                      : "hover:bg-muted/50"
                  )}
                >
                  <CardContent className="flex min-h-11 items-center gap-3 py-3">
                    <input
                      id={id}
                      type="radio"
                      name={name}
                      value={option.value}
                      checked={isSelected}
                      onChange={() => onSelect(option.value)}
                      className="size-4 shrink-0 accent-primary"
                    />
                    <span className="text-sm font-medium leading-snug">
                      {option.label}
                    </span>
                  </CardContent>
                </Card>
              </label>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
