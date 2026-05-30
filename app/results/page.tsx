"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { CarCard } from "@/components/CarCard";
import { Button } from "@/components/ui/button";
import {
  QUIZ_RESULT_STORAGE_KEY,
  SHORTLIST_ID_STORAGE_KEY,
  type QuizResultPayload,
} from "@/lib/quiz-questions";
import { getOrCreateSessionId } from "@/lib/session";

type CopyTarget = "link" | "id";

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get("id");

  const [payload, setPayload] = useState<QuizResultPayload | null>(null);
  const [shortlistId, setShortlistId] = useState<string | null>(idFromUrl);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const savePromiseRef = useRef<Promise<string | null> | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function saveShortlist(parsed: QuizResultPayload): Promise<string | null> {
      const cachedId = sessionStorage.getItem(SHORTLIST_ID_STORAGE_KEY);
      if (cachedId) {
        return cachedId;
      }

      if (!savePromiseRef.current) {
        savePromiseRef.current = (async () => {
          const sessionId = getOrCreateSessionId();
          const res = await fetch("/api/shortlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId,
              answers: parsed.answers,
              results: parsed.results,
            }),
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.error ?? "Could not save shortlist.");
          }

          sessionStorage.setItem(SHORTLIST_ID_STORAGE_KEY, data.id);
          return data.id as string;
        })();
      }

      return savePromiseRef.current;
    }

    async function load() {
      if (idFromUrl) {
        try {
          const res = await fetch(`/api/shortlist/${idFromUrl}`);
          const data = await res.json();

          if (!res.ok) {
            if (!cancelled) {
              setLoadError(data.error ?? "Shortlist not found.");
            }
            return;
          }

          if (!cancelled) {
            setPayload({ answers: data.answers, results: data.results });
            setShortlistId(data.id);
          }
        } catch {
          if (!cancelled) {
            setLoadError("Could not load this shortlist.");
          }
        } finally {
          if (!cancelled) {
            setReady(true);
          }
        }
        return;
      }

      try {
        const raw = sessionStorage.getItem(QUIZ_RESULT_STORAGE_KEY);
        if (!raw) {
          return;
        }

        const parsed = JSON.parse(raw) as QuizResultPayload;
        if (!cancelled) {
          setPayload(parsed);
          setSaveState("saving");
        }

        const id = await saveShortlist(parsed);

        if (!cancelled) {
          setShortlistId(id);
          setSaveState("saved");
          router.replace(`/results?id=${id}`, { scroll: false });
        }
      } catch (error) {
        if (!cancelled) {
          setSaveState("error");
          setSaveError(
            error instanceof Error
              ? error.message
              : "Could not save shortlist."
          );
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [idFromUrl, router]);

  async function handleCopy(target: CopyTarget) {
    if (!shortlistId) {
      return;
    }

    const text =
      target === "id"
        ? shortlistId
        : `${window.location.origin}/results?id=${shortlistId}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(target);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-muted-foreground">
        Loading your shortlist…
      </div>
    );
  }

  if (loadError || !payload?.results?.length) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">
          {loadError ? "Shortlist unavailable" : "No results yet"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {loadError ??
            "Complete the quiz first to see your car shortlist."}
        </p>
        <Button render={<Link href="/quiz" />}>Take the quiz</Button>
      </div>
    );
  }

  const sharePath = shortlistId ? `/results?id=${shortlistId}` : null;

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 px-4 py-8 sm:py-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Your shortlist
        </h1>
        <p className="text-sm text-muted-foreground">
          {payload.results.length} cars ranked by how well they match your
          answers.
        </p>
      </header>

      {saveState === "saving" && (
        <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Saving shortlist…
        </p>
      )}

      {saveState === "saved" && shortlistId && (
        <div className="rounded-lg border bg-muted/40 px-4 py-3 text-sm">
          <p className="font-medium">Shortlist saved</p>
          <p className="mt-2 text-muted-foreground">ID</p>
          <p className="mt-0.5 break-all font-mono text-xs">{shortlistId}</p>
          <p className="mt-3 text-muted-foreground">Share link</p>
          <p className="mt-0.5 break-all">
            <Link href={sharePath!} className="underline">
              {sharePath}
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleCopy("id")}
            >
              {copied === "id" ? "Copied ID" : "Copy ID"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleCopy("link")}
            >
              {copied === "link" ? "Copied link" : "Copy link"}
            </Button>
          </div>
        </div>
      )}

      {saveState === "error" && saveError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {saveError}
        </p>
      )}

      <ul className="space-y-4">
        {payload.results.map((car, index) => (
          <li key={car.id}>
            <CarCard car={car} rank={index + 1} />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3 pb-8">
        <Button render={<Link href="/quiz" />} variant="outline">
          Retake quiz
        </Button>
        <Button render={<Link href="/" />} variant="ghost">
          Back to home
        </Button>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-muted-foreground">
          Loading your shortlist…
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
