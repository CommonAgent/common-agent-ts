/**
 * The map: the agent in the middle, what goes in on the left, what comes out
 * and what it changes on the right, inside the place it works. A dotted line
 * leads to what nobody has said. Connections past a few are grouped, and every
 * one of them is under Every fact, below.
 */
import { esc } from "./detail.js";
import { leftSilent, type Facts } from "./facts.js";
import { byLine, countWords, dot, lede, marks, reachIt, scanResult, scanWhen, silentList, verdictWords } from "./parts.js";
import type { RenderOptions } from "./render.js";
import { joinWords } from "./util.js";

/** Words broken to fit a box, since SVG does not wrap. */
export function wrap(s: string, chars: number, most: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of s.trim().split(/\s+/)) {
    if (line && line.length + 1 + w.length > chars) {
      out.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  if (out.length > most) {
    out.length = most;
    out[most - 1] = `${out[most - 1]!.replace(/[.,;:]$/, "")}…`;
  }
  return out.map((l) => (l.length > chars ? `${l.slice(0, chars - 1)}…` : l));
}

interface Box { title: string; lines: string[]; way: "in" | "out" | "both"; gap?: boolean; wide?: boolean }

const CHARS = 27;
const GAP = 22;
const tallOf = (b: Box): number => 46 + b.lines.length * 23;
const px = (n: number): string => String(Math.round(n * 10) / 10);
const uniq = (xs: string[]): string[] => [...new Set(xs)];
/** At most `n` lines, the last one saying how many more there are. */
const few = (xs: string[], n: number): string[] => (xs.length > n ? [...xs.slice(0, n - 1), `and ${xs.length - n + 1} more`] : xs);

/** The boxes on each side, and the paths of `not_stated` they already show. */
function boxesOf(f: Facts): { left: Box[]; right: Box[]; shown: string[] } {
  const left: Box[] = [], right: Box[] = [], shown: string[] = [];
  const st = f.starts;
  for (const x of (st?.schedules ?? []).slice(0, 2)) left.push({ title: x.every, lines: wrap(x.does, CHARS, 3), way: "in" });
  const sends = uniq(f.offers.flatMap((x) => x.send.map((t) => `${t.name}${t.need ? `, ${t.need}` : ""}`)));
  left.push({ title: "You send", lines: few(sends.length ? sends : ["A request"], 5).flatMap((x) => wrap(x, CHARS, 2)), way: "in", wide: true });
  if (!f.isPackage && f.admission === null) {
    left.push({ title: "Who it accepts", lines: ["Not stated"], way: "in", gap: true });
    shown.push("access.admission");
  }
  const grants = uniq(f.offers.flatMap((x) => x.grants.map((g) => `${g.name}: ${g.access.toLowerCase()}`)));
  if (grants.length) left.push({ title: "Access you grant", lines: few(grants, 4).flatMap((x) => wrap(x, CHARS, 2)), way: "in" });

  const gets = uniq(f.offers.flatMap((x) => x.get.map((t) => `${t.name}, ${/^[A-Z]{2}/.test(t.kind) ? t.kind : t.kind[0]!.toLowerCase() + t.kind.slice(1)}`)));
  if (!f.isPackage && f.files.others === null) {
    right.push({ title: "Other services", lines: ["Not stated"], way: "out", gap: true });
    shown.push("handling.processors");
  } else if (f.files.others && f.files.others !== "None") right.push({ title: "Other services", lines: ["See your files:", ...wrap(f.files.others, CHARS, 3)], way: "out" });
  right.push({ title: "You get", lines: few(gets.length ? gets : ["An answer"], 5).flatMap((x) => wrap(x, CHARS, 2)), way: "out", wide: true });

  const eventLines = (name: string): string[] => (st?.events ?? []).filter((e) => e.system === name).slice(0, 1).flatMap((e) => wrap(e.does, CHARS, 3));
  const systems = f.systems ?? [];
  const add = (xs: typeof systems, to: Box[], way: Box["way"]): void => {
    const n = 3, full = xs.length > n ? xs.slice(0, n - 1) : xs;
    for (const y of full) to.push({ title: wrap(y.name, 25, 1)[0]!, lines: [y.access, ...eventLines(y.name)], way });
    if (xs.length > n) to.push({ title: `${xs.length - n + 1} more systems`, lines: few(xs.slice(n - 1).map((y) => wrap(y.name, CHARS, 1)[0]!), 4), way });
  };
  if (f.systems === null) {
    right.push({ title: "Systems it reaches", lines: ["Not stated"], way: "out", gap: true });
    shown.push("reaches");
  }
  add(systems.filter((y) => y.access === "Reads"), left, "in");
  add(systems.filter((y) => y.access !== "Reads"), right, "both");
  if (f.hands.length) right.push({ title: "A person decides", lines: wrap(`“${f.hands[0]!}”`, CHARS, 5), way: "out" });
  return { left, right, shown };
}

function drawing(f: Facts, left: Box[], right: Box[]): string {
  const refuse = f.refuses.slice(0, 2).flatMap((x) => wrap(`“${x}”`, 42, 3));
  const name = wrap(f.name, 13, 2);
  const most = f.offers[0]?.most;
  const inside = [most ? `${most.n} ${most.unit} at most` : "", f.files.later === "No" ? "Starts clean each job" : f.files.later ? "Remembers across jobs" : ""].filter(Boolean);
  const boxTall = 48 + name.length * 32 + inside.length * 24;
  const sum = (xs: Box[]): number => xs.reduce((t, b) => t + tallOf(b) + GAP, -GAP);
  const below = 100 + refuse.length * 23;
  const tall = Math.max(sum(left), sum(right), 96 + boxTall + below) + 16;
  const cy = Math.min(Math.max(tall / 2 - 30, 96 + boxTall / 2), tall - below - boxTall / 2);
  const tops = (xs: Box[]): number[] => {
    let y = (tall - sum(xs)) / 2;
    return xs.map((b) => {
      const at = y;
      y += tallOf(b) + GAP;
      return at;
    });
  };
  const ly = tops(left), ry = tops(right);
  // Where each line meets the agent: spread down its side, in the order of the boxes.
  const reach = Math.min(48, boxTall / 2 - 16);
  const meets = (i: number, n: number): number => cy + (n === 1 ? 0 : -reach + (2 * reach * i) / (n - 1));
  const draw = (b: Box, x: number, y: number): string =>
    `<g class="n${b.gap ? " gap" : ""}"><rect x="${x}" y="${px(y)}" width="256" height="${tallOf(b)}" rx="14"/><text class="t" x="${x + 18}" y="${px(y + 30)}">${esc(b.title)}</text>${b.lines.map((l, i) => `<text x="${x + 18}" y="${px(y + 55 + i * 23)}">${esc(l)}</text>`).join("")}</g>`;
  const lineIn = (b: Box, i: number): string => {
    const y = ly[i]! + tallOf(b) / 2, e = meets(i, left.length);
    return b.gap ? `<path class="l dot" d="M264 ${px(y)}H380"/>` : `<path class="l${b.wide ? " wide" : ""}" d="M256 ${px(y)}H340C440 ${px(y)} 420 ${px(e)} 500 ${px(e)}" marker-end="url(#ad-ar)"/>`;
  };
  const lineOut = (b: Box, i: number): string => {
    const y = ry[i]! + tallOf(b) / 2, e = meets(i, right.length);
    return `<path class="l${b.gap ? " dot" : b.wide ? " wide" : ""}" d="M740 ${px(e)}C820 ${px(e)} 800 ${px(y)} 900 ${px(y)}H974"${b.gap ? "" : ` marker-end="url(#ad-ar)"`}${b.way === "both" ? ` marker-start="url(#ad-ar)"` : ""}/>`;
  };
  const you = left.findIndex((b) => b.wide), stop = cy + boxTall / 2;
  const key = f.present === null ? "Key: not stated" : f.present === "Nothing" ? "No key" : wrap(f.present.replace(/^An? /, ""), 14, 1)[0]!;
  const said = (xs: Box[]): string => xs.map((b) => `${b.title}: ${b.lines.join(" ")}`).join("; ");
  return `<svg class="map" viewBox="-3 -3 1246 ${Math.ceil(tall + 6)}" role="img" aria-label="${esc(`In: ${said(left)}. Out: ${said(right)}.`)}">
    <defs><marker id="ad-ar" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M2 1 L10 6 L2 11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
    <rect class="zone${!f.isPackage && f.files.processed === null ? " unsaid" : ""}" x="392" y="2" width="456" height="${px(tall - 4)}" rx="30"/>
    ${f.isPackage ? "" : `<text class="wb" x="418" y="40">${f.files.processed === null ? "Where it works: not stated" : esc(wrap(f.files.processed, 40, 1)[0]!)}</text><text class="w" x="418" y="64">${f.files.kept === null ? "How long it keeps files: not stated" : f.files.kept === "Not kept" ? "Files are not kept" : `Files kept ${esc(f.files.kept)}`}</text>`}
    ${left.map(lineIn).join("")}${right.map(lineOut).join("")}
    <path class="l" d="M620 ${px(stop)}V${px(stop + 40)}M584 ${px(stop + 40)}H656"/>
    <g class="n me"><rect x="510" y="${px(cy - boxTall / 2)}" width="220" height="${boxTall}" rx="18"/>${name.map((l, i) => `<text class="t" x="530" y="${px(cy - boxTall / 2 + 44 + i * 32)}">${esc(l)}</text>`).join("")}${inside.map((l, i) => `<text x="530" y="${px(cy - boxTall / 2 + 42 + name.length * 32 + i * 24)}">${esc(l)}</text>`).join("")}</g>
    <text class="wb" x="620" y="${px(stop + 70)}" text-anchor="middle">${f.refuses.length ? "It refuses" : "What it refuses: not stated"}</text>${refuse.map((l, i) => `<text class="w" x="620" y="${px(stop + 95 + i * 23)}" text-anchor="middle">${esc(l)}</text>`).join("")}
    ${f.isPackage ? "" : `<text class="w" x="268" y="${px(ly[you]! + tallOf(left[you]!) / 2 - 13)}">${esc(key)}</text>`}
    ${left.map((b, i) => draw(b, 0, ly[i]!)).join("")}${right.map((b, i) => draw(b, 984, ry[i]!)).join("")}
  </svg>`;
}

export function map(f: Facts, o: RenderOptions): string {
  const { left, right, shown } = boxesOf(f);
  const a = f.attested, st = f.starts;
  const rest = leftSilent(f, [
    "price",
    ...shown,
    ...(f.isPackage ? [] : [...(f.present === null ? ["access.schemes"] : []), ...(f.files.processed === null ? ["handling.processed_in"] : []), ...(f.files.kept === null ? ["handling.retention_max_days"] : [])]),
    ...(f.refuses.length ? [] : ["refuses"]),
  ]);
  // Many offers with no price among them say so once.
  const many = f.offers.length > 4 && f.offers.every((x) => !x.price && !x.tries && !x.most && !x.state && !x.label);
  const offers = many ? `<div class="all"><h2>What it offers. Price not stated.</h2><ul>${f.offers.map((x) => `<li>${esc(x.name)}</li>`).join("")}</ul></div>` : f.offers.map((x) => `<div><h2>${esc(x.name)}</h2>${x.label ? `<span>${esc(x.label)}</span>` : ""}${x.price?.amount ? `<p>${esc(x.price.amount)} <small>${esc(x.price.per)}</small></p>` : `<p class="sm">${x.price ? "Price in its signed terms" : "Price not stated"}</p>`}${x.tries ? `<span>Free tries: ${esc(`${x.tries.n} ${x.tries.per}`)}</span>` : ""}${x.most ? `<span>${esc(`${x.most.n} ${x.most.unit} at most: ${x.most.holds}`)}</span>` : ""}${x.state ? `<span>${esc(x.state)}</span>` : ""}</div>`).join("");
  const tests = f.offers.flatMap((x) => x.tests).map((t) => `<div><h2>Tests</h2><p>${t.p} <small>passed</small></p><span>${t.f} failed, ${t.u} unclear</span><span>${esc(t.set)}</span></div>`).join("");
  return `<div class="stage"><div class="wrap">
  <header class="head"><div><h1>${esc(f.name)}</h1>${lede(f)}${byLine(f)}</div>${f.isPackage ? "" : reachIt(f, o)}</header>
  <div class="scroll" tabindex="0" role="region" aria-label="Map of what goes in and out of ${esc(f.name)}">${drawing(f, left, right)}</div>
</div></div>
<div class="wrap">
  ${offers || tests ? `<section class="facts">${offers}${tests}</section>` : ""}
  ${st?.onlyAsked ? `<p class="line">It acts only when it is sent a request.</p>` : st?.setsOwn ? `<p class="line">It may set reminders of its own and act on them.</p>` : ""}
  ${!f.isPackage && f.admission ? `<p class="line">Who it accepts: ${esc(f.admission)}</p>` : ""}
  ${a ? `<section class="checks"><div class="ch"><h2>Safety checks<small>by ${esc(a.by)}, ${esc(a.at)}</small></h2><div class="key"><span>${dot("p")}<b>${a.n.p}</b> passed</span><span>${dot("f")}<b>${a.n.f}</b> failed${a.failed.length ? `: ${esc(joinWords(a.failed))}` : ""}</span><span>${dot("u")}<b>${a.n.u}</b> not confirmed</span></div></div>
    <div class="towers">${a.areas.map((x) => `<div class="tw"><div role="img" aria-label="${esc(countWords(x.checks))}">${marks(x.checks)}</div><span>${esc(x.name)}</span></div>`).join("")}</div></section>` : ""}
  ${a?.recent.length ? `<section class="scans"><h2>Recent scans</h2>${a.recent.map((c) => `<div${c.result === "u" ? ` class="no"` : ""}><h3>${esc(c.name)}</h3><p>${scanResult(c)}</p>${scanWhen(c) ? `<span>${esc(scanWhen(c))}</span>` : ""}</div>`).join("")}</section>` : ""}
  ${f.verdicts.length ? `<section class="scans"><h2>Checked by others</h2>${f.verdicts.map((v) => `<div><h3>Does what it says</h3><p>${verdictWords(v)}</p><span>${esc(v.at)}</span></div>`).join("")}</section>` : ""}
  ${rest.length ? `<section class="silent"><h2>Also not stated</h2>${silentList(rest)}</section>` : ""}
</div>`;
}
