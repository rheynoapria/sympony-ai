import { afterAll, afterEach, describe, expect, test } from 'bun:test';

let clock = 1000;
let raf = [];
let timers = [];
// bun shares globals across test files: keep the originals for afterAll
const saved = {
  window: globalThis.window, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout,
  requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame,
  now: performance.now, random: Math.random,
};
globalThis.window = { matchMedia: () => ({ matches: false }), devicePixelRatio: 1 };
globalThis.requestAnimationFrame = (f) => { raf.push(f); return raf.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.setTimeout = (fn, ms) => { const t = { at: clock + (ms || 0), fn }; timers.push(t); return t; };
globalThis.clearTimeout = (t) => { timers = timers.filter((x) => x !== t); };
performance.now = () => clock;
Math.random = () => 0.999; // blinks wait the longest (5.5 s); no random double blink
require('../pony.js');
const P = window.Pony;

const ctx = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : ctx), apply: () => ctx, set: () => true });
const canvas = (c = ctx) => ({ getContext: () => c, getBoundingClientRect: () => ({ width: 104, height: 96 }), isConnected: true,
  offsetWidth: 104, offsetHeight: 96, width: 0, height: 0, getAttribute: () => null });
// a context that records the fillStyle values set on it (a spark sets its own colour; Math.random is pinned, so one)
const SPARK_COLORS = ['#ffd60a', '#ff6b9a', '#64d2ff', '#30d158', '#bf5af2'];
const recorder = () => {
  const fills = [];
  const c = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : c), apply: () => c,
    set: (_, k, v) => { if (k === 'fillStyle') fills.push(v); return true; } });
  return { c, sparks: () => fills.filter((f) => SPARK_COLORS.includes(f)).length, clear: () => fills.splice(0) };
};
// a context that records the y of the body's translate, ctx.translate(ox, floor + b.y): the call that opens
// translate, rotate, scale, translate(0, -bot). That is the vertical offset Pony is drawn at, frame by frame.
const bodyY = () => {
  const ys = [];
  const calls = [];
  const c = new Proxy(function () {}, { get: (_, k) => {
    if (k === Symbol.toPrimitive) return () => 0;
    return (...args) => {
      calls.push({ k, args });
      if (calls.length > 4) calls.shift();
      if (k === 'translate' && args[0] === 0 && calls.length === 4 && calls[0].k === 'translate' && calls[1].k === 'rotate' && calls[2].k === 'scale') ys.push(calls[0].args[1]);
      return c;
    };
  }, set: () => true });
  return { c, ys, clear: () => ys.splice(0) };
};
const mounts = [];
const track = (h) => (mounts.push(h), h);
const swingMount = (mood = 'idle') => track(P.mount(canvas(), { swing: true, scale: 0.58, hop: 0.35, shadow: false, mood }));
// one 60 fps frame: fire due timers, then the queued animation frames
function frame() {
  clock += 1000 / 60;
  const due = timers.filter((t) => t.at <= clock);
  timers = timers.filter((t) => t.at > clock);
  due.forEach((t) => t.fn());
  raf.splice(0).forEach((f) => f(clock));
}
// run frames for `ms`, returning h.swing() after each one
const run = (h, ms) => Array.from({ length: Math.round(ms / (1000 / 60)) }, () => (frame(), h.swing()));
const angles = (s) => s.map((x) => x.angle);
const drops = (s) => s.map((x) => x.drop);
const resting = () => raf.length === 0;
const peak = (a) => Math.max(...a.map(Math.abs));

describe('Pony swing', () => {
  // the raf queue is shared, so a mount left running would stop resting() from reflecting the next test's mount
  afterEach(() => { mounts.splice(0).forEach((h) => h.destroy()); frame(); });
  afterAll(() => {
    Object.assign(globalThis, { window: saved.window, setTimeout: saved.setTimeout, clearTimeout: saved.clearTimeout,
      requestAnimationFrame: saved.requestAnimationFrame, cancelAnimationFrame: saved.cancelAnimationFrame });
    performance.now = saved.now;
    Math.random = saved.random;
  });

  test('swingAim drives music, think and listening only', () => {
    expect(P.swingAim('music', 1 / (4 * 1.9))).toBeCloseTo(4, 5);
    expect(P.swingAim('think', 1)).toBeCloseTo(1.5, 5);
    expect(P.swingAim('listening', 0.5)).toBeCloseTo(3, 5);
    for (const m of ['idle', 'sleep', 'done', 'attention']) expect(P.swingAim(m, 0.37)).toBe(0);
    expect(P.SWING_MAX).toBe(8);
  });

  test('a nudge swings the seat, then the frame loop stops', () => {
    const h = swingMount();
    run(h, 500);
    h.nudge(1500);
    const a = angles(run(h, 4000));
    expect(peak(a)).toBeGreaterThan(3);
    expect(peak(a)).toBeLessThanOrEqual(8);
    expect(resting()).toBe(true);
  });

  test('a nudge to the right swings the seat to the right (negative angle), a nudge to the left the other way', () => {
    const right = swingMount();
    run(right, 500);
    right.nudge(1500);
    const a = angles(run(right, 4000));
    expect(Math.min(...a)).toBeLessThan(-3);
    expect(Math.max(...a)).toBeLessThan(3);
    const left = swingMount();
    run(left, 500);
    left.nudge(-1500);
    const b = angles(run(left, 4000));
    expect(Math.max(...b)).toBeGreaterThan(3);
    expect(Math.min(...b)).toBeGreaterThan(-3);
  });

  test('music keeps swinging within its amplitude', () => {
    const h = swingMount('music');
    const a = angles(run(h, 2000)).slice(60);
    expect(peak(a)).toBeGreaterThan(3);
    expect(peak(a)).toBeLessThan(4.5);
    expect(resting()).toBe(false);
  });

  test('think swings slowly within 1.5 degrees', () => {
    const h = swingMount('think');
    const a = angles(run(h, 4000)).slice(60);
    expect(peak(a)).toBeGreaterThan(0.8);
    expect(peak(a)).toBeLessThan(1.8);
  });

  test('sleep brings the swing to a stop', () => {
    const h = swingMount();
    h.nudge(1500);
    run(h, 200);
    h.setMood('sleep');
    const a = angles(run(h, 2500));
    expect(Math.abs(a[a.length - 1])).toBeLessThan(0.1);
  });

  test('switching mood mid-swing never jumps', () => {
    const h = swingMount('music');
    run(h, 1000);
    h.setMood('idle');
    const a = angles(run(h, 600));
    for (let i = 1; i < a.length; i++) expect(Math.abs(a[i] - a[i - 1])).toBeLessThan(1.0);
  });

  test('mounts without swing are unchanged', () => {
    const h = track(P.mount(canvas(), { mood: 'idle' }));
    h.nudge(1500);
    for (const s of run(h, 300)) expect(s).toEqual({ angle: 0, drop: 0 });
    expect(drops(run(h, 60)).every((d) => d === 0)).toBe(true);
  });

  test('a poke from the left pushes the seat right, then settles', () => {
    const h = swingMount();
    run(h, 300);
    h.poke(10);
    const a = angles(run(h, 4000));
    expect(Math.min(...a)).toBeGreaterThan(-8);
    expect(Math.min(...a)).toBeLessThan(-6);
    expect(Math.max(...a)).toBeLessThan(6);
    expect(resting()).toBe(true);
  });

  test('a poke from the right pushes the seat left', () => {
    const h = swingMount();
    run(h, 300);
    h.poke(94);
    const a = angles(run(h, 4000));
    expect(Math.max(...a)).toBeGreaterThan(6);
    expect(Math.max(...a)).toBeLessThan(8.01);
  });

  test('done hops twice on the seat', () => {
    const h = swingMount();
    run(h, 300);
    h.setMood('done');
    const s = run(h, 4000);
    const d = drops(s);
    let up = 0;
    for (let i = 1; i < d.length; i++) if (d[i - 1] <= 1 && d[i] > 1) up++;
    expect(up).toBe(2);
    expect(peak(angles(s))).toBeLessThanOrEqual(8);
  });

  test('done sparks while shown (the spy sees them)', () => {
    const rec = recorder();
    const h = track(P.mount(canvas(rec.c), { swing: true, scale: 0.58, hop: 0.35, shadow: false }));
    run(h, 300);
    h.enter();
    run(h, 300);
    rec.clear();
    h.setMood('done');
    run(h, 100);
    expect(rec.sparks()).toBeGreaterThan(0);
  });

  test('a done set while hidden leaves no sparks or second hop for the next entry', () => {
    const rec = recorder();
    const h = track(P.mount(canvas(rec.c), { swing: true, scale: 0.58, hop: 0.35, shadow: false }));
    run(h, 300);
    h.pause();
    h.setMood('done');
    run(h, 1500); // the scripted second hop fires meanwhile; nothing ages while paused
    h.resume();
    h.enter();
    rec.clear();
    const d = drops(run(h, 3000));
    expect(rec.sparks()).toBe(0);
    let up = 0;
    for (let i = 1; i < d.length; i++) if (d[i - 1] <= 1 && d[i] > 1) up++;
    expect(up).toBe(1); // only the landing bounce
  });

  test('done after an entry still hops exactly twice', () => {
    const h = swingMount();
    run(h, 300);
    h.enter();
    run(h, 1000); // the landing bounce has settled
    h.setMood('done');
    const d = drops(run(h, 4000));
    let up = 0;
    for (let i = 1; i < d.length; i++) if (d[i - 1] <= 1 && d[i] > 1) up++;
    expect(up).toBe(2);
  });

  test('a done right after the entry keeps its first kick', () => {
    const h = swingMount();
    run(h, 300);
    h.enter(); // (the peek enters, then sets the mood)
    h.setMood('done');
    // the entry's tilt is 4 degrees at rest; the hop's kick must push it further, not be zeroed by the entry
    expect(Math.max(...angles(run(h, 100)))).toBeGreaterThan(4.8);
  });

  test('waking from sleep kicks the swing a little', () => {
    const h = swingMount('sleep');
    run(h, 1000);
    h.setMood('idle');
    const p = peak(angles(run(h, 1000)));
    expect(p).toBeGreaterThan(0.8);
    expect(p).toBeLessThan(4);
  });

  test('enter starts tilted, bounces the seat once, then settles', () => {
    const h = swingMount();
    run(h, 500);
    h.enter();
    expect(run(h, 17)[0].angle).toBeGreaterThanOrEqual(3.5);
    const m = Math.max(...drops(run(h, 700)));
    expect(m).toBeGreaterThan(1);
    expect(m).toBeLessThan(4);
    run(h, 1200 - 17 - 700);
    expect(Math.abs(h.swing().angle)).toBeLessThan(0.5);
  });

  test('exit dips the seat by 4 px, enter lifts it back', () => {
    const h = swingMount();
    run(h, 300);
    h.exit();
    const d = drops(run(h, 1000));
    expect(d[d.length - 1]).toBeCloseTo(4, 0);
    h.enter();
    const e = drops(run(h, 1500));
    expect(Math.abs(e[e.length - 1])).toBeLessThan(0.2);
  });

  // an entry starts clean: motion armed while the peek was hidden must not replay when it shows again
  // (pause while hidden, let a 'done' timer fire during the pause, show again; returns Pony's own vertical offset for each frame drawn after)
  const hiddenHop = (h, rec, enter) => {
    run(h, 300);
    h.pause();
    h.setMood('done'); // arms hop(1) on a real 110 ms timer (the scripted pair on a swing)
    run(h, 500); // the timers fire while paused; no frame is drawn
    h.setMood('idle');
    h.resume();
    if (enter) h.enter();
    rec.clear();
    const s = run(h, 1000);
    // the swing's floor is its seat top, which bounces on landing: take that out, what is left is Pony's own lift
    return rec.ys.map((y, i) => y - (s[i] ? s[i].drop : 0));
  };
  const plainRec = (rec) => track(P.mount(canvas(rec.c), { mood: 'idle' }));
  const swingRec = (rec) => track(P.mount(canvas(rec.c), { swing: true, scale: 0.58, hop: 0.35, shadow: false, mood: 'idle' }));
  const jumped = (ys) => Math.min(...ys) < Math.max(...ys) - 0.5; // the body left its floor

  test('control: shown again WITHOUT enter(), a plain mount or a swing replays the hop it armed while paused', () => {
    for (const make of [plainRec, swingRec]) {
      const rec = bodyY();
      expect(jumped(hiddenHop(make(rec), rec, false))).toBe(true);
    }
  });

  test("a plain mount's enter() drops a hop left from while it was paused", () => {
    const rec = bodyY();
    const ys = hiddenHop(plainRec(rec), rec, true);
    expect(ys.length).toBeGreaterThan(30); // it did draw
    expect(jumped(ys)).toBe(false);
  });

  test("a swing mount's enter() drops it too, and still tilts and lands as before", () => {
    const rec = bodyY();
    const ys = hiddenHop(swingRec(rec), rec, true);
    expect(ys.length).toBeGreaterThan(30);
    expect(jumped(ys)).toBe(false);
    const g = swingRec(bodyY());
    run(g, 500);
    g.enter();
    expect(run(g, 17)[0].angle).toBeGreaterThanOrEqual(3.5);
  });

  test("after enter() a plain mount's frame loop stops: no squash target left hanging", () => {
    const rec = bodyY();
    const h = plainRec(rec);
    hiddenHop(h, rec, true);
    run(h, 3000);
    expect(resting()).toBe(true);
  });
});
