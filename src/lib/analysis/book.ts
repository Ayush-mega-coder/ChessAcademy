/**
 * Opening book built from the Lichess chess-openings data set (CC0).
 * Loaded lazily from /opening-book.json (see scripts/build-opening-book.mjs).
 */

export interface OpeningBook {
  /** null when the position is not in the book; "" when it is book but has no name of its own. */
  lookup(fen: string): string | null;
}

interface BookFile {
  names: string[];
  positions: Record<string, number>;
}

export const fenKey = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

export function makeBook(data: BookFile): OpeningBook {
  return {
    lookup(fen) {
      const idx = data.positions[fenKey(fen)];
      if (idx === undefined) return null;
      return idx >= 0 ? data.names[idx] : "";
    },
  };
}

let pending: Promise<OpeningBook> | null = null;

export function loadBook(): Promise<OpeningBook> {
  pending ??= fetch("/opening-book.json")
    .then((r) => {
      if (!r.ok) throw new Error(`Opening book unavailable (${r.status})`);
      return r.json() as Promise<BookFile>;
    })
    .then(makeBook)
    .catch((e) => {
      pending = null;
      throw e;
    });
  return pending;
}

export const EMPTY_BOOK: OpeningBook = { lookup: () => null };
