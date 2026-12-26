/**
 * What every design of the page shows, read once from the AgentDoc. A design
 * draws this and nothing else, so two designs of one document cannot disagree
 * and none can leave a fact out (Section 9.8). Everything here is a value from
 * the document, one of this package's fixed phrases, or the maker's own words,
 * which a design puts in quotation marks. No sentence is composed.
 */
import { EVERY_WORDS, kindWords, notStatedWords, priceOf, sourceLabel } from "./detail.js";
import type { AgentDoc, AgentDocSource } from "./types.js";
import { arr, isObj, joinWords, str, type Rec } from "./util.js";

export type Result = "p" | "f" | "u";
export const RESULT_WORDS: Record<Result, string> = { p: "passed", f: "failed", u: "not confirmed" };
/** The picture a file kind is drawn as. */
export type Picture = "photo" | "audio" | "video" | "page" | "table" | "data" | "text" | "link" | "archive";

export interface Thing { name: string; kind: string; picture: Picture; need: string }
export interface Grant { name: string; access: string; standing: boolean }
export interface Tests { set: string; p: number; f: number; u: number; src: string }
export interface Offer {
  name: string;
  /** An open offering's scope, in words; empty for a task-specific one. */
  label: string;
  send: Thing[];
  grants: Grant[];
  get: Thing[];
  /** Null: not stated. */
  price: { amount: string; per: string } | null;
  most: { n: string; unit: string; holds: string } | null;
  tries: { n: string; per: string } | null;
  state: string;
  tests: Tests[];
  /** The sources of what it takes and returns, and of its price. */
  src: string;
  priceSrc: string;
}
export interface Check { name: string; result: Result; day: string; recent: number; evidence: string }
export interface Area { name: string; checks: Check[] }
export interface Attested { by: string; at: string; until: string; areas: Area[]; n: Record<Result, number>; failed: string[]; recent: Check[]; src: string }
export interface Silent { path: string; words: string }

export interface Facts {
  name: string;
  lead: string;
  by: string;
  actsFor: string;
  address: string;
  /** What a caller presents, or null when nothing says. */
  present: string | null;
  presentSrc: string;
  admission: string | null;
  admissionSrc: string;
  offers: Offer[];
  systems: Array<{ name: string; access: string }> | null;
  systemsSrc: string;
  /** Null: it has not said what makes it act. */
  starts: { onlyAsked: boolean; events: Array<{ system: string; does: string }>; schedules: Array<{ every: string; does: string }>; setsOwn: boolean } | null;
  startsSrc: string;
  files: { processed: string | null; kept: string | null; later: string | null; others: string | null; src: Record<"processed" | "kept" | "later" | "others", string> };
  refuses: string[];
  hands: string[];
  refusesSrc: string;
  attested: Attested | null;
  verdicts: Array<{ at: string; conforms: boolean | null; src: string }>;
  silent: Silent[];
  sources: string[];
  assembled: string;
  stale: string;
  isPackage: boolean;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** A moment as a day in words, read in UTC. */
export function day(iso: unknown): string {
  const m = str(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}` : str(iso);
}
export const cap = (s: string): string => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
/** An id or a slug as a person would write it. */
const plain = (s: string): string => cap(s.replace(/[-_]+/g, " ").trim());

/** The first sentence of a long description; the whole of a short one. */
export function leadOf(s: string): string {
  const t = s.trim();
  if (t.length <= 180) return t;
  const m = t.match(/^[^]{30,240}?[.!?](?=\s)/);
  if (m) return m[0];
  const cut = t.slice(0, 180);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function picture(k: string): Picture {
  const v = k.toLowerCase();
  if (v.startsWith("image/")) return "photo";
  if (v.startsWith("audio/")) return "audio";
  if (v.startsWith("video/")) return "video";
  if (/csv|spreadsheet|excel/.test(v)) return "table";
  if (/json|xml|yaml/.test(v)) return "data";
  if (/zip|tar|gzip|git/.test(v)) return "archive";
  if (v === "url" || v === "identifier") return "link";
  if (v === "text" || v === "text/plain") return "text";
  return "page";
}

const KIND_SHORT: Record<string, string> = {
  "a PDF": "PDF",
  "a table (CSV)": "Table (CSV)",
  "an image": "Image",
  "a file": "File",
  "a web page": "Web page",
  "a link": "Link",
  "a name or id": "Name or id",
  "a spreadsheet": "Spreadsheet",
  "a Word document": "Word document",
  "an archive (ZIP)": "Archive (ZIP)",
};

function thing(x: Rec, need: string): Thing {
  const k = str(x.kind) || str(x.media_type);
  const w = kindWords(k);
  return { name: plain(str(x.name) || (KIND_SHORT[w] ?? w)), kind: KIND_SHORT[w] ?? cap(w), picture: picture(k), need };
}

function lasts(sec: unknown): { n: string; unit: string } | null {
  if (typeof sec !== "number" || !(sec > 0)) return null;
  const [n, u] = sec % 3600 === 0 ? [sec / 3600, "hour"] : sec % 60 === 0 ? [sec / 60, "minute"] : [sec, "second"];
  return { n: String(n), unit: n === 1 ? String(u) : `${u}s` };
}

const HOLDS: Record<string, string> = { rule: "a rule holds it to this, its operator says", model: "the model is asked to keep to this" };
const TRY_WORDS: Record<string, string> = { per_requester_per_day: "a day for each caller", per_requester_ever: "for each caller", per_day: "a day, for all callers" };
const ACCESS_WORDS: Record<string, string> = { read: "Reads", write: "Writes", trigger: "Sets off actions" };
const ADMISSION_WORDS: Record<string, string> = {
  open: "Anyone who has what it asks for",
  allowlist: "Only parties it has already added",
  screened: "It decides on each request to connect",
  negotiated: "By arrangement, before you ask",
};
const resultOf = (r: unknown): Result => (r === "passed" ? "p" : r === "failed" ? "f" : "u");
/** A sentence as it stands in a row or a box, without its full stop. */
const bare = (s: string): string => s.trim().replace(/\.$/, "");
const lines = (v: unknown): string[] => str(v).split(/\n+/).map((l) => l.trim()).filter(Boolean);

function schemeWords(x: Rec): string {
  const k = str(x.type).toLowerCase();
  if (k === "apikey") return "an API key";
  if (k === "http" && /bearer/i.test(str(x.scheme))) return "a bearer token";
  if (k === "oauth2" || k === "openidconnect") return "a sign-in (OAuth)";
  if (k === "mutualtls") return "a client certificate";
  return (str(x.id) || str(x.type)).replace(/[-_]+/g, " ") || "what it asks for";
}

/** One attestation's checks, by area, in the order its policy lists them. */
function attestedOf(at: Rec, src: string): Attested {
  const areas: Area[] = [];
  const evidence = arr(at.evidence).filter(isObj);
  for (const c of arr(at.checks).filter(isObj)) {
    const name = str(c.area_name) || plain(str(c.area));
    let a = areas.find((x) => x.name === name);
    if (!a) areas.push((a = { name, checks: [] }));
    const key = `${str(c.area)}.${str(c.id)}`;
    a.checks.push({
      name: str(c.name) || plain(str(c.id)),
      result: resultOf(c.result),
      day: isObj(c.covers) ? day(c.covers.to) : "",
      recent: typeof c.recent_days === "number" ? c.recent_days : 0,
      evidence: cap(str(evidence.find((e) => arr<unknown>(e.supports).includes(key))?.what)),
    });
  }
  const all = areas.flatMap((a) => a.checks);
  const n: Record<Result, number> = { p: 0, f: 0, u: 0 };
  for (const c of all) n[c.result]++;
  return {
    by: str(at.by) || "an attester with no name",
    at: day(at.as_of),
    until: day(at.expires_at),
    areas,
    n,
    failed: all.filter((c) => c.result === "f").map((c) => c.name),
    recent: all.filter((c) => c.recent > 0),
    src,
  };
}

export function factsOf(doc: AgentDoc): Facts {
  const s = isObj(doc.sections) ? (doc.sections as Record<string, Rec>) : {};
  const sources = arr<AgentDocSource>(doc.sources).filter(isObj) as AgentDocSource[];
  const num = new Map(sources.map((x, i) => [x.id, i + 1]));
  const one = (id: unknown): string => String(num.get(str(id)) ?? "");
  /** The numbers of one member's sources: the one it names, else every one its section cites. */
  const src = (sec: Rec | undefined, member?: string): string => {
    const own = member ? sec?.[`${member}_from`] : undefined;
    const ids = typeof own === "string" ? [own] : arr<unknown>(sec?.from).map(String);
    return ids.map(one).filter(Boolean).join(", ");
  };
  const notStated = arr<unknown>(doc.not_stated).filter((x): x is string => typeof x === "string");
  const id = s.identity ?? {};
  const access = s.access ?? {};

  // ── what it offers ──
  const authored = sources.filter((x) => x.kind === "agent-descriptor" || x.kind === "a2a-card").map((x) => x.id);
  const sellsFrom = arr<unknown>(s.sells?.from).map(String);
  const offerSrc = one(sellsFrom.find((x) => authored.includes(x)) ?? sellsFrom[0]);
  const modes = (v: unknown): Thing[] => arr<unknown>(v).map((m) => thing({ kind: m }, ""));
  const offers = arr(s.sells?.offerings).filter(isObj).map((o, i): Offer => {
    const ins = arr(o.inputs).filter(isObj);
    const given = ins.filter((x) => x.external === true || x.grant !== undefined || x.kind === "shared_resource");
    const outs = arr(o.outputs).filter(isObj);
    const older = isObj(o.deliverables) ? [...arr(o.deliverables.per_task), ...arr(o.deliverables.interim)].filter(isObj) : [];
    const ceiling = isObj(o.ceilings) && isObj(o.ceilings.job_seconds) ? (o.ceilings.job_seconds as Rec) : null;
    const most = ceiling ? lasts(ceiling.most) : null;
    const trial = isObj(o.trial) && o.trial.offered === true && isObj(o.trial.limits) ? Object.entries(o.trial.limits).find(([k, v]) => TRY_WORDS[k] && typeof v === "number") : undefined;
    const scope = str(o.scope);
    return {
      name: plain(str(o.name) || str(o.id) || `Offering ${i + 1}`),
      label: scope === "open-ended" ? "Open-ended: takes any instruction" : scope === "open-with-focus" ? `Open, within a focus on ${str(o.focus) || "a focus it has not named"}` : "",
      send: ins.length ? ins.filter((x) => !given.includes(x)).map((x) => thing(x, x.required === true ? "required" : x.required === false ? "optional" : "")) : modes(o.input_modes),
      grants: given
        .map((x) => ({ name: plain(str(x.name)), access: ACCESS_WORDS[str(x.access)] ?? "Access not stated", standing: str(x.when) === "standing" }))
        .sort((a, b) => Number(b.standing) - Number(a.standing)),
      get: outs.length
        ? [...outs.filter((x) => x.working !== true), ...outs.filter((x) => x.working === true)].map((x) => thing(x, x.working === true ? "working notes" : ""))
        : older.length ? older.map((x) => thing(x, "")) : modes(o.output_modes),
      price: priceOf(o),
      most: most ? { ...most, holds: HOLDS[str(ceiling!.decided_by)] ?? "what holds it to this is not stated" } : null,
      tries: trial ? { n: String(trial[1]), per: TRY_WORDS[trial[0]]! } : null,
      state: str(o.state) === "confirmed" ? "A test confirmed it" : str(o.state) === "failed" ? "It failed its test" : "",
      tests: arr(o.evaluated_against).filter(isObj).map((e): Tests => {
        const r = isObj(e.result) ? e.result : {};
        const count = (...k: string[]): number => k.map((x) => r[x]).find((x): x is number => typeof x === "number") ?? 0;
        const set = isObj(e.set) ? e.set : {};
        return {
          set: `${plain(str(set.name) || "test set")}${str(set.version) ? `, version ${str(set.version)}` : ""}`,
          p: count("pass", "passed"),
          f: count("fail", "failed"),
          u: count("inconclusive", "unclear"),
          src: one(e.record),
        };
      }),
      src: offerSrc,
      priceSrc: one(o.price_from) || offerSrc,
    };
  });

  // ── what it reaches, and what makes it start ──
  const systems = s.reaches ? arr(s.reaches.systems).filter(isObj).map((y) => ({ name: plain(str(y.name) || "a system"), access: ACCESS_WORDS[str(y.access)] ?? "Access not stated" })) : null;
  const t = s.triggers;
  const events = arr(t?.events).filter(isObj).map((e) => ({ system: plain(str(e.system) || "a system it did not name"), does: bare(str(e.does)) }));
  const schedules = arr(t?.schedules).filter(isObj).map((x) => ({ every: cap(EVERY_WORDS[str(x.every)] ?? "On a schedule"), does: bare(str(x.does)) }));

  // ── what happens to a caller's files ──
  const h = s.handling ?? {};
  const pool = str(h.memory_pool);
  const later = h.memory === "starts-clean-each-job" ? "No"
    : h.memory === "remembers-across-jobs" ? (pool === "each-caller" ? "Yes, only in yours" : pool === "every-caller" ? "Yes, in every caller's" : "Yes")
      : null;
  const place = (v: unknown): string => joinWords(arr<unknown>(v).map((x) => (str(x).length <= 3 ? str(x).toUpperCase() : cap(str(x)))));
  const processors = Array.isArray(h.processors) ? h.processors.map((x) => (isObj(x) ? str(x.service) : String(x))).filter(Boolean) : null;

  // ── who checked it: one attestation, the newest whose signature did not fail. Two are never added up (Section 9.8). ──
  const entries = arr(s.standing?.entries).filter(isObj);
  const attestation = entries
    .filter((e) => e.kind === "attestation" && e.signature !== "failed" && arr(e.checks).length)
    .sort((a, b) => str(b.as_of).localeCompare(str(a.as_of)))[0];

  const tested = new Set(arr(s.sells?.offerings).filter(isObj).flatMap((o) => arr(o.evaluated_against).filter(isObj).map((e) => str(e.record))));

  const schemes = Array.isArray(access.schemes) ? (access.schemes as unknown[]).filter(isObj) : null;
  const acts: Record<string, string> = { person: "for one person, its owner", organization: `for ${str(id.organization_name) || "an organization"}`, anyone: "for anyone" };
  return {
    name: plain(str(id.name) || str(doc.subject?.name) || str(doc.package?.name) || str(doc.subject?.handle) || "An agent with no name stated"),
    lead: leadOf(str(id.description)),
    by: str(id.operator),
    actsFor: acts[str(id.acts_for)] ?? "",
    address: str(access.address),
    present: schemes === null ? null : schemes.length ? cap([...new Set(schemes.map(schemeWords))].join(" or ")) : "Nothing",
    presentSrc: src(access, "schemes"),
    admission: ADMISSION_WORDS[str(access.admission)] ?? null,
    admissionSrc: src(access, "admission"),
    offers,
    systems,
    systemsSrc: src(s.reaches, "systems"),
    starts: t ? { onlyAsked: t.events !== undefined && t.schedules !== undefined && !events.length && !schedules.length && t.sets_own === false, events, schedules, setsOwn: t.sets_own === true } : null,
    startsSrc: src(t),
    files: {
      processed: arr(h.processed_in).length ? place(h.processed_in) : null,
      kept: typeof h.retention_max_days === "number" ? (h.retention_max_days === 0 ? "Not kept" : `${h.retention_max_days} day${h.retention_max_days === 1 ? "" : "s"} at most`) : null,
      later,
      others: processors ? (processors.length ? joinWords(processors) : "None") : null,
      src: { processed: src(h, "processed_in"), kept: src(h, "retention_max_days"), later: src(h, "memory"), others: src(h, "processors") },
    },
    refuses: lines(s.refuses?.statement),
    hands: arr<unknown>(s.refuses?.hands_over).filter((x): x is string => typeof x === "string"),
    refusesSrc: src(s.refuses),
    attested: attestation ? attestedOf(attestation, one(attestation.record) || src(s.standing)) : null,
    // A record that gives a result on a test set and no verdict of its own is already shown as that result.
    verdicts: entries.filter((e) => e.kind === "eval-record" && (typeof e.conforms === "boolean" || !tested.has(str(e.record)))).map((e) => ({ at: day(e.as_of), conforms: typeof e.conforms === "boolean" ? e.conforms : null, src: one(e.record) })),
    silent: notStated.map((path) => ({ path, words: cap(notStatedWords(path)[0]) })),
    sources: sources.map((x) => `${cap(sourceLabel(x, x.id))}, ${x.kind === "observation" ? "seen by whoever put this page together" : x.signature === "verified" ? "signature verified" : x.signature === "failed" ? "signature does not verify" : x.signature === "not_checked" ? "signature not checked" : "not signed"}`),
    assembled: doc.assembled_at ? day(doc.assembled_at) : "",
    stale: doc.stale_after ? day(doc.stale_after) : "",
    isPackage: doc.package !== undefined && doc.subject === undefined,
  };
}

/** What a design has not yet shown beside the fact it is about, so it lists the rest once. `shown` holds paths, and `price` stands for every offering's price. */
export const leftSilent = (f: Facts, shown: readonly string[]): Silent[] =>
  f.silent.filter((x) => !shown.some((p) => (p === "price" ? /^sells\.(?:.+\.)?price$/.test(x.path) : x.path === p)));
