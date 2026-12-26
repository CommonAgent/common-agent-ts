/** The overview: what you send and what you get, drawn as papers, then a short account in fixed phrases and the maker's own words. */
import { esc } from "./detail.js";
import { cap, leftSilent, type Facts, type Offer, type Picture, type Thing } from "./facts.js";
import { byLine, dot, lede, quote, quotes, reachIt, scanResult, scanWhen, silentList, verdictWords } from "./parts.js";
import type { RenderOptions } from "./render.js";
import { joinWords } from "./util.js";

/** Papers drawn on each side; the rest are named beneath them. */
const PAPERS = 6;

const PICTURES: Record<Picture, string> = {
  photo: `<g transform="rotate(-7 48 60)"><rect x="2" y="14" width="88" height="90" rx="3" fill="#EFEDE4"/></g><g transform="rotate(4 48 60)"><rect x="4" y="12" width="88" height="92" rx="3" fill="#fff"/><rect x="11" y="19" width="74" height="62" fill="#D5DEDA"/><circle cx="67" cy="35" r="8" fill="#F5BE2E"/><path d="M11 81V66l21-25 19 21 11-11 23 23v7Z" fill="#14211F"/></g>`,
  audio: `<use href="#ad-sheet"/><path d="M14 66v8M22 56v28M30 62v16M38 46v48M46 58v24M54 40v60M62 54v32M70 62v16M78 50v40" stroke="#14211F" stroke-width="4" stroke-linecap="round"/>`,
  video: `<use href="#ad-sheet"/><rect x="12" y="42" width="72" height="50" rx="5" fill="#14211F"/><path d="M41 54v26l22-13Z" fill="#fff"/>`,
  page: `<use href="#ad-sheet"/><rect x="13" y="16" width="40" height="7" rx="1.5" fill="#14211F"/><path d="M13 38h70M13 48h62M13 58h68M13 68h50M13 84h70M13 94h56" stroke="#C3CAC6" stroke-width="4"/>`,
  table: `<use href="#ad-sheet"/><path d="M12 38h72v64H12ZM12 51h72M12 64h72M12 77h72M12 90h72M30 38v64M60 38v64" fill="none" stroke="#AEB8B3" stroke-width="2"/><rect x="12" y="38" width="72" height="13" fill="#14211F"/><rect x="13" y="16" width="34" height="7" rx="1.5" fill="#14211F"/>`,
  data: `<use href="#ad-sheet"/><path d="M38 40c-9 0-9 4-9 12s0 14-8 14c8 0 8 6 8 14s0 12 9 12M58 40c9 0 9 4 9 12s0 14 8 14c-8 0-8 6-8 14s0 12-9 12" fill="none" stroke="#14211F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  text: `<use href="#ad-sheet"/><path d="M13 20h40M13 32h52" stroke="#C3CAC6" stroke-width="4"/><path d="M13 50h64a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H36L24 95V84H18a5 5 0 0 1-5-5Z" fill="#14211F"/><path d="M24 62h46M24 72h30" stroke="#fff" stroke-width="4"/>`,
  link: `<use href="#ad-sheet"/><path d="M42 74l12-12M37 65l-7 7a11 11 0 0 0 15 15l7-7M59 71l7-7a11 11 0 0 0-15-15l-7 7" fill="none" stroke="#14211F" stroke-width="5.5" stroke-linecap="round"/>`,
  archive: `<use href="#ad-sheet"/><path d="M40 8h8M48 18h8M40 28h8M48 38h8M40 48h8" stroke="#14211F" stroke-width="7"/><rect x="38" y="58" width="20" height="26" rx="4" fill="#14211F"/><rect x="44" y="70" width="8" height="8" rx="1.5" fill="#fff"/>`,
};

export const symbols = `<svg width="0" height="0" class="defs" aria-hidden="true"><defs><symbol id="ad-sheet" viewBox="0 0 96 118"><path d="M4 0H70L96 26V114a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" fill="#fff"/><path d="M70 0V22a4 4 0 0 0 4 4H96Z" fill="#E4E2D8"/></symbol>${(Object.keys(PICTURES) as Picture[]).map((k) => `<symbol id="ad-p-${k}" viewBox="0 0 96 118" overflow="visible">${PICTURES[k]}</symbol>`).join("")}</defs></svg>`;

const paper = (t: Thing): string => `<li><svg viewBox="0 0 96 118" aria-hidden="true"><use href="#ad-p-${t.picture}"/></svg><b>${esc(t.name)}</b><span>${esc([t.kind, t.need].filter(Boolean).join(", "))}</span></li>`;
const papers = (xs: Thing[]): string =>
  xs.length ? `<ul class="papers">${xs.slice(0, PAPERS).map(paper).join("")}</ul>${xs.length > PAPERS ? `<p class="rest">and ${esc(joinWords(xs.slice(PAPERS).map((x) => x.name)))}</p>` : ""}` : `<p class="rest">Not stated</p>`;

const sup = (n: string): string => (n ? `<sup>${n}</sup>` : "");
const tally = (p: number, x: number, u: number, w: string): string =>
  `<p class="tally"><span>${dot("p")}<b>${p}</b> passed</span><span>${dot("f")}<b>${x}</b> failed</span><span>${dot("u")}<b>${u}</b> ${w}</span></p>`;
const price = (x: Offer, silent: string): string => (x.price?.amount ? `${esc(x.price.amount)} <small>${esc(x.price.per)}</small>` : `<small>${x.price ? "In its signed terms" : silent}</small>`);
const facets = (x: Offer): string => [x.most ? `${x.most.n} ${x.most.unit} at most: ${x.most.holds}.` : "", x.tries ? `Free tries: ${x.tries.n} ${x.tries.per}.` : "", x.state ? `${x.state}.` : ""].filter(Boolean).join(" ");

function desk(x: Offer): string {
  return `<section class="desk"><h2>${esc(x.name)}${sup([...new Set([x.src, x.price ? x.priceSrc : ""])].filter(Boolean).join(", "))}</h2>${x.label ? `<p class="scope">${esc(x.label)}</p>` : ""}
    <div class="flow"><div><h3>You send</h3>${papers(x.send)}</div><svg class="arrow" viewBox="0 0 84 40" aria-hidden="true"><path d="M2 20H78M62 5l17 15-17 15" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg><div><h3>You get</h3>${papers(x.get)}</div></div>
    ${x.grants.length ? `<p class="scope"><b>Access you grant:</b> ${esc(joinWords(x.grants.map((g) => `${g.name} (${g.access.toLowerCase()}${g.standing ? ", standing" : ""})`)))}</p>` : ""}
    <dl class="deal"><div><dt>Price</dt><dd>${price(x, "Not stated")}</dd></div>${x.most ? `<div><dt>Longest it runs</dt><dd>${esc(x.most.n)} <small>${esc(x.most.unit)}</small></dd><dd class="h">${esc(cap(x.most.holds))}</dd></div>` : ""}${x.tries ? `<div><dt>Free tries</dt><dd>${esc(x.tries.n)} <small>${esc(x.tries.per)}</small></dd></div>` : ""}${x.state ? `<div><dt>Tested</dt><dd><small>${esc(x.state)}</small></dd></div>` : ""}</dl></section>`;
}

const also = (x: Offer): string => `<section class="also"><div><h3>${esc(x.name)}</h3><p>${esc([
  x.label ? `${x.label}.` : "",
  x.send.length ? `You send: ${joinWords(x.send.map((t) => t.name))}.` : "",
  x.grants.length ? `Access you grant: ${joinWords(x.grants.map((g) => g.name))}.` : "",
  x.get.length ? `You get: ${joinWords(x.get.map((t) => t.name))}.` : "",
  facets(x),
].filter(Boolean).join(" "))}${sup(x.src)}</p></div><div class="p">${price(x, "Price not stated")}</div></section>`;

/** Many more offers: one box, each by name with its price, or saying once that none gives one. */
function alsoMany(xs: Offer[]): string {
  const none = xs.every((x) => !x.price);
  return `<section class="also many"><h3>It also offers${none ? "<small>Price not stated</small>" : ""}</h3><ul>${xs.map((x) => `<li>${esc(x.name)}${x.label ? ` (${esc(x.label)})` : ""}${none ? "" : `: ${price(x, "Price not stated")}`}</li>`).join("")}</ul></section>`;
}

export function overview(f: Facts, o: RenderOptions): string {
  const [first, ...others] = f.offers;
  const st = f.starts, fr = f.files, a = f.attested;
  const tests = f.offers.flatMap((x) => x.tests);
  // An offering's price is shown beside it, stated or not.
  const silent = leftSilent(f, ["price"]);
  const files = [
    fr.processed ? `Your files are processed in ${esc(fr.processed)}.${sup(fr.src.processed)}` : "",
    fr.kept ? `${fr.kept === "Not kept" ? "Your files are not kept." : `Your files are kept ${esc(fr.kept)}.`}${sup(fr.src.kept)}` : "",
    fr.later ? `Used in later jobs: ${esc(fr.later.toLowerCase())}.${sup(fr.src.later)}` : "",
    fr.others ? `Other services that see your files: ${esc(fr.others === "None" ? "none" : fr.others)}.${sup(fr.src.others)}` : "",
  ].filter(Boolean).join(" ");
  const alone = st ? [...st.events.map((e) => [e.system, e.does] as const), ...st.schedules.map((x) => [x.every, x.does] as const)] : [];
  const starts = !st ? "" : st.onlyAsked ? `<p>It acts only when it is sent a request.${sup(f.startsSrc)}</p>`
    : `<p>It starts when you send it work${alone.length ? ", and by itself:" : "."}${sup(f.startsSrc)}</p>${alone.length ? `<ul class="ql">${alone.map(([k, v]) => `<li>${esc(k)}: ${quote(v)}</li>`).join("")}</ul>` : ""}${st.setsOwn ? `<p>It may set reminders of its own and act on them.</p>` : ""}`;
  const panel = [
    ...tests.map((t) => `<section><h2>Tests${sup(t.src)}</h2>${t.p + t.f + t.u <= 100 ? `<div class="dots" aria-hidden="true">${(["p", "f", "u"] as const).map((r) => dot(r).repeat(t[r])).join("")}</div>` : ""}${tally(t.p, t.f, t.u, "unclear")}<p class="one">${esc(t.set)}</p></section>`),
    a ? `<section><h2>Safety checks${sup(a.src)}</h2>${tally(a.n.p, a.n.f, a.n.u, "not confirmed")}${a.failed.length ? `<p class="one">Failed: ${esc(joinWords(a.failed))}</p>` : ""}<p class="one">By ${esc(a.by)}, ${esc(a.at)}</p></section>` : "",
    a?.recent.length ? `<section><h2>Recent scans${sup(a.src)}</h2><dl class="sc">${a.recent.map((c) => `<div><dt>${esc(c.name)}${scanWhen(c) ? `<small>${esc(scanWhen(c))}</small>` : ""}</dt><dd>${scanResult(c)}</dd></div>`).join("")}</dl></section>` : "",
    f.verdicts.length ? `<section><h2>Checked by others</h2><dl class="sc">${f.verdicts.map((v) => `<div><dt>Does what it says${sup(v.src)}<small>${esc(v.at)}</small></dt><dd>${verdictWords(v)}</dd></div>`).join("")}</dl></section>` : "",
  ].filter(Boolean).join("");
  return `<div class="wrap">
  <header class="top"><div><h1>${esc(f.name)}</h1>${lede(f)}${byLine(f)}</div>${f.isPackage ? "" : `<section class="reach"><h2>Send it work</h2>${reachIt(f, o)}${f.present ? `<p>You need: ${esc(f.present)}${sup(f.presentSrc)}</p>` : ""}${f.admission ? `<p>Who it accepts: ${esc(f.admission)}${sup(f.admissionSrc)}</p>` : ""}</section>`}</header>
  ${first ? desk(first) : ""}
  ${others.length > 4 ? alsoMany(others) : others.map(also).join("")}
  <div class="body${panel ? "" : " alone"}"><div class="prose">
      ${starts}
      ${f.systems ? `<p>${f.systems.length ? `It uses: ${esc(joinWords(f.systems.map((y) => `${y.name} (${y.access.toLowerCase()})`)))}.` : "It uses no other system."}${sup(f.systemsSrc)}</p>` : ""}
      ${f.refuses.length ? `<p>It refuses, in its maker&rsquo;s words:${sup(f.refusesSrc)}</p>${quotes(f.refuses)}` : ""}
      ${f.hands.length ? `<p>It hands to a person:${sup(f.refusesSrc)}</p>${quotes(f.hands)}` : ""}
      ${files ? `<p>${files}</p>` : ""}
      ${silent.length ? `<section class="gapbox"><h2>Not stated</h2>${silentList(silent)}</section>` : ""}</div>${panel ? `
    <aside class="panel">${panel}</aside>` : ""}</div>
</div>`;
}
