/**
 * The human page (Section 9.8): one self-contained HTML file rendered from
 * the AgentDoc alone, readable without JavaScript, fetching nothing.
 *
 * It holds three designs of the same facts. The maker chooses the one it
 * opens with, and the reader can change it with the switch at the top, which
 * is three radio buttons and a stylesheet.
 *
 *   label      a facts label: every row in the same order for every agent
 *   map        what goes in, what comes out, and what it touches
 *   overview   what you send and what you get, then a short account
 *
 * Every design draws the same facts (facts.ts), names every failed check, and
 * shows everything in `not_stated`. Below each is every section in full
 * (detail.ts), closed. Nothing is added that the document does not hold, so
 * there is no badge, score or trust mark; results are counted only as Section
 * 9.8 allows, all three counts together with whose they are.
 */
import { detail, esc } from "./detail.js";
import { RESULT_WORDS, cap, factsOf, type Attested, type Check, type Result } from "./facts.js";
import { label } from "./label.js";
import { map } from "./map.js";
import { overview, symbols } from "./overview.js";
import { dot, safe, sorted } from "./parts.js";
import { CSS, FONT_CSS } from "./style.js";
import type { AgentDoc } from "./types.js";

export const DESIGNS = ["label", "map", "overview"] as const;
export type Design = (typeof DESIGNS)[number];

export interface RenderOptions {
  /** The design the page opens with. Defaults to the label. */
  style?: Design;
  /** Where the document itself is served, for the link to it. Defaults to `./.well-known/agentdoc.json`, beside which `build` writes the page. */
  json?: string;
  /** Links a host adds beside the address, such as one to send the agent work. Each `href` is an http(s) address or a path on the host's own site. */
  links?: ReadonlyArray<{ label: string; href: string }>;
  /** The name to title the page with, where the host knows the agent by a better one than its card gives. */
  name?: string;
  /**
   * What the site serving the page adds, kept apart from the document and said
   * to be the host's: notices shown above every design (it is paused, its
   * checks are about an earlier version), and closed parts below.
   */
  host?: { name: string; notices?: readonly string[]; parts?: ReadonlyArray<{ title: string; items?: readonly string[]; code?: string }> };
  /** Drawn inside another page: no outer margin, and links leave the frame. */
  embed?: boolean;
}

const word = (r: Result): string => RESULT_WORDS[r];
const checkLine = (c: Check): string => `<li>${dot(c.result)}<span>${esc(c.name)}<span class="vh">, ${word(c.result)}</span></span></li>`;
const checksByName = (a: Attested): string => `<details><summary>All ${a.n.p + a.n.f + a.n.u} safety checks by name</summary><div class="names">${a.areas.map((x) => `<section><h3>${esc(x.name)}</h3><ul>${sorted(x.checks).map(checkLine).join("")}</ul></section>`).join("")}</div></details>`;

/** Render an AgentDoc as a self-contained page. */
export function render(doc: AgentDoc, opts: RenderOptions = {}): string {
  const style: Design = DESIGNS.includes(opts.style as Design) ? (opts.style as Design) : "label";
  const f = factsOf(doc);
  if (opts.name?.trim()) f.name = opts.name.trim();
  const host = opts.host;
  const json = safe(opts.json ?? "./.well-known/agentdoc.json");
  const out = opts.embed ? ` target="_top"` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(f.name)} · AgentDoc</title>
<meta name="description" content="The AgentDoc for ${esc(f.name)}: how to reach it, what it offers, what it refuses, and where each line came from.">
<style>
${FONT_CSS}
${CSS}
</style>
</head>
<body${opts.embed ? ` class="embed"` : ""}>
${DESIGNS.map((d) => `<input type="radio" name="ad-design" id="ad-${d}" class="pick"${d === style ? " checked" : ""}>`).join("")}
<nav class="bar" aria-label="Design"><span>AgentDoc</span><span class="picks">${DESIGNS.map((d) => `<label for="ad-${d}">${cap(d)}</label>`).join("")}</span><a href="${json}"${out}>JSON</a></nav>
${symbols}
<main>
${host?.notices?.length ? `<div class="notices" role="note">${host.notices.map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
<div class="L">${label(f, opts)}</div>
<div class="M">${map(f, opts)}</div>
<div class="O">${overview(f, opts)}</div>
<div class="S"><div class="base">
${f.isPackage ? `<p class="pkg">This page describes a package: what any agent installed from it will declare. It says nothing about any agent that is running.</p>` : ""}
${f.attested ? checksByName(f.attested) : ""}
<details class="every"><summary>Every fact, and where it came from</summary><div class="bands">${detail(doc)}</div></details>
${(host?.parts ?? []).map((x) => `<details class="part"><summary>${esc(x.title)}</summary><p class="note">From ${esc(host!.name)}. This is not part of the AgentDoc.</p>${x.items?.length ? `<ul>${x.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${x.code ? `<pre>${esc(x.code)}</pre>` : ""}</details>`).join("\n")}
<footer><ol>${f.sources.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p>${f.assembled ? `Put together on ${f.assembled} from what the agent and others have published.` : "Fixed to its package, not to a moment."}${f.stale ? ` Treat it as an old view after ${f.stale}.` : ""}<br><a href="https://agentdoc.net"${out}>What an AgentDoc is</a></p></footer>
</div></div>
</main>
</body>
</html>
`;
}
