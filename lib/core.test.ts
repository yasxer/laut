/* npm test */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fault, judge, rules, toks, type Marks } from "./core.ts";
import { plain, TEXTS, TOPICS } from "./texts.ts";

type Opt = { strict?: boolean; gap?: boolean; S?: Marks; pos?: number };
function read(text: string, heard: string[], { strict, gap = false, S = [], pos = 0 }: Opt = {}) {
  rules.lenient = !strict;
  const W = toks(text), j = judge(heard, W, S, pos, gap)!, f = fault(j.r, S, j.m);
  rules.lenient = true;
  return f ? `${W[f.k]} ${f.s === "bad" ? "<- " + f.h : "skipped"}` : "fine";
}
const cases: [string, string, string, string[], Opt?][] = [
  // read correctly, but the recogniser wrote it differently: must not stop
  ["homophones", "fine", "Er war seit gestern in der Stadt", ["er wahr seid gestern in der statt"]],
  ["den for dem", "fine", "Ich fahre mit dem Bus", ["ich fahre mit den Bus"]],
  ["digits", "fine", "Um acht Uhr habe ich zwanzig Euro", ["um 8:00 Uhr habe ich 20 €"]],
  ["split compound", "fine", "Das Vorstellungsgespräch war gut", ["das Vor stellungs Gespräch war gut"]],
  ["short word lost by the recogniser", "fine", "Heute weiß ich dass man lernt", ["heute weiß dass man lernt"]],
  ["right in the second version", "fine", "Die Küche ist eng", ["die Kirche ist eng", "die Küche ist eng"]],
  ["words lost while the microphone reopened", "fine", "Mein Bruder wohnt lange hier", ["wohnt lange hier"], { gap: true }],
  ["second try, nearly right", "fine", "Man braucht vor allem", ["brauch"], { S: [{ s: "ok" }, { s: "bad", h: "brauchen" }], pos: 1 }],
  ["halb acht written as a clock time", "fine", "Es ist halb acht und ich warte", ["es ist 7:30 Uhr und ich warte"]],
  ["first consonant misheard", "fine", "Ich wache früh auf", ["ich mache früh auf"]],
  ["reader went on after a stop", "fine", "Ich möchte einen Tee mit Zitrone bitte wir teilen einen Kuchen", ["teilen einen Kuchen"], { gap: true, S: [{ s: "ok" }, { s: "bad", h: "mochte" }], pos: 1 }],
  ["went on, first word garbled", "fine", "Ein Mann hat großen Baum die Miete kostet sechshundert Euro im Monat", ["so im Monat"], { gap: true, S: [{ s: "ok" }, { s: "bad", h: "x" }], pos: 1 }],
  // really wrong: must stop
  ["went on, then a new mistake", "schön <- schon", "Die Küche ist gelb das finde ich schön", ["finde ich schon", "ich schon"], { gap: true, S: [{ s: "ok" }, { s: "bad", h: "kuche" }], pos: 1 }],
  ["mein for dein", "dein <- mein", "Das ist dein Buch", ["das ist mein Buch"]],
  ["Haus for Maus", "maus <- haus", "Die Maus ist klein", ["die Haus ist klein"]],
  ["wrong again after a stop", "küche <- kuchen", "Die Küche ist eng", ["Kuchen ist eng"], { gap: true, S: [{ s: "ok" }, { s: "bad", h: "kuchen" }], pos: 1 }],
  ["line skipped while the microphone was open", "und skipped", "Ich gehe heim und wir essen dann ein Brot mit Butter", ["ich gehe heim ein Brot mit Butter"]],
  ["Kuchen for Küche", "küche <- kuchen", "Die Küche ist eng", ["die Kuchen ist eng"]],
  ["schon for schön", "schön <- schon", "Das ist schön hier", ["das ist schon hier"]],
  ["hatte for hätte", "hätte <- hatte", "Ich hätte gern Tee", ["ich hatte gern Tee"]],
  ["long word skipped", "geduld skipped", "Man braucht Geduld und Zeit", ["man braucht und Zeit"]],
  ["same mistake twice", "braucht <- brauchen", "Man braucht vor allem", ["brauchen"], { S: [{ s: "ok" }, { s: "bad", h: "brauchen" }], pos: 1 }],
  ["strict: den for dem", "dem <- den", "Ich fahre mit dem Bus", ["ich fahre mit den Bus"], { strict: true }],
];
for (const [name, want, text, heard, opt] of cases) test(name, () => assert.equal(read(text, heard, opt), want));

test("1000 different texts in 40 topics", () => {
  assert.equal(TOPICS.length, 40);
  assert.equal(new Set(TEXTS.map(plain)).size, 1000);
  for (const t of TEXTS) {
    assert.equal(t.lines.length, 6);
    for (const l of t.lines) assert.ok(l.de && /[ء-ي]/.test(l.ar) && !/[{}\d]|undefined/.test(l.de + l.ar), JSON.stringify(l));
  }
});
test("a perfect reading is never stopped", () => {
  for (const t of TEXTS) assert.equal(read(plain(t), [plain(t)]), "fine", t.id);
});
