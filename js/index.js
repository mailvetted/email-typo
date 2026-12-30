// Suggests the right address when an email domain is mistyped: jane@gmial.com -> jane@gmail.com.
// Offline, no dependencies. Data: domains.json (popular providers, real look-alikes, TLD typos).
import DATA from "./domains.json" with { type: "json" };

const TARGETS = DATA.targets;
const TARGET_SET = new Set(TARGETS);
const LEGIT = new Set([...DATA.legit, ...TARGETS]);

// Damerau-Levenshtein (optimal string alignment): a swap of two neighbours counts as one edit.
export function distance(a, b) {
  if (a === b) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const clean = (domain) => domain.trim().toLowerCase().replace(/[,;]/g, ".").replace(/\s+/g, "").replace(/\.{2,}/g, ".").replace(/^\.+|\.+$/g, "");

function fixTld(domain) {
  const i = domain.indexOf(".");
  if (i < 1) return null;
  const fixed = DATA.tld_fixes[domain.slice(i + 1)];
  return fixed ? `${domain.slice(0, i)}.${fixed}` : null;
}

/**
 * The corrected domain, or null when it looks right (or isn't close enough to a known provider).
 * @param {string} domain
 * @param {{domains?: string[], legit?: string[]}} [options] extra providers to suggest / never correct
 */
export function suggestDomain(domain, options = {}) {
  const raw = String(domain ?? "").trim().toLowerCase();
  const d = clean(raw);
  if (!d || !d.includes(".")) return null;
  const targets = options.domains ? [...TARGETS, ...options.domains.map(clean)] : TARGETS;
  const legit = options.legit ? new Set([...LEGIT, ...options.legit.map(clean), ...targets]) : options.domains ? new Set([...LEGIT, ...targets]) : LEGIT;
  if (legit.has(d)) return d !== raw ? d : null; // only the formatting was wrong
  const tld = fixTld(d);
  if (tld && legit.has(tld)) return tld;
  let best = null, bestDist = 3;
  for (const cand of [d, tld].filter(Boolean)) {
    for (const t of targets) {
      if (Math.abs(t.length - cand.length) > 2) continue;
      const dist = distance(cand, t);
      if (dist < bestDist) { best = t; bestDist = dist; }
    }
  }
  // Two edits is too loose for short domains: allow it only from 9 characters.
  if (best && (bestDist === 1 || (bestDist === 2 && d.length >= 9))) return best;
  return null;
}

/**
 * The corrected address ("jane@gmail.com"), or null when there is nothing to suggest.
 * @param {string} email
 * @param {{domains?: string[], legit?: string[]}} [options]
 */
export function suggest(email, options = {}) {
  const s = String(email ?? "").trim();
  const at = s.lastIndexOf("@");
  if (at < 1 || at === s.length - 1) return null;
  const local = s.slice(0, at).trim();
  const fixed = suggestDomain(s.slice(at + 1), options);
  return fixed && local ? `${local}@${fixed}` : null;
}

export const domains = { targets: TARGET_SET, legit: LEGIT };
export default suggest;
