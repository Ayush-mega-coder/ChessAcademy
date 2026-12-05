#!/usr/bin/env node
/**
 * Builds public/opening-book.json from the Lichess chess-openings data set
 * (https://github.com/lichess-org/chess-openings, CC0 public domain).
 *
 * Every position reached along any named opening line is a "book" position.
 * Output: { names: string[], positions: { [fenKey]: nameIndex | -1 } }
 * where fenKey is the first four FEN fields and -1 means "book, but no name of its own".
 *
 *   node scripts/build-opening-book.mjs            # downloads the TSV files
 *   node scripts/build-opening-book.mjs ./tsv-dir  # uses local a.tsv … e.tsv
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Chess } from "chess.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public/opening-book.json");
const BASE = "https://raw.githubusercontent.com/lichess-org/chess-openings/master";
const localDir = process.argv[2];

const fenKey = (fen) => fen.split(" ").slice(0, 4).join(" ");

async function load(letter) {
  if (localDir) return readFileSync(join(localDir, `${letter}.tsv`), "utf8");
  const res = await fetch(`${BASE}/${letter}.tsv`);
  if (!res.ok) throw new Error(`Download failed for ${letter}.tsv: ${res.status}`);
  return res.text();
}

const rows = [];
for (const letter of ["a", "b", "c", "d", "e"]) {
  const text = await load(letter);
  for (const line of text.split("\n").slice(1)) {
    const [eco, name, pgn] = line.split("\t");
    if (eco && name && pgn) rows.push({ eco, name, pgn: pgn.trim() });
  }
}

const names = [];
const positions = {};
// Named positions first, so a line's final position keeps its own name.
for (const { eco, name, pgn } of rows) {
  const g = new Chess();
  g.loadPgn(pgn);
  const sans = g.history();
  const replay = new Chess();
  for (const san of sans) {
    replay.move(san);
    const key = fenKey(replay.fen());
    if (!(key in positions)) positions[key] = -1;
  }
  const key = fenKey(replay.fen());
  if (positions[key] === -1) {
    positions[key] = names.length;
    names.push(`${eco} ${name}`);
  }
}

writeFileSync(OUT, JSON.stringify({ names, positions }));
console.log(`Wrote ${Object.keys(positions).length} book positions, ${names.length} names → ${OUT}`);
