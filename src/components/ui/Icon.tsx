const PATHS: Record<string, string> = {
  spark: "M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7L12 2z",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  crown: "M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z",
  flame: "M12 2c1 3.5-1.5 5.2-1.5 8 0 1.3.8 2.3 2 2.3 1.4 0 2.1-1.2 1.8-3.1 2.4 1.6 3.7 4 3.7 6.3A6 6 0 0 1 6 15.5C6 10.7 10.6 8 12 2Z",
  book: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5v-16zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-3",
  trophy: "M7 3h10v4a5 5 0 0 1-10 0V3zm-4 1h4v3a3 3 0 0 1-4-3zm14 0h4a3 3 0 0 1-4 3V4zM10 14h4v3h3v3H7v-3h3v-3z",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9L12 2.5z",
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4 6l-2.5 5.5L8 16l2.5-5.5L16 8z",
  puzzle: "M10 3a2 2 0 0 1 4 0v2h4a1 1 0 0 1 1 1v4h-2a2 2 0 0 0 0 4h2v4a1 1 0 0 1-1 1h-4v-2a2 2 0 0 0-4 0v2H6a1 1 0 0 1-1-1v-4h2a2 2 0 0 0 0-4H5V6a1 1 0 0 1 1-1h4V3z",
  chart: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  check: "M5 12.5l4.5 4.5L19 7.5",
  lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z",
  arrow: "M5 12h14m-6-6l6 6-6 6",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  flag: "M5 21V4m0 0h11l-2 4 2 4H5",
  play: "M8 5v14l11-7L8 5z",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z",
  users: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M15 3.1a3.5 3.5 0 0 1 0 6.8",
  home: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5",
  share: "M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3L20.5 20.5",
  undo: "M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  knight: "M8 21h10v-2c0-4-1-7-3-9l1-4-3 1-2-3-1 4c-3 2-5 5-5 7l3 1 2-2c1 1 1 2-2 5v2z",
};

const STROKED = new Set(["book", "chart", "check", "lock", "arrow", "target", "flag", "users", "home", "share", "clock", "undo", "search"]);

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof PATHS | string; className?: string }) {
  const d = PATHS[name] ?? PATHS.spark;
  const stroked = STROKED.has(name);
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={stroked ? "none" : "currentColor"}
      stroke={stroked ? "currentColor" : "none"}
      strokeWidth={stroked ? 1.8 : 0}
      strokeLinecap="round"
      strokeLinejoin="round"
      fillRule="evenodd"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
