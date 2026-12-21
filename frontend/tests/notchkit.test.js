import { describe, expect, test } from 'bun:test';

const K = require('../notchkit.js');

describe('meterLevel and meter', () => {
  test('maps load thresholds <50, <70, <85, >=85', () => {
    expect(K.meterLevel(49)).toBe(1);
    expect(K.meterLevel(50)).toBe(2);
    expect(K.meterLevel(69)).toBe(2);
    expect(K.meterLevel(70)).toBe(3);
    expect(K.meterLevel(84)).toBe(3);
    expect(K.meterLevel(85)).toBe(4);
  });

  test('maps inverse battery levels and CSS var helper', () => {
    expect(K.meterLevel(86, true)).toBe(1);
    expect(K.meterLevel(45, true)).toBe(2);
    expect(K.meterLevel(18, true)).toBe(3);
    expect(K.meterLevel(8, true)).toBe(4);
    expect(K.meter(23)).toBe('var(--m1)');
    expect(K.meter(8, true)).toBe('var(--m4)');
  });
});

describe('springCurve', () => {
  test('returns 49-point linear() spring curve with overshoot and settling duration', () => {
    const s = K.springCurve();
    expect(s.css.startsWith('linear(0,')).toBe(true);
    expect(s.css.endsWith(', 1)')).toBe(true);
    const body = s.css.slice('linear('.length, -1);
    const nums = body.split(',').map((p) => parseFloat(p.trim()));
    expect(nums.length).toBe(49);
    expect(nums[0]).toBe(0);
    expect(nums[nums.length - 1]).toBe(1);
    expect(s.dur).toBeGreaterThan(0.5);
    expect(s.dur).toBeLessThan(0.8);
    expect(nums.some((n) => n > 1)).toBe(true);
  });
});

describe('CARD_SIZES and packCards', () => {
  test('declares exact grid footprints for all 25 modules plus hitl', () => {
    expect(K.CARD_SIZES.home).toEqual([4, 2]);
    expect(K.CARD_SIZES.prayer).toEqual([1, 2]);
    expect(K.CARD_SIZES.calendar).toEqual([2, 2]);
    for (const id of ['chat', 'todo', 'control', 'shelf', 'stats', 'translate', 'notifs', 'launcher', 'feed', 'hitl']) {
      expect(K.CARD_SIZES[id]).toEqual([2, 1]);
    }
    for (const id of ['notes', 'pomodoro', 'weather', 'health', 'dayprogress', 'aiusage', 'screentime', 'bluetooth', 'github', 'radio', 'bookmarks', 'worldclock', 'teleprompter']) {
      expect(K.CARD_SIZES[id]).toEqual([1, 1]);
    }
  });

  test('packs the owner ON order into 4 exact pages with backfilling and home on its own page', () => {
    const order = [
      'prayer', 'home', 'calendar', 'chat', 'todo', 'notes', 'control',
      'shelf', 'pomodoro', 'weather', 'health', 'dayprogress', 'aiusage',
      'screentime', 'stats',
    ];
    const pages = K.packCards(order);
    expect(pages.map((p) => p.cards.map((c) => c.id))).toEqual([
      ['prayer', 'calendar', 'notes', 'pomodoro'],
      ['home'],
      ['chat', 'todo', 'control', 'shelf'],
      ['weather', 'health', 'dayprogress', 'aiusage', 'screentime', 'stats'],
    ]);
    expect(pages[0].cards).toEqual([
      { id: 'prayer', x: 0, y: 0, w: 1, h: 2 },
      { id: 'calendar', x: 1, y: 0, w: 2, h: 2 },
      { id: 'notes', x: 3, y: 0, w: 1, h: 1 },
      { id: 'pomodoro', x: 3, y: 1, w: 1, h: 1 },
    ]);
    expect(pages[1].cards).toEqual([{ id: 'home', x: 0, y: 0, w: 4, h: 2 }]);
  });

  test('puts hitl 2x1 first when pending, handles empty and duplicates', () => {
    expect(K.packCards([])).toEqual([]);
    const withHitl = K.packCards(['prayer', 'notes', 'notes'], { hitl: true });
    expect(withHitl[0].cards[0]).toEqual({ id: 'hitl', x: 0, y: 0, w: 2, h: 1 });
    expect(withHitl[0].cards.map((c) => c.id)).toEqual(['hitl', 'prayer', 'notes']);
  });
});

describe('sectionOrder', () => {
  test('preserves ON order including home, prepends hitl when pending, deduplicates', () => {
    expect(K.sectionOrder([])).toEqual([]);
    expect(K.sectionOrder([], { hitl: true })).toEqual(['hitl']);
    expect(K.sectionOrder(['prayer', 'home', 'calendar', 'home', 'todo'])).toEqual([
      'prayer', 'home', 'calendar', 'todo',
    ]);
    expect(K.sectionOrder(['prayer', 'home', 'calendar'], { hitl: true })).toEqual([
      'hitl', 'prayer', 'home', 'calendar',
    ]);
  });
});

describe('splitActivities', () => {
  test('pins list[1] to bubble and rotates main across [list[0], ...list.slice(2)]', () => {
    expect(K.splitActivities([], 0)).toEqual({ main: null, bubble: null });
    expect(K.splitActivities(['music'], 3)).toEqual({ main: 'music', bubble: null });
    expect(K.splitActivities(['music', 'timer'], 1)).toEqual({ main: 'music', bubble: 'timer' });
    expect(K.splitActivities(['music', 'timer', 'prayer'], 1)).toEqual({ main: 'prayer', bubble: 'timer' });
    expect(K.splitActivities(['music', 'timer', 'prayer'], 0)).toEqual({ main: 'music', bubble: 'timer' });
  });
});

describe('shellState', () => {
  test('evaluates precedence order accurately', () => {
    expect(K.shellState({ alert: true, form: 'hidden' })).toBe('alert');
    expect(K.shellState({ open: true, fg: 'full', win: true })).toBe('open');
    expect(K.shellState({ summoned: true, form: 'hidden' })).toBe('summoned');
    expect(K.shellState({ form: 'hidden' })).toBe('hidden');
    expect(K.shellState({ win: true, fg: 'max', form: 'notch' })).toBe('tuck');
    expect(K.shellState({ win: true, fg: 'max', form: 'notch', reserveTop: true })).toBe('pill');
    expect(K.shellState({ win: true, fg: 'full', form: 'drawer' })).toBe('handle');
    expect(K.shellState({ fg: 'full', hideInFullscreen: true, form: 'notch' })).toBe('hidden');
    expect(K.shellState({ fg: 'full', form: 'notch' })).toBe('pill');
    expect(K.shellState({ autoHidden: true })).toBe('tuck');
    expect(K.shellState({ tucked: true })).toBe('tuck');
    expect(K.shellState({ form: 'drawer' })).toBe('handle');
    expect(K.shellState({ stepAside: true })).toBe('aside');
    expect(K.shellState({})).toBe('pill');
  });
});

describe('WAVES, waveTune, and agentBundle', () => {
  test('waveTune falls back to WAVES.tide and agentBundle maps agents to bundle ids', () => {
    expect(K.waveTune('x')).toEqual(K.WAVES.tide);
    expect(K.waveTune('horizon')).toEqual(K.WAVES.horizon);
    expect(K.waveTune('classic')).toEqual(K.WAVES.classic);
    expect(K.agentBundle('Claude Code')).toBe('com.anthropic.claudefordesktop');
    expect(K.agentBundle('OpenAI Codex')).toBe('com.openai.codex');
    expect(K.agentBundle('unknown-cli')).toBe('com.apple.Terminal');
  });
});

describe('ponyMood', () => {
  test('enforces precedence attention > listening > think > done > music > sleep > idle and handles reduced input', () => {
    const now = 10_000;
    // attention > listening > think (both asking and cardWaiting)
    expect(K.ponyMood({ asking: true, listening: true, thinking: true, doneUntil: now + 5000, now, playing: true, idleMs: 900_000, locked: true })).toBe('attention');
    expect(K.ponyMood({ cardWaiting: true, listening: true, thinking: true, now })).toBe('attention');
    // listening > think
    expect(K.ponyMood({ listening: true, thinking: true, doneUntil: now + 5000, now, playing: true })).toBe('listening');
    // think > done
    expect(K.ponyMood({ thinking: true, doneUntil: now + 5000, now, playing: true, idleMs: 900_000 })).toBe('think');
    // done > music
    expect(K.ponyMood({ doneUntil: now + 1000, now, playing: true, idleMs: 900_000 })).toBe('done');
    // music > sleep
    expect(K.ponyMood({ doneUntil: now - 1, now, playing: true, idleMs: 900_000, locked: true })).toBe('music');
    // sleep > idle (via idleMs >= 600000 or locked)
    expect(K.ponyMood({ now, idleMs: 600_000 })).toBe('sleep');
    expect(K.ponyMood({ now, locked: true })).toBe('sleep');
    // idle fallback and reduced input
    expect(K.ponyMood({ now, idleMs: 599_999 })).toBe('idle');
    expect(K.ponyMood({})).toBe('idle');
    expect(K.ponyMood()).toBe('idle');
  });
});

describe('voiceBars', () => {
  test('returns 24 bars with 0.08 floor on silence and clamps loud input to 1', () => {
    const silent = K.voiceBars([0, 0, 0, 0], 24);
    expect(silent.length).toBe(24);
    for (const v of silent) expect(v).toBeCloseTo(0.08, 4);

    const empty = K.voiceBars([], 24);
    expect(empty.length).toBe(24);
    for (const v of empty) expect(v).toBeCloseTo(0.08, 4);

    const loud = K.voiceBars(Array(30).fill(5.0));
    expect(loud.length).toBe(24);
    for (const v of loud) expect(v).toBe(1);

    const mid = K.voiceBars([0.05, 0.1, 0.2], 24);
    expect(mid.length).toBe(24);
    expect(mid[23]).toBeGreaterThan(mid[0]);
    expect(mid[23]).toBeLessThanOrEqual(1);
  });
});

describe('YouTube video mode', () => {
  test('ytView', () => {
    const m = { active: true, video: 'VgSWAOb7JTQ' };
    expect(K.ytView(m, {}, new Set(), new Set())).toBe(true);
    expect(K.ytView(m, { ytVideo: false }, new Set(), new Set())).toBe(false);
    expect(K.ytView(m, {}, new Set(['VgSWAOb7JTQ']), new Set())).toBe(false);
    expect(K.ytView(m, {}, new Set(), new Set(['VgSWAOb7JTQ']))).toBe(false);
    expect(K.ytView({ active: true, video: null }, {}, new Set(), new Set())).toBe(false);
    expect(K.ytView({ active: false, video: 'VgSWAOb7JTQ' }, {}, new Set(), new Set())).toBe(false);
  });
  test('sync_paused_pauses_and_no_seek_under_threshold', () => {
    expect(K.ytSync({ t: 40.5, d: 267, target: 40, npDur: 267, playing: false, state: 2 })).toMatchObject({ ad: false, seek: null, play: false, nudge: 1 });
    // far off: a seek to the tab, `lead` ahead while playing
    expect(K.ytSync({ t: 40, d: 267, target: 42, npDur: 267, playing: true })).toMatchObject({ ad: false, seek: 42, play: true });
    expect(K.ytSync({ t: 40, d: 267, target: 42, npDur: 267, playing: true, lead: 0.3 }).seek).toBe(42.3);
    expect(K.ytSync({ t: 40, d: 267, target: 41.4, npDur: 267, playing: true }).seek).toBe(null);
    // settling (buffering, just seeked): left alone
    expect(K.ytSync({ t: 40, d: 267, target: 45, npDur: 267, playing: true, settling: true })).toMatchObject({ seek: null, nudge: 1 });
  });
  test('ytSync counts the time since the copy last reported', () => {
    // reported 40.0 half a second ago while playing: it's at 40.5 now, as the tab is
    expect(K.ytSync({ t: 40, ageMs: 500, state: 1, d: 267, target: 40.5, npDur: 267, playing: true })).toMatchObject({ seek: null, nudge: 1 });
    // paused (state 2): where it reported
    expect(K.ytSync({ t: 40, ageMs: 500, state: 2, d: 267, target: 40, npDur: 267, playing: false }).drift).toBe(0);
  });
  test('ytSync nudges a little off instead of jumping', () => {
    // 0.4 s ahead: slower until back; 0.4 s behind: faster
    expect(K.ytSync({ t: 40.4, d: 267, target: 40, npDur: 267, playing: true })).toMatchObject({ seek: null, nudge: 0.75 });
    expect(K.ytSync({ t: 40, d: 267, target: 40.4, npDur: 267, playing: true })).toMatchObject({ seek: null, nudge: 1.25 });
    // within 0.08 s: in step; nudging goes on down to 0.03 s (0.1 s behind is caught up)
    expect(K.ytSync({ t: 40.05, d: 267, target: 40, npDur: 267, playing: true }).nudge).toBe(1);
    expect(K.ytSync({ t: 40, d: 267, target: 40.1, npDur: 267, playing: true }).nudge).toBe(1.25);
    expect(K.ytSync({ t: 40.05, d: 267, target: 40, npDur: 267, playing: true, nudging: true }).nudge).toBe(0.75);
    expect(K.ytSync({ t: 40.02, d: 267, target: 40, npDur: 267, playing: true, nudging: true }).nudge).toBe(1);
    // paused: never nudged
    expect(K.ytSync({ t: 40.4, d: 267, target: 40, npDur: 267, playing: false, state: 2 }).nudge).toBe(1);
  });
  test('ytSync leaves a live tab alone', () => {
    expect(K.ytSync({ t: 3600, d: 0, target: 0, npDur: 0, playing: true })).toMatchObject({ seek: null, nudge: 1, play: true });
  });
  test('ytLead learns from where a seek landed', () => {
    expect(K.ytLead(0.2, 0.3)).toBe(0); // landed 0.3 s ahead: aim lower (not below 0)
    expect(K.ytLead(0.2, -0.4)).toBe(0.6); // landed behind: aim higher
    expect(K.ytLead(1.9, -0.5)).toBe(2); // at most 2 s
  });
  test('ytSync spots an ad in the tab', () => {
    expect(K.ytSync({ t: 40, d: 267, target: 5, npDur: 15, playing: true })).toMatchObject({ ad: true, seek: null, play: false });
    expect(K.ytSync({ t: 40, d: 0, target: 5, npDur: 15, playing: true }).ad).toBe(false); // embed not loaded yet
  });
});

describe('ytCover', () => {
  test('the thumbnail covers YouTube\'s own title and pause screens', () => {
    expect(K.ytCover(-1, 0)).toBe(true);     // loading
    expect(K.ytCover(1, 1000)).toBe(true);   // playing, but YouTube still shows its title
    expect(K.ytCover(1, 2500)).toBe(false);  // playing steadily: the video
    expect(K.ytCover(2, 60000)).toBe(true);  // paused: YouTube's pause screen
    expect(K.ytCover(3, 9000)).toBe(false);  // buffering after a seek: no flash
    expect(K.ytCover(0, 9000)).toBe(true);   // ended: YouTube's end screen
    expect(K.ytCover(5, 0)).toBe(true);      // cued
  });
});

describe('ytErrorKind', () => {
  test('only a refusal reads as one; a missing video is gone; anything else is worth another try (#59)', () => {
    for (const c of [101, 150, 153, '150']) expect(K.ytErrorKind(c)).toBe('blocked');
    expect(K.ytErrorKind(100)).toBe('gone');
    for (const c of [2, 5, 0, undefined, 'x']) expect(K.ytErrorKind(c)).toBe('retry');
  });
});

describe('ytSync while the copy settles', () => {
  test('no seek while it buffers or just after a seek (that loop never let it play)', () => {
    expect(K.ytSync({ t: 40, d: 267, target: 50, npDur: 267, playing: true, settling: true }).seek).toBe(null);
    expect(K.ytSync({ t: 40, d: 267, target: 50, npDur: 267, playing: true, settling: false, lead: 0.5 }).seek).toBe(50.5);
  });
  test('a long buffer is covered, a short one is not', () => {
    expect(K.ytCover(3, 9000, 300)).toBe(false);
    expect(K.ytCover(3, 9000, 700)).toBe(true);
  });
});

describe('final review fixes', () => {
  test('ytCommand reconciles with what the player does, not the last command (I6)', () => {
    expect(K.ytCommand({ wantPlay: false, state: 1, sinceCmdMs: 5000 })).toBe('pause'); // a pause YouTube dropped
    expect(K.ytCommand({ wantPlay: true, state: 2, sinceCmdMs: 5000 })).toBe('play');
    expect(K.ytCommand({ wantPlay: true, state: 3, sinceCmdMs: 5000 })).toBe(null);  // buffering towards playing
    expect(K.ytCommand({ wantPlay: true, state: 2, sinceCmdMs: 300 })).toBe(null);   // just asked: give it time
    expect(K.ytCommand({ wantPlay: false, state: 5, sinceCmdMs: 5000 })).toBe(null); // cued, not playing
  });
  test('ytGrace keeps the player through the moment between two videos (I5)', () => {
    expect(K.ytGrace(true, 1000)).toBe(true);
    expect(K.ytGrace(true, 3500)).toBe(false);
    expect(K.ytGrace(false, 0)).toBe(false);
  });
});

describe('closed notch sizing (13-inch MacBook camera + non-camera)', () => {
  test('only playback and timer activities keep the clock beside them', () => {
    for (const k of ['music', 'pomodoro', 'timer', 'stopwatch']) {
      expect(K.isClockActivity(k)).toBe(true);
    }
    for (const k of ['event-soon', 'todo-due', 'prayer-soon', 'sys', 'fps', 'hud-volume']) {
      expect(K.isClockActivity(k)).toBe(false);
    }
  });

  test('places clock on empty side instead of adding side + clock on both wings', () => {
    // Default idle: right=battery (46px), middle=time (40px), left=empty on 220px MacBook camera
    const r = K.camClosedLayout({ camW: 220, leftW: 0, rightW: 46, clockW: 40, pad: 8, notchWidth: 200, maxW: 480 });
    expect(r.showClock).toBe(true);
    expect(r.clockRight).toBe(false);
    expect(r.width).toBe(328); // was 426px before fix!
    expect(r.clockL).toBe(8);
    expect(r.clockW).toBeGreaterThanOrEqual(40);
  });

  test('places clock on narrower side when both wings have content', () => {
    // Left=prayer (85px), right=battery (46px), middle=time (40px)
    const r = K.camClosedLayout({ camW: 220, leftW: 85, rightW: 46, clockW: 40, pad: 8, notchWidth: 200, maxW: 480 });
    expect(r.showClock).toBe(true);
    expect(r.clockRight).toBe(true);
    expect(r.width).toBe(424); // was 504px before fix!
    expect(r.clockW).toBeGreaterThanOrEqual(40);
  });

  test('keeps pomodoro/music + clock compact using actual per-side widths', () => {
    // Pomodoro: 20px ring on left, 42px timer on right, 40px clock
    const pomo = K.camClosedLayout({ camW: 220, leftW: 20, rightW: 42, clockW: 40, pad: 8, notchWidth: 200, maxW: 480 });
    expect(pomo.showClock).toBe(true);
    expect(pomo.clockRight).toBe(false);
    expect(pomo.width).toBe(372); // was 482px before fix!
    expect(pomo.clockL).toBe(34);
    expect(pomo.clockW).toBeGreaterThanOrEqual(40);

    // Music with hover controls (70px on right, 24px album art on left, 40px clock)
    const music = K.camClosedLayout({ camW: 220, leftW: 24, rightW: 70, clockW: 40, pad: 8, notchWidth: 200, maxW: 480 });
    expect(music.showClock).toBe(true);
    expect(music.clockRight).toBe(false);
    expect(music.width).toBe(380); // was 504px before fix!
  });

  test('drops clock if adding it exceeds maxW budget on compact screens', () => {
    const r = K.camClosedLayout({ camW: 220, leftW: 110, rightW: 100, clockW: 90, pad: 8, notchWidth: 200, maxW: 480 });
    expect(r.showClock).toBe(false);
    expect(r.width).toBe(456);
  });

  test('hugs camera when all closed slots are empty', () => {
    const r = K.camClosedLayout({ camW: 220, leftW: 0, rightW: 0, clockW: 0, pad: 0, notchWidth: 80, maxW: 480 });
    expect(r.width).toBe(220);
    expect(r.showClock).toBe(false);
  });

  test('closedWidthNoCam does not stack empty notchWidth on top of side * 2', () => {
    // notchWidth=200, battery=46px, time=40px (+24 gap) + 28 pad => fits inside 200px!
    expect(K.closedWidthNoCam({ notchWidth: 200, midNeed: 64, side: 46, pad: 28, maxW: 460 })).toBe(200);
    // Wider side (85px prayer): expands only to fit content cleanly (262px instead of 370px)
    expect(K.closedWidthNoCam({ notchWidth: 200, midNeed: 64, side: 85, pad: 28, maxW: 460 })).toBe(262);
  });
});

describe('Module Styling Library (resolveModuleFrame & custom Dashboard grid sizes)', () => {
  test('default untouched modules keep uniform display-adapted height while explicit compact/minimal user configs keep their compact height', () => {
    // Untouched / default Bento modules stay 100% uniform height (sejajar secara default)
    const defaultPrayer = K.resolveModuleFrame({
      styleDef: { id: 'bento', height: 272, surface: 'oled', pack: 'bento' },
      pref: {},
      expandedWidth: 680,
      defaultHeight: 276,
      maxW: 780,
      maxH: 340,
    });
    const defaultControl = K.resolveModuleFrame({
      styleDef: { id: 'bento', height: 272, surface: 'oled', pack: 'bento' },
      pref: { style: 'bento', size: 'auto' },
      expandedWidth: 680,
      defaultHeight: 276,
      maxW: 780,
      maxH: 340,
    });
    expect(defaultPrayer.height).toBe(276);
    expect(defaultControl.height).toBe(276);
    expect(defaultControl.width).toBe(680);

    // User who explicitly chose a compact or minimal style keeps their compact/minimal height automatically
    const timeline = K.resolveModuleFrame({
      styleDef: { id: 'timeline', height: 160, surface: 'borderless', pack: 'compact' },
      pref: { style: 'timeline', size: 'auto' },
      expandedWidth: 660,
      defaultHeight: 268,
      maxW: 780,
      maxH: 340,
    });
    const minimalCtl = K.resolveModuleFrame({
      styleDef: { id: 'minimal', height: 140, surface: 'borderless', pack: 'minimal' },
      pref: { style: 'minimal' },
      expandedWidth: 660,
      defaultHeight: 268,
      maxW: 780,
      maxH: 340,
    });
    expect(timeline).toEqual({
      styleId: 'timeline',
      sizeMode: 'auto',
      width: 660,
      height: 160,
      stageH: 106,
      surface: 'borderless',
    });
    expect(minimalCtl.width).toBe(660);
    expect(minimalCtl.height).toBe(140);
  });

  test('fit mode, size presets, and custom W×H let users customize any module size and clamp safely', () => {
    const fitSlim = K.resolveModuleFrame({
      styleDef: { id: 'strip', height: 124, surface: 'borderless' },
      pref: { style: 'strip', size: 'fit' },
      expandedWidth: 660,
      defaultHeight: 268,
    });
    expect(fitSlim.height).toBe(124);
    expect(fitSlim.stageH).toBe(74);

    const compact = K.resolveModuleFrame({
      styleDef: { id: 'bento', height: 272, surface: 'oled' },
      pref: { size: 'compact', surface: 'outline' },
      expandedWidth: 700,
    });
    expect(compact.height).toBe(148);
    expect(compact.stageH).toBe(98);
    expect(compact.surface).toBe('outline');

    const custom = K.resolveModuleFrame({
      styleDef: { id: 'timeline', height: 160, surface: 'borderless' },
      pref: { size: 'custom', width: 999, height: 90 },
      expandedWidth: 660,
      maxW: 740,
      maxH: 300,
    });
    expect(custom.width).toBe(740);
    expect(custom.height).toBe(116);
    expect(custom.stageH).toBe(66);
  });

  test('packCards respects custom per-module gridSize overrides', () => {
    const pages = K.packCards(['weather', 'prayer'], {
      sizes: { weather: '2x2', prayer: '2x1' },
    });
    expect(pages.length).toBe(1);
    expect(pages[0].cards).toEqual([
      { id: 'weather', x: 0, y: 0, w: 2, h: 2 },
      { id: 'prayer', x: 2, y: 0, w: 2, h: 1 },
    ]);
  });

  test('closedStateKey matches between 1 s poll and renderClosed so pony idle does not blink every second', () => {
    const kIdle = K.closedStateKey({ actKey: '', ponyMood: 'idle' });
    expect(kIdle).toBe('|pony:idle');
    expect(K.closedStateKey({ actKey: '', ponyMood: 'idle' })).toBe(kIdle);
    expect(K.closedStateKey({ actKey: '', ponyMood: 'sleep' })).not.toBe(kIdle);
    expect(K.closedStateKey({ actKey: 'music', ponyMood: '' })).toBe('music');
    expect(K.closedStateKey({ actKey: '', claude: true })).toBe('|cc');
    expect(K.closedStateKey({ actKey: '', notif: true })).toBe('|nf');
  });
});

describe('renderMarkdown (GFM chat & live stream rendering)', () => {
  test('renders GFM tables with column alignment, inline formatting, escaped pipes, and citations', () => {
    const md = [
      'Harga emas hari ini [1]:',
      '',
      '| Jenis | Harga / gr | Perubahan |',
      '| :--- | ---: | :---: |',
      '| **Antam** | `Rp 1.920.000` | +0.5% |',
      '| UBS \\| 24K | Rp 1.890.000 | ~~-0.1%~~ [2] |',
    ].join('\n');
    const html = K.renderMarkdown(md);
    expect(html).toContain('<div class="md-table-wrap"><table class="md-table">');
    expect(html).toContain('<th style="text-align:left">Jenis</th>');
    expect(html).toContain('<th style="text-align:right">Harga / gr</th>');
    expect(html).toContain('<th style="text-align:center">Perubahan</th>');
    expect(html).toContain('<td style="text-align:left"><strong>Antam</strong></td>');
    expect(html).toContain('<td style="text-align:right"><code>Rp 1.920.000</code></td>');
    expect(html).toContain('<td style="text-align:left">UBS | 24K</td>');
    expect(html).toContain('<td style="text-align:center"><del>-0.1%</del> [2]</td>');
  });

  test('renders headings, blockquotes, horizontal rules, nested lists, and GFM task lists', () => {
    const md = [
      '# Ringkasan',
      '## Detail',
      '> Catatan **penting**',
      '> - Item dalam kutipan',
      '',
      '---',
      '',
      '- Induk satu',
      '  - Anak satu',
      '  - Anak dua',
      '- [x] Selesai',
      '- [ ] Belum',
      '',
      '3. Mulai dari tiga',
      '4. Empat',
    ].join('\n');
    const html = K.renderMarkdown(md);
    expect(html).toContain('<h1 class="md-h md-h1">Ringkasan</h1>');
    expect(html).toContain('<h2 class="md-h md-h2">Detail</h2>');
    expect(html).toContain('<blockquote class="md-bq"><p>Catatan <strong>penting</strong></p><ul><li>Item dalam kutipan</li></ul></blockquote>');
    expect(html).toContain('<hr class="md-hr">');
    expect(html).toContain('<li>Induk satu<ul><li>Anak satu</li><li>Anak dua</li></ul></li>');
    expect(html).toContain('<li class="md-task done"><span class="md-chk on" aria-hidden="true">✓</span><span class="md-task-body">Selesai</span></li>');
    expect(html).toContain('<li class="md-task"><span class="md-chk" aria-hidden="true"></span><span class="md-task-body">Belum</span></li>');
    expect(html).toContain('<ol start="3"><li>Mulai dari tiga</li><li>Empat</li></ol>');
  });

  test('renders fenced code blocks with language header, tolerates streaming unclosed fences, and protects code from formatting', () => {
    const closed = '```python\ndef gold_price():\n  return "<b>ok</b>"\n```';
    const htmlClosed = K.renderMarkdown(closed, { copyTitle: 'Copy', copyIcon: 'CP' });
    expect(htmlClosed).toContain('<div class="md-code"><div class="md-code-hd"><span class="md-code-lang">python</span><button type="button" class="ch-copy" title="Copy">CP</button></div><pre><code>def gold_price():\n  return &quot;&lt;b&gt;ok&lt;/b&gt;&quot;</code></pre></div>');

    const streaming = '```js\nconst x = 1 * 2 * 3;';
    const htmlStreaming = K.renderMarkdown(streaming, { copyTitle: 'Copy', copyIcon: 'CP' });
    expect(htmlStreaming).toContain('<span class="md-code-lang">js</span>');
    expect(htmlStreaming).toContain('<pre><code>const x = 1 * 2 * 3;</code></pre>');
  });

  test('handles inline emphasis safely without mangling snake_case, math, or URLs and blocks XSS', () => {
    const md = [
      'Use `my_func(*a*, **b**)` with snake_case_var and 2 * 3 * 4.',
      'See [**Antam**](https://logammulia.com/id/harga_emas_(2026)) and https://example.com/a_b_c.',
      'Evil: <script>alert(1)</script> [click](javascript:alert(1)) <img src=x onerror=alert(1)>',
    ].join('\n');
    const html = K.renderMarkdown(md);
    expect(html).toContain('<code>my_func(*a*, **b**)</code>');
    expect(html).toContain('snake_case_var');
    expect(html).not.toContain('<em>case</em>');
    expect(html).toContain('2 * 3 * 4');
    expect(html).toContain('<a data-href="https://logammulia.com/id/harga_emas_(2026)"><strong>Antam</strong></a>');
    expect(html).toContain('<a data-href="https://example.com/a_b_c">https://example.com/a_b_c</a>.');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('data-href="javascript:');
    expect(html).not.toContain('<img ');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  test('displayNotchSizes adapts closed & expanded notch dimensions to notched MacBooks, compact high-DPI laptops, and large external monitors', () => {
    // 16" MacBook Pro (1800×1169, camera 220×38) — ignores stale manual sizes when mode is auto
    const mbp16 = K.displayNotchSizes({
      settings: { notchSizeMode: 'auto', notchWidth: 80, notchHeight: 32, expandedWidth: 710 },
      displayW: 1800,
      displayH: 1169,
      camW: 220,
      camH: 38,
    });
    expect(mbp16.mode).toBe('auto');
    expect(mbp16.notchWidth).toBe(220);
    expect(mbp16.notchHeight).toBe(38);
    expect(mbp16.expandedWidth).toBe(680);
    expect(mbp16.expandedHeightTall).toBe(276);

    // 14" MacBook Pro (1512×982, camera 184×32)
    const mbp14 = K.displayNotchSizes({
      settings: { notchSizeMode: 'auto' },
      displayW: 1512,
      displayH: 982,
      camW: 184,
      camH: 32,
    });
    expect(mbp14.notchWidth).toBe(184);
    expect(mbp14.notchHeight).toBe(32);
    expect(mbp14.expandedWidth).toBe(634);

    // Compact / 150%-DPI Windows laptop (1280×720, no camera)
    const winCompact = K.displayNotchSizes({
      settings: {},
      displayW: 1280,
      displayH: 720,
      camW: 0,
      camH: 0,
    });
    expect(winCompact.notchHeight).toBe(26);
    expect(winCompact.expandedWidth).toBe(598);
    expect(winCompact.expandedHeightTall).toBe(232);

    // 27" 1440p external monitor (2560×1440, no camera)
    const ext2k = K.displayNotchSizes({
      settings: {},
      displayW: 2560,
      displayH: 1440,
      camW: 0,
      camH: 0,
    });
    expect(ext2k.notchHeight).toBe(36);
    expect(ext2k.expandedWidth).toBe(740);
    expect(ext2k.expandedHeightTall).toBe(294);

    // Explicit Custom mode respects user sliders
    const custom = K.displayNotchSizes({
      settings: { notchSizeMode: 'custom', notchWidth: 240, notchHeight: 36, expandedWidth: 700, expandedHeight: 210, expandedHeightTall: 290 },
      displayW: 1800,
      displayH: 1169,
      camW: 220,
      camH: 38,
    });
    expect(custom.mode).toBe('custom');
    expect(custom.notchWidth).toBe(240);
    expect(custom.notchHeight).toBe(36);
    expect(custom.expandedWidth).toBe(700);
    expect(custom.expandedHeightTall).toBe(290);
  });

  test('createWheelPager prevents macOS trackpad momentum double-jumps while allowing deliberate swipes', () => {
    const pager = K.createWheelPager();
    const steps = [];
    let t = 1000;

    // 1. Single strong macOS trackpad flick with a long 1100 ms inertial glide tail (60 Hz)
    const flick = [
      12, 26, 42, 48, 44, 38, 32, 27, 23, 19, 16, 13, 11, 9, 8, 7, 6, 5, 5, 4,
      4, 3, 3, 3, 2, 2, 2, 2, 2, 1.5, 1.5, 1.2, 1, 1, 1, 0.8, 0.8, 0.6, 0.6,
      0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6,
      0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6,
    ];
    for (const dx of flick) {
      const r = pager.feed({ deltaX: dx, deltaY: 1, now: t });
      if (r.dir) steps.push({ t, dir: r.dir });
      t += 16;
    }
    expect(steps.length).toBe(1);
    expect(steps[0].dir).toBe(1);

    // 2. Deliberate second swipe after a 160 ms quiet gap fires cleanly once
    t += 160;
    const second = [18, 34, 24, 14, 8, 4, 2];
    for (const dx of second) {
      const r = pager.feed({ deltaX: dx, deltaY: 0, now: t });
      if (r.dir) steps.push({ t, dir: r.dir });
      t += 16;
    }
    expect(steps.length).toBe(2);
    expect(steps[1].dir).toBe(1);

    // 3. Deliberate fast second swipe in same direction after momentum decays low (no full pause)
    const p2 = K.createWheelPager();
    let t2 = 2000;
    let count2 = 0;
    for (const dx of [24, 34, 22, 15, 10, 7, 5, 4, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 24, 32, 14, 6, 3]) {
      const r = p2.feed({ deltaX: dx, deltaY: 0, now: t2 });
      if (r.dir) count2 += r.dir;
      t2 += 16;
    }
    expect(count2).toBe(2);

    // 4. Quick opposite-direction reversal mid-glide (>180 ms after firing) steps back once
    t += 220;
    let rev = 0;
    for (const dx of [-20, -32, -18, -8, -4]) {
      const r = pager.feed({ deltaX: dx, deltaY: 0, now: t });
      if (r.dir) rev += r.dir;
      t += 16;
    }
    expect(rev).toBe(-1);

    // 5. Diagonal vertical scroll wobble does not trigger horizontal slide and resets partial drift
    t += 200;
    expect(pager.feed({ deltaX: 14, deltaY: 16, now: t })).toEqual({ handled: false, dir: 0 });
    expect(pager.feed({ deltaX: 25, deltaY: 0, now: t + 16 })).toEqual({ handled: true, dir: 0 });
    expect(pager.feed({ deltaX: 10, deltaY: 20, now: t + 32 })).toEqual({ handled: false, dir: 0 });
    // Previous 25 px drift was cleared by the vertical scroll, so another 25 px does not cross 48 px
    expect(pager.feed({ deltaX: 25, deltaY: 0, now: t + 48 })).toEqual({ handled: true, dir: 0 });

    // 6. Discrete mouse wheel notch (deltaMode = 1) fires once per click
    t += 250;
    expect(pager.feed({ deltaX: 2, deltaY: 0, deltaMode: 1, now: t })).toEqual({ handled: true, dir: 1 });
  });
});

describe('peek swing placement', () => {
  test('peekForm: notch and top island only', () => {
    expect(K.peekForm('notch', 'bottom')).toBe(true);
    expect(K.peekForm('island', 'top')).toBe(true);
    expect(K.peekForm('island', 'bottom')).toBe(false);
    expect(K.peekForm('island', 'bottom-right')).toBe(false);
    expect(K.peekForm('drawer', 'top')).toBe(false);
    expect(K.peekForm('hidden', 'top')).toBe(false);
  });

  test('hangs from the notch edge', () => {
    expect(K.peekPlacement({ form: 'notch', islandAnchor: 'bottom', gap: 0, h: 32, left: 640, w: 220 })).toEqual({
      x: 640, top: 8, edge: 32, clip: 0, rect: { x: 548, y: 32, w: 184, h: 72 }, band: { x: 490, y: 22, w: 300, h: 98 },
    });
  });

  test('follows a floating notch', () => {
    const p = K.peekPlacement({ form: 'notch', islandAnchor: 'bottom', gap: 12, h: 32, left: 640, w: 220 });
    expect([p.edge, p.top, p.rect.y, p.band.y]).toEqual([44, 20, 44, 34]);
  });

  test('hangs from a top island', () => {
    const p = K.peekPlacement({ form: 'island', islandAnchor: 'top', gap: 0, h: 36, left: 500, w: 180 });
    expect([p.edge, p.top, p.rect.x, p.band.x, p.band.w]).toEqual([46, 22, 408, 370, 260]);
  });

  test('no peek for a bottom island or the drawer', () => {
    for (const [form, islandAnchor] of [['island', 'bottom'], ['island', 'bottom-right'], ['drawer', 'top']]) {
      expect(K.peekPlacement({ form, islandAnchor, gap: 0, h: 32, left: 640, w: 220 })).toBeNull();
    }
  });

  test('ropes start behind the shortest notch, clipped above it', () => {
    const p = K.peekPlacement({ form: 'notch', islandAnchor: 'bottom', gap: 0, h: 22, left: 640, w: 220 });
    expect(p.clip).toBe(2);
    expect(p.top + p.clip).toBe(p.edge - 22);
    expect(p.top + p.clip).toBe(0);
  });

  test('a floating short notch clips the host top at the notch top', () => {
    const p = K.peekPlacement({ form: 'notch', islandAnchor: 'bottom', gap: 12, h: 22, left: 640, w: 220 });
    expect(p.top + p.clip).toBe(12);
  });
});

describe('peek style', () => {
  const base = { islandAnchor: 'bottom', gap: 0, h: 32, left: 640, w: 220, innerWidth: 820, innerHeight: 420 };
  test('peekStyle: classic unless swing is chosen', () => {
    expect(K.peekStyle(undefined)).toBe('classic');
    expect(K.peekStyle({})).toBe('classic');
    expect(K.peekStyle({ ponyPeekStyle: 'bogus' })).toBe('classic');
    expect(K.peekStyle({ ponyPeekStyle: 'swing' })).toBe('swing');
  });
  test('classic peeks from the notch and every island, not the drawer', () => {
    expect(['notch', 'island', 'drawer', 'hidden'].map(K.peekFormClassic)).toEqual([true, true, false, true]);
  });
  test('classic under a summoned Hidden-form notch is the notch placement', () => {
    for (const gap of [0, 12]) {
      expect(K.peekPlacementClassic({ ...base, form: 'hidden', gap })).toEqual(K.peekPlacementClassic({ ...base, form: 'notch', gap }));
    }
  });
  test('classic under the top notch matches the beta geometry (#60)', () => {
    expect(K.peekPlacementClassic({ ...base, form: 'notch' })).toEqual({
      x: 640, top: 10, edge: 32, rect: { x: 598, y: 32, w: 84, h: 42 }, band: { x: 490, y: 32, w: 300, h: 68 },
    });
    expect([K.PEEK_CLASSIC.w, K.PEEK_CLASSIC.h]).toEqual([84, 62]); // beta's canvas (notch.css #ponyPeek)
  });
  test('classic follows a floating notch', () => {
    const p = K.peekPlacementClassic({ ...base, form: 'notch', gap: 12 });
    expect([p.edge, p.top, p.rect.y, p.band.y]).toEqual([44, 22, 44, 44]);
  });
  test('classic under a top island', () => {
    const p = K.peekPlacementClassic({ ...base, form: 'island', islandAnchor: 'top', h: 36, left: 500, w: 180 });
    expect([p.x, p.edge, p.top, p.rect.x, p.band.x]).toEqual([500, 46, 24, 458, 370]);
  });
  test('classic under a bottom island stays inside the window', () => {
    const p = K.peekPlacementClassic({ ...base, form: 'island', h: 36, left: 500, w: 180 });
    expect([p.x, p.edge, p.top]).toEqual([500, 360, 338]);
    expect(p.band.y + p.band.h).toBeLessThanOrEqual(420);
    expect(p.top + K.PEEK_CLASSIC.h).toBeLessThanOrEqual(420);
  });
  test('classic under a bottom-right island', () => {
    const p = K.peekPlacementClassic({ ...base, form: 'island', islandAnchor: 'bottom-right', h: 36, w: 180 });
    expect([p.x, p.edge]).toEqual([714, 360]);
    expect(p.rect.x + p.rect.w).toBeLessThanOrEqual(820);
  });
  test('no classic peek for the drawer', () => {
    expect(K.peekPlacementClassic({ ...base, form: 'drawer' })).toBeNull();
  });
  test('a peek click opens the chat away from the pointer only under a bottom island', () => {
    const cases = [['notch', 'bottom'], ['hidden', 'bottom'], ['island', 'top'], ['island', 'bottom'], ['island', 'bottom-right'], ['island', undefined]];
    expect(cases.map(([form, anchor]) => K.peekChatOpensAway(form, anchor))).toEqual([false, false, false, true, true, true]);
  });
});
