// The page (Section 9.8): self-contained, readable without JavaScript, every
// section with its sources, silence shown as plainly as what was stated, no
// badge, and nothing presented above what the document's visibility allows.
import { describe, expect, it } from "vitest";
import { assemble } from "../assemble.js";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { factsOf } from "../facts.js";
import { DESIGNS, render } from "../render.js";
import type { AgentDoc } from "../types.js";
import { HERE, NOW, attestation, card, evalRecord, fakeFetch, signedDescriptorText, signedTerms } from "./helpers.js";

const POLICY = "https://commonagent.net/attestation/checks-0.3.json";
/** A policy of four checks, one of them resting on a recent scan. */
const policy = {
  version: "0.3.0", recent_days: 30, recent_checks: ["provenance.known-flaws"],
  areas: [{ id: "identity", name: "Identity" }, { id: "provenance", name: "Provenance" }, { id: "watching", name: "Watching" }],
  checks: [{ area: "identity", id: "unique-name", name: "Has its own name" }, { area: "provenance", id: "reviewed", name: "Reviewed by others" }, { area: "provenance", id: "known-flaws", name: "No critical flaws" }, { area: "watching", id: "alerts", name: "Alerts reach a person" }],
};
const checked = { policy: { uri: POLICY, version: "0.3.0" }, areas: { identity: { result: "passed", checks: { "unique-name": "passed" } }, provenance: { result: "not_attested", checks: { "known-flaws": { result: "passed", covers: { from: "2026-10-31", to: "2026-10-31" } } } }, watching: { result: "failed", checks: { alerts: "failed" } } }, evidence: [{ what: "vulnerability scan, OSV, 2026-10-31", digest: "4".repeat(64), producer: "An Example Attester", supports: ["provenance.known-flaws"] }] };

/** An AgentDoc with something in every place a design draws. */
const full = (): Promise<AgentDoc> => assemble({
  card: card(),
  descriptor: signedDescriptorText({
    systems: ["recipe-index", "pantry", "shop", "calendar", "mail"].map((name, i) => ({ name, access: i % 2 ? "write" : "read", needs: "to do the work" })),
    triggers: { events: [{ system: "pantry", kind: "item-low", does: "Suggests a recipe that needs less of it." }], schedules: [{ every: "week", does: "Plans the week's meals." }], sets_own: true, contacts: ["owner"] },
    compliance: [{ standard: "gdpr", scope: "as processor", attestation: { by: "Example Auditors", url: "https://auditors.example/gdpr", expires_at: "2027-03-01" } }],
  }),
  terms: [signedTerms()],
  attestations: [attestation(checked)],
  evalRecords: [evalRecord([], { offering: "suggest-recipes", evaluation_set: { name: "home-cooking", version: "3" }, result: { pass: 41, fail: 7, inconclusive: 2 } })],
  fetch: fakeFetch({ [POLICY]: policy }),
  now: NOW,
});
const plainText = (html: string): string => html.replace(/<svg width="0"[^]*?<\/svg>/, "").replace(/<[^>]+>/g, " ").replace(/&(ldquo|rdquo|rsquo|quot|#39);/g, "'").replace(/&amp;/g, "&").replace(/[’']/g, "'").replace(/\s+/g, " ");
/** One design's own part of the page, without what the three share below it. */
const partOf = (html: string, d: (typeof DESIGNS)[number]): string => {
  const at = (c: string) => html.indexOf(`<div class="${c}">`);
  const [from, to] = { label: ["L", "M"], map: ["M", "O"], overview: ["O", "S"] }[d]!;
  return html.slice(at(from!), at(to!));
};

describe("render", () => {
  it("is one self-contained page with no script and nothing fetched", async () => {
    const html = render(await assemble({ card: card(), descriptor: signedDescriptorText(), now: NOW }));
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).not.toMatch(/<script|<link |@import|onclick=/i);
    expect(html).not.toMatch(/agent ?mesh/i);
    expect(html.replace("It carries no score and no badge.", "")).not.toMatch(/\bscore\b|\bbadge\b|trust mark/i);
    expect(html).toContain("2026-11-03 12:00:00 UTC");
  });

  it("shows where each section came from, and what is not stated", async () => {
    const html = render(await assemble({ card: card(), now: NOW }));
    expect(html).toContain("from the agent card");
    expect(html).toContain("<code>access.admission</code>");
    expect(html).toContain("That is not a promise that it reaches nothing.");
    expect(html).toContain("It may still refuse you.");
    expect(html).toContain("That does not mean it is free");
  });

  it("shows an absent door as not stated, never as open", async () => {
    const doc = await assemble({ card: card(), now: NOW });
    delete doc.sections.access;
    doc.not_stated.push("access");
    const html = render(doc);
    expect(html).toContain("That is not an open door.");
  });

  it("escapes what a source says", async () => {
    const html = render(await assemble({ card: card({ name: "<img src=x onerror=alert(1)>" }), now: NOW }));
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  });

  it("shows a grant apart from a file, standing grants first", async () => {
    const desc = signedDescriptorText({
      offerings: [{
        id: "weekly-traffic", name: "Weekly traffic report", does: "Reports a week of traffic.",
        inputs: [{ name: "week", kind: "text", required: true }, { name: "property", kind: "identifier", required: true, external: true, access: "read", grant: "identity", provider: "google-analytics" }],
        outputs: [{ name: "report", kind: "text/markdown", when: "per_task" }],
      }],
    });
    const html = render(await assemble({ card: card({ skills: [] }), descriptor: desc, now: NOW }));
    expect(html).toContain("Access you grant, not files you send");
  });

  it("opens with the label, or the design the maker chose, and holds all three", async () => {
    const doc = await full();
    for (const d of DESIGNS) {
      const html = render(doc, d === "label" ? {} : { style: d });
      expect(html).toContain(`id="ad-${d}" class="pick" checked`);
      expect(html.match(/class="pick" checked/g)).toHaveLength(1);
      expect(html).toContain('<div class="L">');
      expect(html).toContain('<div class="M">');
      expect(html).toContain('<div class="O">');
    }
  });

  it("shows the same facts in every design (Section 9.8)", async () => {
    const doc = await full();
    const html = render(doc), f = factsOf(doc);
    const facts = [
      f.name, f.by, f.address, f.lead, f.files.processed!, "30 days at most", "A model API",
      ...f.offers.flatMap((o) => [o.name, ...o.get.map((t) => t.name)]), "$0.25",
      ...f.refuses.map((x) => x.split(" ").slice(0, 3).join(" ")), "a question about",
      f.attested!.by, ...f.attested!.recent.map((c) => c.name), "home cooking, version 3", "41", "7 failed|7 failed", "2 unclear",
    ];
    for (const d of DESIGNS) {
      const text = plainText(partOf(html, d)).toLowerCase();
      for (const x of facts) expect(x.split("|").some((y) => text.includes(y.toLowerCase())), `${d} leaves out ${x}`).toBe(true);
    }
  });

  it("names every failed check, and shows everything not stated, in every design", async () => {
    const dir = join(HERE, "vectors", "agentdoc");
    const docs = [await full(), await assemble({ card: card(), now: NOW }), ...readdirSync(dir).filter((x) => x.startsWith("pass-")).map((x) => (JSON.parse(readFileSync(join(dir, x), "utf8")) as { agentdoc: AgentDoc }).agentdoc)];
    /** What a design may say beside the fact in place of the general words. */
    const beside: Record<string, RegExp> = {
      access: /getting in|who it accepts|what a caller presents|how to reach it/, "access.schemes": /you need not stated|key: not stated|what a caller presents/, "access.admission": /who it accepts not stated|who it lets in/,
      reaches: /systems not stated|systems it reaches not stated|what systems it reaches/, triggers: /anything besides you not stated|what makes it act/, refuses: /it refuses, in its maker's words not stated|what it refuses/,
      standing: /checks not stated|what others have published/, handling: /processed in not stated|where your content goes/, "handling.processed_in": /processed in not stated|where it works: not stated|where your content is processed/,
      "handling.retention_max_days": /kept for not stated|how long it keeps/, "handling.memory": /used in later jobs not stated|whether it remembers/, "handling.processors": /other services that see them not stated|other services not stated|which services see/,
    };
    for (const doc of docs) {
      const html = render(doc), f = factsOf(doc);
      for (const d of DESIGNS) {
        const text = plainText(partOf(html, d)).toLowerCase();
        for (const x of f.attested?.failed ?? []) expect(text).toContain(x.toLowerCase());
        for (const x of f.silent) {
          const ok = text.includes(x.words.toLowerCase().replace(/’/g, "'")) || beside[x.path]?.test(text) || (/^sells\.(.+\.)?price$/.test(x.path) && (/price not stated/.test(text) || !f.offers.length));
          expect(ok, `${d} hides ${x.path} of ${f.name}`).toBe(true);
        }
      }
    }
  });

  it("counts one attester's results all three ways, with whose they are, and no share or grade", async () => {
    const html = render(await full());
    for (const d of DESIGNS) {
      const text = plainText(partOf(html, d));
      expect(text).toMatch(/An Example Attester/);
      expect(text).toMatch(/2 passed|Passed 2/);
      expect(text).toMatch(/1 failed|Failed 1/);
      expect(text).toMatch(/1 not confirmed|Not confirmed 1/);
      expect(text).not.toMatch(/\d+ ?%|\d+ of \d+|\d+\/\d+/);
    }
  });

  it("groups the connections past a few on the map, and keeps every one below", async () => {
    const doc = await full();
    (doc.sections.reaches as unknown as { systems: unknown[] }).systems = Array.from({ length: 15 }, (_, i) => ({ name: `system-${i + 1}`, access: "write" }));
    const html = render(doc, { style: "map" });
    expect(partOf(html, "map")).toContain("13 more systems");
    for (let i = 1; i <= 15; i++) expect(html).toContain(`system-${i}<`);
  });

  it("says once that many offers give no price", async () => {
    const offerings = Array.from({ length: 12 }, (_, i) => ({ id: `job-${i + 1}`, name: `Job ${i + 1}`, inputs: [{ name: "notes", kind: "text", required: true }], outputs: [{ name: "reply", kind: "text", when: "per_task" }] }));
    const html = render(await assemble({ card: card({ skills: [] }), descriptor: signedDescriptorText({ offerings }), now: NOW }));
    for (const d of DESIGNS) {
      const text = plainText(partOf(html, d));
      for (let i = 1; i <= 12; i++) expect(text, `${d} leaves out Job ${i}`).toMatch(new RegExp(`Job ${i}\\b`));
      expect((text.match(/prices? not stated/gi) ?? []).length, d).toBeLessThanOrEqual(4);
    }
  });

  it("gives a price in words and a compliance claim as the operator's own", async () => {
    const html = render(await full());
    expect(html).toContain("$0.25");
    expect(html).not.toMatch(/amount_micro|\{&quot;|\{"/);
    expect(html).toContain("<b>GDPR</b>, as processor. The operator's own word, naming Example Auditors");
  });

  it("adds a host's links and the document's address, and no link that could run", async () => {
    const html = render(await full(), { json: "/a/x/agentdoc.json", links: [{ label: "Send it work", href: "/send" }, { label: "Bad", href: "javascript:alert(1)" }], embed: true });
    expect(html).toContain('href="/a/x/agentdoc.json" target="_top"');
    expect(html).toContain('href="/send" target="_top">Send it work');
    expect(html).not.toContain("javascript:");
  });

  it("keeps what the host adds apart from the document, and above every design where it is a notice", async () => {
    const html = render(await full(), { name: "Kitchen helper", host: { name: "Example Host", notices: ["Paused. Messages wait <until> it resumes."], parts: [{ title: "How to call it", items: ["Ask the host for a key"], code: "send(\"<hello>\")" }] } });
    expect(html).toContain("<h1>Kitchen helper</h1>");
    expect(html.indexOf("Paused. Messages wait &lt;until&gt; it resumes.")).toBeLessThan(html.indexOf('<div class="L">'));
    expect(html).toContain("From Example Host. This is not part of the AgentDoc.");
    expect(html).toContain("send(&quot;&lt;hello&gt;&quot;)");
  });

  it("says once that an agent acts only when asked", async () => {
    const html = render(await assemble({ card: card(), descriptor: signedDescriptorText({ triggers: { events: [], schedules: [], sets_own: false, contacts: [] } }), now: NOW }));
    expect(html).toContain("It acts only when it is sent a request.");
    expect(html).not.toContain("When it acts on its own, it contacts");
  });
});
