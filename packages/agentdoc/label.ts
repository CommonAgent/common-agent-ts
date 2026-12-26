/** The label: a facts label, every row in the same order for every agent, the last column naming the row's source. */
import { esc } from "./detail.js";
import { leftSilent, type Facts, type Offer, type Thing } from "./facts.js";
import { NOT_STATED, byLine, countWords, dot, lede, marks, priceText, quotes, reachIt, scanResult, scanWhen, silentList, verdictWords } from "./parts.js";
import type { RenderOptions } from "./render.js";

/** Offers drawn in full. The rest are listed by name and price, and are in full under Every fact. */
const FULL = 3;

/** One row. `k` and `v` are HTML. */
const row = (k: string, v: string, src: string, cls = ""): string => `<div class="r${cls ? ` ${cls}` : ""}"><dt>${k}</dt><dd>${v}</dd><b>${src || "&ndash;"}</b></div>`;
const block = (title: string, rows: string, small = ""): string => (rows ? `<section class="b"><h2>${esc(title)}${small ? `<small>${esc(small)}</small>` : ""}</h2><dl>${rows}</dl></section>` : "");
/** A fact that may not have been stated. */
const fact = (k: string, v: string | null, src: string): string => row(k, v === null ? NOT_STATED : esc(v), v === null ? "" : src);

function offer(x: Offer): string {
  const things = (title: string, xs: Thing[]): string => (xs.length ? row(title, "", x.src) + xs.map((t) => row(esc(t.name), esc([t.kind, t.need].filter(Boolean).join(", ")), x.src, "in")).join("") : "");
  const amount = x.price?.amount ?? "";
  return block(x.name, [
    row("Price", amount ? `${esc(amount)} <small>${esc(x.price!.per)}</small>` : x.price ? "In its signed terms" : NOT_STATED, x.price ? x.priceSrc : "", amount && amount.length < 12 ? "big" : ""),
    things("You send", x.send),
    x.grants.length ? row("Access you grant", "", x.src) + x.grants.map((g) => row(esc(g.name), esc(`${g.access}${g.standing ? ", standing" : ""}`), x.src, "in")).join("") : "",
    things("You get", x.get),
    x.most ? row(`Longest it runs<small>${esc(x.most.holds)}</small>`, esc(`${x.most.n} ${x.most.unit}`), x.src) : "",
    x.tries ? row("Free tries", esc(`${x.tries.n} ${x.tries.per}`), x.src) : "",
    x.state ? row("Tested", esc(x.state), "") : "",
    ...x.tests.map((t) => row(`Tests<small>${esc(t.set)}</small>`, `${t.p} passed, ${t.f} failed, ${t.u} unclear`, t.src)),
  ].join(""), x.label);
}

/** The offers past the first few: each with its price, or by name alone, saying once that none gives one. */
function alsoOffers(xs: Offer[]): string {
  if (!xs.length) return "";
  if (xs.some((x) => x.price)) return block("It also offers", xs.map((x) => row(esc(x.name), x.price ? esc(priceText(x)) : NOT_STATED, x.price ? x.priceSrc : "")).join(""));
  return `<section class="b"><h2>It also offers</h2><dl>${row(xs.length === 1 ? "Its price" : "Their prices", NOT_STATED, "")}</dl><ul class="offers">${xs.map((x) => `<li>${esc(x.name)}</li>`).join("")}</ul></section>`;
}

export function label(f: Facts, o: RenderOptions): string {
  const st = f.starts, fr = f.files, a = f.attested;
  // Each path here has a row of its own that says Not stated.
  const shown = [
    "price",
    ...(f.systems === null ? ["reaches"] : []),
    ...(st ? [] : ["triggers"]),
    ...(f.isPackage ? [] : ["handling", "handling.processed_in", "handling.retention_max_days", "handling.memory", "handling.processors", "access", "access.schemes", "access.admission"]),
    ...(f.refuses.length || f.hands.length ? [] : ["refuses"]),
    ...(a || f.verdicts.length || f.isPackage ? [] : ["standing"]),
  ];
  const left = leftSilent(f, shown);
  const starts = st
    ? row("You", "Send it work", f.startsSrc)
      + (st.onlyAsked
        ? row("Anything else", "Nothing", f.startsSrc)
        : [...st.events.map((e) => [e.system, e.does]), ...st.schedules.map((x) => [x.every, x.does]), ...(st.setsOwn ? [["Itself", "It may set its own reminders"]] : [])].map(([k, v]) => row(esc(k), esc(v), f.startsSrc)).join(""))
    : row("Anything besides you", NOT_STATED, "");
  return `<article class="sheet">
  <header class="head"><h1${f.name.length > 14 ? ` class="long"` : ""}>${esc(f.name)}</h1><div>${lede(f)}${byLine(f)}</div></header>
  <div class="cols">
    ${f.offers.slice(0, FULL).map(offer).join("")}
    ${alsoOffers(f.offers.slice(FULL))}
    ${block("What it can reach", f.systems === null ? row("Systems", NOT_STATED, "") : f.systems.map((y) => row(esc(y.name), esc(y.access), f.systemsSrc)).join("") || row("Systems", "None", f.systemsSrc))}
    ${block("What makes it start", starts)}
    ${f.isPackage ? "" : block("Your files", fact("Processed in", fr.processed, fr.src.processed) + fact("Kept for", fr.kept, fr.src.kept) + fact("Used in later jobs", fr.later, fr.src.later) + fact("Other services that see them", fr.others, fr.src.others))}
    ${f.isPackage ? "" : block("Getting in", fact("You need", f.present, f.presentSrc) + fact("Who it accepts", f.admission, f.admissionSrc))}
    ${left.length ? `<section class="b"><h2>Also not stated</h2>${silentList(left)}</section>` : ""}
    ${a ? `<section class="b"><h2>Safety checks<small>${esc(`by ${a.by}, ${a.at}`)}</small></h2><div class="areas">${a.areas.map((x) => `<div class="a"><span>${esc(x.name)}</span><span class="m" role="img" aria-label="${esc(countWords(x.checks))}">${marks(x.checks)}</span></div>`).join("")}</div>
      <div class="key"><span>${dot("p")}Passed ${a.n.p}</span><span>${dot("f")}Failed ${a.n.f}</span><span>${dot("u")}Not confirmed ${a.n.u}</span></div>${a.failed.length ? `<dl>${a.failed.map((x) => row("Failed", esc(x), a.src)).join("")}</dl>` : ""}</section>
    ${block("Recent scans", a.recent.map((c) => row(`${esc(c.name)}${scanWhen(c) ? `<small>${esc(scanWhen(c))}</small>` : ""}`, c.result === "u" ? `<mark>${scanResult(c)}</mark>` : esc(scanResult(c)), c.result === "u" ? "" : a.src)).join(""))}` : ""}
    ${f.isPackage ? "" : block("Checked by others", (a || f.verdicts.length ? "" : row("Checks", NOT_STATED, "")) + f.verdicts.map((v) => row(`Does what it says<small>${esc(v.at)}</small>`, verdictWords(v), v.src)).join(""))}
  </div>
  <section class="words"><div><h3>It refuses, in its maker&rsquo;s words</h3>${f.refuses.length ? quotes(f.refuses) : NOT_STATED}</div><div><h3>It hands to a person</h3>${f.hands.length ? quotes(f.hands) : NOT_STATED}</div>${f.isPackage ? "" : `<div><h3>Send it work</h3>${reachIt(f, o)}</div>`}</section>
</article>`;
}
