// Network-neutral banner ad tags, read at build time from environment
// variables (set them in the Netlify site settings). A placement with no
// tag renders nothing, so ads stay off until a tag is configured.

export type BannerPlacement = "leaderboard" | "sidebar" | "inline";

export type BannerTags = Partial<Record<BannerPlacement, string>>;

export const BANNER_TAG_ENV_KEYS: Record<BannerPlacement, string> = {
  leaderboard: "BANNER_TAG_LEADERBOARD",
  sidebar: "BANNER_TAG_SIDEBAR",
  inline: "BANNER_TAG_INLINE",
};

export const BANNER_SIZES: Record<
  BannerPlacement,
  { width: number; height: number }
> = {
  leaderboard: { width: 728, height: 90 },
  sidebar: { width: 300, height: 250 },
  inline: { width: 300, height: 250 },
};

// Vite and Astro replace env values by their full static name, so each key is
// read explicitly rather than looked up dynamically on import.meta.env.
const BUILD_ENV: Record<string, unknown> = {
  BANNER_TAG_LEADERBOARD: import.meta.env.BANNER_TAG_LEADERBOARD,
  BANNER_TAG_SIDEBAR: import.meta.env.BANNER_TAG_SIDEBAR,
  BANNER_TAG_INLINE: import.meta.env.BANNER_TAG_INLINE,
};

export function getBannerTags(env: Record<string, unknown> = BUILD_ENV): BannerTags {
  const tags: BannerTags = {};
  for (const [placement, key] of Object.entries(BANNER_TAG_ENV_KEYS)) {
    const value = env[key];
    if (typeof value === "string" && value.trim() !== "") {
      tags[placement as BannerPlacement] = value.trim();
    }
  }
  return tags;
}

// Wraps a provider's tag in a minimal document for an iframe srcdoc.
// Links open in a new tab because the sandbox blocks top navigation.
// The frame has an opaque origin: tags that need cookies, storage or access
// to the parent page will not serve. Use absolute URLs in tags.
export function buildBannerDocument(tag: string): string {
  return [
    "<!doctype html>",
    '<html lang="en"><head><meta charset="utf-8"><base target="_blank">',
    "<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}",
    "body{display:flex;align-items:center;justify-content:center;min-height:100vh}</style>",
    `</head><body>${tag}</body></html>`,
  ].join("");
}
