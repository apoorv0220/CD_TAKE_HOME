import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

import type { QuizAnswers, ScoredCar, ShortlistRow } from "@/lib/types";

const isVercel = !!process.env.VERCEL;

const memoryStore = new Map<string, ShortlistRow>();

let sqlite: Database.Database | null = null;

function getSqlite(): Database.Database {
  if (!sqlite) {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    sqlite = new Database(path.join(dataDir, "app.db"));
  }
  return sqlite;
}

export function initDb(): void {
  if (isVercel) {
    return;
  }

  getSqlite().exec(`
    CREATE TABLE IF NOT EXISTS shortlists (
      id TEXT PRIMARY KEY,
      sessionId TEXT NOT NULL,
      answers TEXT NOT NULL,
      results TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_shortlists_session ON shortlists(sessionId);
  `);
}

export function saveShortlist(
  row: Omit<ShortlistRow, "createdAt"> & { createdAt?: string }
): ShortlistRow {
  const createdAt = row.createdAt ?? new Date().toISOString();
  const full: ShortlistRow = { ...row, createdAt };

  if (isVercel) {
    memoryStore.set(full.id, full);
    return full;
  }

  getSqlite()
    .prepare(
      `INSERT INTO shortlists (id, sessionId, answers, results, createdAt)
       VALUES (@id, @sessionId, @answers, @results, @createdAt)`
    )
    .run({
      id: full.id,
      sessionId: full.sessionId,
      answers: JSON.stringify(full.answers),
      results: JSON.stringify(full.results),
      createdAt: full.createdAt,
    });

  return full;
}

export function getShortlist(id: string): ShortlistRow | null {
  if (isVercel) {
    return memoryStore.get(id) ?? null;
  }

  const row = getSqlite()
    .prepare(
      `SELECT id, sessionId, answers, results, createdAt
       FROM shortlists WHERE id = ?`
    )
    .get(id) as
    | {
        id: string;
        sessionId: string;
        answers: string;
        results: string;
        createdAt: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    sessionId: row.sessionId,
    answers: JSON.parse(row.answers) as QuizAnswers,
    results: JSON.parse(row.results) as ScoredCar[],
    createdAt: row.createdAt,
  };
}

initDb();
