#!/usr/bin/env node
// OshudhScan premium theme migration codemod.
// Rewrites hardcoded Tailwind palette utilities (red-600, blue-50, teal-700 …)
// into the theme-adaptive semantic tokens defined in globals.css
// (bg-error, bg-info-soft, text-teal-strong …) so every component adapts to
// Light / Dark mode automatically. Phrase rules run first (they pair a solid
// status background with its label colour), then per-class-token rules.
// NO business logic, markup structure or class order is touched otherwise.

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const RX_DIR = "src/components/rx";
const EXTRA_FILES = ["src/components/ui/toast.tsx"];
const EXCLUDE = new Set(["PrescriptionPaper.tsx", "theme-toggle.tsx"]);

// ── phrase rules: matched against the whole class string, longest first ────
const PHRASES = [
  ["bg-teal-600 text-white", "bg-teal text-teal-fg"],
  ["bg-sky-600 text-white", "bg-info text-info-fg"],
  ["bg-green-700 text-white", "bg-success text-success-fg"],
  ["bg-green-600 text-white", "bg-success text-success-fg"],
  ["bg-orange-500 text-white", "bg-warning text-warning-fg"],
  ["bg-amber-500 text-white", "bg-warning text-warning-fg"],
  ["bg-amber-400 text-white", "bg-warning text-warning-fg"],
  ["bg-red-700 text-white", "bg-error text-error-fg"],
  ["bg-red-600 text-white", "bg-error text-error-fg"],
  ["bg-violet-600 text-white", "bg-primary text-primary-foreground"],
  ["bg-blue-600 text-white", "bg-primary text-primary-foreground"],
  ["bg-slate-500 text-white", "bg-neutral-chip text-white"],
  ["bg-slate-400 text-white", "bg-neutral-chip text-white"],
  ["bg-white text-blue-600", "bg-card text-primary"],
  ["bg-white p-3", "bg-card p-3"],
  ["bg-white/70", "bg-card/70"],
  ["border-slate-900/15", "border-border"],
  ["border-slate-900/10", "border-border"],
  ["from-blue-600 to-[#14213D]", "from-primary to-brand-deep"],
];

// ── per-token rules: base class → replacement (opacity suffix preserved) ──
// KEY: exact utility base WITHOUT variant prefix and /opacity.
const TOKENS = new Map(Object.entries({
  // amber → warning family
  "bg-amber-50": "bg-warning-soft",
  "bg-amber-100": "bg-warning-soft",
  "bg-amber-400": "bg-warning",
  "bg-amber-500": "bg-warning",
  "bg-amber-950": "bg-warning",
  "border-amber-200": "border-warning-line",
  "border-amber-300": "border-warning-line",
  "border-amber-400": "border-warning",
  "ring-amber-200": "ring-warning-line",
  "text-amber-400": "text-warning",
  "fill-amber-400": "fill-warning",
  "text-amber-600": "text-warning",
  "text-amber-700": "text-warning",
  "text-amber-800": "text-warning",
  "text-amber-900": "text-warning",
  "text-amber-950": "text-warning",
  "from-amber-50": "from-warning-soft",
  "from-amber-100": "from-warning-soft",
  "hover:bg-amber-100": "hover:bg-warning-soft",

  // blue → primary (accents/links/solids) or info (soft panels/body text)
  "bg-blue-50": "bg-info-soft",
  "bg-blue-100": "bg-primary-soft",
  "bg-blue-500": "bg-primary",
  "bg-blue-600": "bg-primary",
  "bg-blue-950": "bg-info",
  "border-blue-200": "border-info-line",
  "border-blue-300": "border-info-line",
  "border-blue-500": "border-primary",
  "border-blue-600": "border-primary",
  "ring-blue-100": "ring-primary-line/70",
  "ring-blue-200": "ring-primary-line",
  "text-blue-600": "text-primary",
  "text-blue-700": "text-primary",
  "text-blue-800": "text-info-fg",
  "text-blue-900": "text-info-fg",
  "text-blue-950": "text-info-fg",
  "from-blue-50": "from-primary-soft",
  "from-blue-100": "from-primary-soft",
  "from-blue-400": "from-primary/60",
  "to-blue-50": "to-primary-soft",
  "to-blue-100": "to-primary-soft",
  "accent-blue-600": "accent-primary",

  // green → success family
  "bg-green-50": "bg-success-soft",
  "bg-green-600": "bg-success",
  "bg-green-700": "bg-success",
  "bg-green-950": "bg-success",
  "border-green-200": "border-success-line",
  "border-green-300": "border-success-line",
  "text-green-600": "text-success",
  "text-green-700": "text-success",
  "text-green-800": "text-success",
  "text-green-900": "text-success",

  // red/orange → error family
  "bg-red-50": "bg-error-soft",
  "bg-red-600": "bg-error",
  "bg-red-700": "bg-error",
  "bg-red-950": "bg-error",
  "border-red-200": "border-error-line",
  "border-red-300": "border-error-line",
  "border-red-400": "border-error",
  "ring-red-100": "ring-error-line/70",
  "text-red-600": "text-error",
  "text-red-700": "text-error",
  "text-red-800": "text-error",
  "text-red-900": "text-error",
  "hover:bg-red-50": "hover:bg-error-soft",
  "hover:bg-red-700": "hover:bg-error/90",

  // sky (outside the prescription paper) → info family
  "bg-sky-600": "bg-info",
  "text-sky-600": "text-info",
  "text-sky-700": "text-info",

  // slate → neutral surface/text tokens (dark-banner shades are NOT mapped)
  "bg-slate-50": "bg-muted/60",
  "bg-slate-100": "bg-muted",
  "bg-slate-400": "bg-neutral-chip",
  "bg-slate-500": "bg-neutral-chip",
  "border-slate-200": "border-border",
  "border-slate-300": "border-input",
  "text-slate-500": "text-muted-foreground",
  "text-slate-600": "text-muted-foreground",
  "text-slate-900": "text-foreground",

  // teal → accent family (teal-300/400 rings stay: only on always-dark panels)
  "bg-teal-50": "bg-teal-soft",
  "bg-teal-400": "bg-teal",
  "bg-teal-500": "bg-teal",
  "bg-teal-600": "bg-teal",
  "border-teal-200": "border-teal-line",
  "border-teal-300": "border-teal-line",
  "text-teal-600": "text-teal",
  "text-teal-700": "text-teal-strong",
  "text-teal-800": "text-teal-strong",
  "text-teal-900": "text-teal-strong",
  "text-teal-950": "text-teal-strong",
  "from-teal-50": "from-teal-soft",
  "hover:border-teal-300": "hover:border-teal-line",
  "hover:bg-teal-50": "hover:bg-teal-soft",

  // violet → primary
  "bg-violet-600": "bg-primary",
}));

// classes that must survive untouched (always-dark panels, scrims, dots on chips)
const KEEP = new Set([
  "bg-slate-900", "bg-slate-950", // scrims / dark KPI tiles (used with /40 opacity)
  "text-slate-300", "text-slate-400", "text-slate-50",
  "text-teal-300", "ring-teal-300", "ring-teal-400",
  "border-amber-900", "border-sky-900",
  "bg-white", // handled by phrase rules where needed
]);

const files = [
  ...readdirSync(RX_DIR).filter((f) => f.endsWith(".tsx") && !EXCLUDE.has(f)).map((f) => join(RX_DIR, f)),
  ...EXTRA_FILES,
];

let totalTokens = 0;
let totalPhrases = 0;
const changed = [];

for (const file of files) {
  const src = readFileSync(file, "utf8");
  let out = src;

  // 1) phrase pass
  for (const [from, to] of PHRASES) {
    while (out.includes(from)) {
      out = out.replace(from, to);
      totalPhrases++;
    }
  }

  // 2) token pass — split class-looking tokens, transform via TOKENS map
  out = out.replace(/[^\s"'`{}]+/g, (token) => {
    // strip trailing /opacity
    const m = token.match(/^((?:[a-zA-Z0-9\-\[\]\.]+:)*)((?:bg|text|border|ring|fill|from|to|via|accent|stroke|placeholder)-[a-zA-Z]+-\d{2,3}|accent-[a-zA-Z]+-\d{2,3})(\/\d{1,3})?$/);
    if (!m) return token;
    const [, prefix, base, opacity = ""] = m;
    if (KEEP.has(base)) return token;
    const mapped = TOKENS.get(base) ?? TOKENS.get(`${prefix}${base}`);
    if (!mapped) return token;
    totalTokens++;
    // keep a manually-specified opacity inside the mapping (e.g. ring-primary-line/70)
    if (mapped.includes("/") && opacity) return mapped;
    return mapped + opacity;
  });

  if (out !== src) {
    writeFileSync(file, out);
    changed.push(file);
  }
}

console.log(`phrases replaced: ${totalPhrases}`);
console.log(`tokens remapped:  ${totalTokens}`);
console.log(`files changed:    ${changed.length}`);
for (const f of changed) console.log("  •", f);
