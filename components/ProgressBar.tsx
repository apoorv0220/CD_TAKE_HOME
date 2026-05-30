import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";

interface ProgressBarProps {
  step: number;
  totalSteps?: number;
}

export function ProgressBar({ step, totalSteps = 5 }: ProgressBarProps) {
  const current = step + 1;
  const value = (current / totalSteps) * 100;

  return (
    <Progress value={value} className="w-full flex-col items-stretch gap-2">
      <div className="flex w-full items-center justify-between">
        <ProgressLabel>
          Question {current} of {totalSteps}
        </ProgressLabel>
        <ProgressValue />
      </div>
    </Progress>
  );
}
