"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ProgressBar } from "@/components/ProgressBar";
import { QuizStep } from "@/components/QuizStep";
import { Button } from "@/components/ui/button";
import {
  QUIZ_QUESTIONS,
  QUIZ_RESULT_STORAGE_KEY,
  SHORTLIST_ID_STORAGE_KEY,
  type QuizResultPayload,
} from "@/lib/quiz-questions";
import type { QuizAnswers } from "@/lib/types";

export default function QuizPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sessionStorage.removeItem(SHORTLIST_ID_STORAGE_KEY);
  }, []);

  const question = QUIZ_QUESTIONS[step];
  const selected = answers[question.field];
  const isLastStep = step === QUIZ_QUESTIONS.length - 1;

  function handleSelect(value: string) {
    setAnswers((prev) => ({
      ...prev,
      [question.field]: value as QuizAnswers[typeof question.field],
    }));
    setError(null);
  }

  function handleBack() {
    if (step > 0) {
      setStep((s) => s - 1);
      setError(null);
    }
  }

  async function handleNext() {
    if (!selected) {
      setError("Please select an option to continue.");
      return;
    }

    if (!isLastStep) {
      setStep((s) => s + 1);
      return;
    }

    const payload = answers as QuizAnswers;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      const stored: QuizResultPayload = {
        answers: payload,
        results: data.results,
      };
      sessionStorage.setItem(
        QUIZ_RESULT_STORAGE_KEY,
        JSON.stringify(stored)
      );
      router.push("/results");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 px-4 py-8 sm:py-10">
      <header className="space-y-4">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to home
        </Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Find your shortlist
          </h1>
          <p className="text-sm text-muted-foreground">
            Answer 5 quick questions — we&apos;ll rank the best matches.
          </p>
        </div>
        <ProgressBar step={step} />
      </header>

      <QuizStep
        title={question.title}
        options={question.options}
        selected={selected}
        onSelect={handleSelect}
        name={question.field}
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="mt-auto flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={step === 0 || loading}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={handleNext}
          disabled={loading}
          className="flex-1"
        >
          {loading ? "Finding cars…" : isLastStep ? "See my cars" : "Next"}
        </Button>
      </div>
    </div>
  );
}
