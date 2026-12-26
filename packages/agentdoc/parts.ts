/** The small pieces the three designs share. */
import { esc } from "./detail.js";
import { RESULT_WORDS, cap, type Check, type Facts, type Offer, type Result, type Silent } from "./facts.js";
import type { RenderOptions } from "./render.js";

/** The maker's own words. */
export const quote = (s: string): string => `&ldquo;${esc(s.replace(/^["“]|["”]$/g, ""))}&rdquo;`;
export const NOT_STATED = `<mark>Not stated</mark>`;
export const dot = (r: Result): string => `<i class="${r}" aria-hidden="true"></i>`;

const ORDER = "pfu";
export const sorted = (c: Check[]): Check[] => [...c].sort((a, b) => ORDER.indexOf(a.result) - ORDER.indexOf(b.result));
/** One mark for each check: filled passed, a cross failed, hollow not confirmed. The shape says it, never the color alone. */
export const marks = (c: Check[]): string => sorted(c).map((x) => `<i class="${x.result}" title="${esc(`${x.name}: ${RESULT_WORDS[x.result]}`)}"></i>`).join("");
export const countWords = (c: Check[]): string =>
  (["p", "f", "u"] as const).map((r) => [c.filter((x) => x.result === r).length, RESULT_WORDS[r]] as const).filter(([n]) => n).map(([n, w]) => `${n} ${w}`).join(", ");

/** A recent scan's result. The attester may hold no scan without anybody having failed to run one, so that is what it says. */
export const scanResult = (c: Check): string => (c.result === "u" ? "No scan on record" : cap(RESULT_WORDS[c.result]));
export const scanWhen = (c: Check): string => [c.evidence.replace(/,? ?\d{4}-\d{2}-\d{2}$/, ""), c.day].filter(Boolean).join(", ");
export const verdictWords = (v: { conforms: boolean | null }): string => (v.conforms === null ? "No verdict" : v.conforms ? "Its test passed" : "Its test failed");

/** An address a page may link to: http(s), a fragment, or a path on the same site. Anything else goes nowhere. */
export const safe = (href: string): string => (/^(https?:\/\/|\/(?!\/)|\.{1,2}\/|#)/i.test(href) ? esc(href) : "#");

export const priceText = (o: Offer): string => (o.price ? (o.price.amount ? `${o.price.amount} ${o.price.per}`.trim() : "In its signed terms") : "Not stated");

/** How many of the maker's sentences a design prints before it points to the rest. */
const FEW = 3;
export const quotes = (xs: string[]): string =>
  `<ul class="ql">${xs.slice(0, FEW).map((x) => `<li>${quote(x)}</li>`).join("")}${xs.length > FEW ? `<li class="rest">${xs.length - FEW} more under Every fact, below</li>` : ""}</ul>`;

export const silentList = (xs: Silent[]): string => `<ul class="ns">${xs.map((x) => `<li>${esc(x.words)}</li>`).join("")}</ul>`;

export const reachIt = (f: Facts, o: RenderOptions): string =>
  `<div class="addr">${f.address ? `<code>${esc(f.address)}</code>` : `<span>Its address is not stated</span>`}${(o.links ?? []).map((l) => `<a class="go" href="${safe(l.href)}"${o.embed ? ` target="_top"` : ""}>${esc(l.label)}</a>`).join("")}</div>`;

export const lede = (f: Facts): string => (f.lead ? `<p class="lede">${esc(f.lead)}</p>` : "");
export const byLine = (f: Facts): string => {
  const words = [f.by ? `Run by ${f.by}` : "", f.actsFor].filter(Boolean).join(", ");
  return words ? `<p class="by">${esc(cap(words))}</p>` : "";
};
