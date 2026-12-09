// Buy Me a Coffee page for the site.
// Set NEXT_PUBLIC_BMC_USERNAME (e.g. on Vercel) to your buymeacoffee.com username,
// or change the fallback below. NEXT_PUBLIC_* values are inlined at build time,
// so the variable must be read literally.
const FALLBACK_USERNAME = "64squareschess";

export const BMC_USERNAME = (process.env.NEXT_PUBLIC_BMC_USERNAME || FALLBACK_USERNAME).trim().replace(/^@/, "");

/** Link to the Buy Me a Coffee page, or null when no username is set (buttons are hidden). */
export const BMC_URL = BMC_USERNAME ? `https://buymeacoffee.com/${encodeURIComponent(BMC_USERNAME)}` : null;
