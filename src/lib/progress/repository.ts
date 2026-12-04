import { createDefaultProgress, normalizeProgress, type ProgressData } from "./types";

/**
 * Storage boundary for progress. v1 uses localStorage; a cloud implementation
 * (e.g. REST API keyed by user id) can implement the same interface later.
 */
export interface ProgressRepository {
  load(): ProgressData;
  save(data: ProgressData): void;
  clear(): void;
}

export const STORAGE_KEY = "64squares.progress.v1";

export class LocalStorageProgressRepository implements ProgressRepository {
  constructor(
    private readonly storage: Pick<Storage, "getItem" | "setItem" | "removeItem">,
    private readonly key: string = STORAGE_KEY,
  ) {}

  load(): ProgressData {
    try {
      const raw = this.storage.getItem(this.key);
      return raw ? normalizeProgress(JSON.parse(raw)) : createDefaultProgress();
    } catch {
      return createDefaultProgress();
    }
  }

  save(data: ProgressData): void {
    try {
      this.storage.setItem(this.key, JSON.stringify(data));
    } catch {
      // Quota exceeded or storage disabled (private mode): keep working in memory.
    }
  }

  clear(): void {
    try {
      this.storage.removeItem(this.key);
    } catch {
      /* ignore */
    }
  }
}

export class MemoryProgressRepository implements ProgressRepository {
  private data: ProgressData = createDefaultProgress();
  load() {
    return this.data;
  }
  save(data: ProgressData) {
    this.data = data;
  }
  clear() {
    this.data = createDefaultProgress();
  }
}
