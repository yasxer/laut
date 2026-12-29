import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { Reader } from "./reader.ts";
import { speak } from "./speech.ts";

class Mic {
  static active: Mic;
  stops = 0;
  onstart?: () => void;
  onend?: () => void;
  onresult?: (e: { results: unknown[] }) => void;
  start() { Mic.active = this; this.onstart?.(); }
  stop() { this.stops++; }
  abort() { this.onend?.(); }
  hear(transcript: string, isFinal = false) {
    this.onresult?.({ results: [Object.assign([{ transcript }], { isFinal })] });
  }
}

function session(t: TestContext) {
  t.mock.timers.enable({ apis: ["Date", "setInterval", "setTimeout"], now: 10000 });
  Object.defineProperty(navigator, "userAgent", { value: "iPhone Safari", configurable: true });
  Object.defineProperty(globalThis, "localStorage", {
    value: { getItem: () => null, setItem() {} }, configurable: true,
  });
  Object.assign(globalThis, {
    window: { webkitSpeechRecognition: Mic },
    document: { documentElement: { dataset: {} } },
  });
  const reader = new Reader({ id: "test", title: "Im Café", lines: [{ de: "Heute gehe ich mit Lisa ins Café.", ar: "" }] });
  t.after(() => reader.cancel());
  reader.start();
  return { reader, mic: Mic.active, tick: (ms: number) => t.mock.timers.tick(ms) };
}

test("iOS can revise a partial word without the reader closing the microphone", (t) => {
  const { mic, reader, tick } = session(t);
  mic.hear("Heute gehe ich mit Peter ins");
  tick(900);
  mic.hear("Heute gehe ich mit Peter ins Café");
  tick(900);
  mic.hear("Heute gehe ich mit Lisa ins", true);
  tick(2000);
  assert.equal(mic.stops, 0);
  assert.equal(reader.get().at, 6);
  assert.equal(reader.get().waiting, -1);
});

test("a real mistake still triggers a correction", (t) => {
  const { mic, reader, tick } = session(t);
  mic.hear("Heute gehe ich mit Peter ins");
  tick(1600);
  assert.equal(mic.stops, 1);
  mic.hear("Heute gehe ich mit Peter ins", true);
  assert.equal(reader.get().waiting, 4);
  assert.equal(reader.get().say.k, "fix");
});

test("a missing end event keeps the latest revision, even across a microphone restart", (t) => {
  const { mic, reader, tick } = session(t);
  mic.hear("Heute gehe ich mit Peter ins");
  tick(1600);
  mic.hear("Heute gehe ich mit Lisa");
  tick(1600);
  tick(400);
  assert.notEqual(Mic.active, mic);
  Mic.active.hear("ins", true);
  assert.equal(reader.get().at, 6);
  assert.equal(reader.get().waiting, -1);
});

test("silence before a final transcript preserves the place in the sentence", (t) => {
  const { mic, reader, tick } = session(t);
  mic.hear("Heute gehe ich mit Lisa");
  tick(9600);
  assert.equal(mic.stops, 1);
  mic.onend?.();
  tick(400);
  assert.notEqual(Mic.active, mic);
  Mic.active.hear("ins", true);
  assert.equal(reader.get().at, 6);
  assert.equal(reader.get().marks.filter(m => m?.s === "ok").length, 6);
});

test("stopping without a browser response scores the last words", (t) => {
  const { mic, reader, tick } = session(t);
  mic.hear("Heute gehe ich mit Lisa ins Café");
  reader.stop();
  tick(2600);
  assert.equal(reader.get().result?.acc, 100);
  assert.equal(reader.get().on, false);
});

test("a playback error after start retries the same sentence before the next one", async (t) => {
  const { tick } = session(t);
  const spoken: string[] = [];
  class Voice {
    text: string;
    constructor(text: string) { this.text = text; }
  }
  Object.assign(globalThis, { SpeechSynthesisUtterance: Voice });
  Object.assign(window, { speechSynthesis: {
    getVoices: () => [],
    cancel() {},
    speak(u: SpeechSynthesisUtterance) {
      spoken.push(u.text);
      u.onstart?.(new Event("start") as SpeechSynthesisEvent);
      if (spoken.length === 1) u.onerror?.(new Event("error") as SpeechSynthesisErrorEvent);
      else u.onend?.(new Event("end") as SpeechSynthesisEvent);
    },
  } });
  const done = speak(["Hallo", "Welt"]);
  await Promise.resolve();
  tick(200);
  assert.equal(await done, true);
  assert.deepEqual(spoken, ["Hallo", "Hallo", "Welt"]);
});
