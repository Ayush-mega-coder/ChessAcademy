import {
  applyEndgameResult,
  applyGameResult,
  applyLessonResult,
  applyPuzzleResult,
  applyRushResult,
  type EndgameResultInput,
  type GameResultInput,
  type LessonResultInput,
  type PuzzleResultInput,
  type ReducerResult,
  type RushResultInput,
} from "./reducers";
import { LocalStorageProgressRepository, MemoryProgressRepository, STORAGE_KEY, type ProgressRepository } from "./repository";
import { createDefaultProgress, type ProgressData } from "./types";

export interface ProgressSnapshot {
  progress: ProgressData;
  /** False during SSR / first client render, true once local data is loaded. */
  hydrated: boolean;
}

const SERVER_SNAPSHOT: ProgressSnapshot = { progress: createDefaultProgress(), hydrated: false };

let repository: ProgressRepository | null = null;
let snapshot: ProgressSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function repo(): ProgressRepository {
  if (!repository) {
    repository =
      typeof window !== "undefined" && window.localStorage
        ? new LocalStorageProgressRepository(window.localStorage)
        : new MemoryProgressRepository();
  }
  return repository;
}

/** Swap the persistence layer (e.g. a cloud repository after sign-in). */
export function setProgressRepository(next: ProgressRepository) {
  repository = next;
  snapshot = { progress: next.load(), hydrated: true };
  emit();
}

function emit() {
  for (const l of listeners) l();
}

export function getSnapshot(): ProgressSnapshot {
  if (!snapshot.hydrated && typeof window !== "undefined") {
    snapshot = { progress: repo().load(), hydrated: true };
  }
  return snapshot;
}

export function getServerSnapshot(): ProgressSnapshot {
  return SERVER_SNAPSHOT;
}

function onStorage(e: StorageEvent) {
  if (e.key === STORAGE_KEY) {
    snapshot = { progress: repo().load(), hydrated: true };
    emit();
  }
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

function commit(result: ReducerResult): ReducerResult {
  snapshot = { progress: result.data, hydrated: true };
  repo().save(result.data);
  emit();
  return result;
}

export const progressActions = {
  recordPuzzle(input: PuzzleResultInput): ReducerResult {
    return commit(applyPuzzleResult(getSnapshot().progress, input));
  },
  recordLesson(input: LessonResultInput): ReducerResult {
    return commit(applyLessonResult(getSnapshot().progress, input));
  },
  recordRush(input: RushResultInput): ReducerResult {
    return commit(applyRushResult(getSnapshot().progress, input));
  },
  recordEndgame(input: EndgameResultInput): ReducerResult {
    return commit(applyEndgameResult(getSnapshot().progress, input));
  },
  recordGame(input: GameResultInput): ReducerResult {
    return commit(applyGameResult(getSnapshot().progress, input));
  },
  /** Links (or unlinks, with null) a Chess.com / Lichess account and stores its latest rating. */
  setLinked(linked: ProgressData["linked"]) {
    const progress = { ...getSnapshot().progress, linked };
    snapshot = { progress, hydrated: true };
    repo().save(progress);
    emit();
  },
  reset() {
    repo().clear();
    snapshot = { progress: createDefaultProgress(), hydrated: true };
    emit();
  },
};
