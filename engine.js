/* Clock School — shared learning engine (app + worksheet generator).
   Times are {h:1..12, m:0..59}. Every wrong answer is tagged with a mistake type ("mc"). */
(function (root) {
  const wrap12 = h => ((h - 1) % 12 + 12) % 12 + 1;
  const pad = m => String(m).padStart(2, '0');
  const key = t => `${t.h}_${pad(t.m)}`;
  const digital = t => `${t.h}:${pad(t.m)}`;
  const hourPos = t => (t.h % 12) + t.m / 60;                 // 0..12 (12 o'clock = 0)
  const hrDiff = (a, b) => { const d = ((a - b) % 12 + 12) % 12; return d > 6 ? d - 12 : d; };
  const minDiff = (a, b) => { const d = ((a - b) % 60 + 60) % 60; return d > 30 ? d - 60 : d; };
  const same = (a, b) => a.h === b.h && a.m === b.m;

  function rng(seed) {                                         // mulberry32
    let a = seed >>> 0;
    const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.int = n => Math.floor(r() * n); r.pick = arr => arr[r.int(arr.length)];
    r.shuffle = arr => { arr = arr.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = r.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    return r;
  }
  const RND = rng(Date.now() % 1e9);

  /* ---------- how each stage names a time ---------- */
  const S1CAT = { at: 0, after: 15, half: 30, almost: 47 };
  function s1cat(t) { const f = t.m; return f < 8 ? 'at' : f < 23 ? 'after' : f < 38 ? 'half' : 'almost'; }
  function quarterName(t) {
    if (t.m === 0) return `${t.h} o'clock`;
    if (t.m === 15) return `quarter past ${t.h}`;
    if (t.m === 30) return `half past ${t.h}`;
    if (t.m === 45) return `quarter to ${wrap12(t.h + 1)}`;
    return digital(t);
  }
  function s1name(t) {
    const c = s1cat(t), n = wrap12(t.h + 1);
    return c === 'at' ? `${t.h} o'clock` : c === 'after' ? `just after ${t.h}` : c === 'half' ? `halfway between ${t.h} and ${n}` : `almost ${n}`;
  }

  const STAGES = {
    1: { n: 1, title: 'Meet Shorty', sub: 'the hour hand', hourOnly: true, sprite: 's1', step: 0,
         name: s1name, nameId: t => `p_${t.h}_${s1cat(t)}`, descId: t => `d_${t.h}_${s1cat(t)}`,
         types: ['hour', 'set', 'find', 'hour', 'set', 'find', 'hour', 'set'] },
    2: { n: 2, title: "O'clock", sub: 'Speedy wakes up', sprite: 'q', step: 60,
         name: quarterName, nameId: t => `qn_${key(t)}`, descId: t => `qd_${key(t)}`,
         types: ['read', 'set', 'find', 'read', 'set', 'find', 'read', 'set'] },
    3: { n: 3, title: 'Half past', sub: 'halfway round', sprite: 'q', step: 30,
         name: quarterName, nameId: t => `qn_${key(t)}`, descId: t => `qd_${key(t)}`,
         types: ['read', 'set', 'digital', 'find', 'read', 'set', 'digital', 'find'] },
    4: { n: 4, title: 'Quarters', sub: 'quarter past and to', sprite: 'q', step: 15,
         name: quarterName, nameId: t => `qn_${key(t)}`, descId: t => `qd_${key(t)}`,
         types: ['read', 'set', 'digital', 'find', 'read', 'set', 'digital', 'read'] },
    5: { n: 5, title: 'Count by 5s', sub: 'any time', sprite: 's5', step: 5,
         name: digital, nameId: t => `fn_${key(t)}`, descId: t => `fd_${key(t)}`,
         types: ['type', 'set', 'digital', 'find', 'type', 'set', 'digital', 'type'] }
  };

  function genTime(stage, r = RND, avoidH) {
    let h; do { h = 1 + r.int(12); } while (h === avoidH);
    let m;
    if (stage === 1) { const c = r.pick(['at', 'after', 'after', 'half', 'half', 'almost', 'almost', 'almost']); m = S1CAT[c] + (c === 'at' ? 0 : r.int(5) - 2); }
    else if (stage === 2) m = 0;
    else if (stage === 3) m = r() < .75 ? 30 : 0;
    else if (stage === 4) m = r.pick([15, 15, 15, 45, 45, 45, 45, 30, 0]);
    else m = 5 * (1 + r.int(11));
    return { h, m };
  }

  /* ---------- mistake catalogue ---------- */
  const MC = {
    nexthour:      { name: 'Said the next hour too early', tip: 'Ask: "Which number did the short hand pass last?" The hour only changes when Shorty reaches the next number.', fb: 'f_nexthour' },
    hourPos:       { name: 'Mixed up "just after", "halfway" and "almost"', tip: 'Move a toy clock\'s short hand slowly from one number to the next and name each spot together.', fb: 'f_hourPos' },
    swap:          { name: 'Mixed up the hour and minute hands', tip: 'Short word "hour" = short hand. Long word "minute" = long hand. Always read the short hand first.', fb: 'f_swap' },
    readSpeedy:    { name: 'Read the minute hand\'s number as the hour', tip: 'e.g. said "6 o\'clock" for half past 3. The long hand never tells the hour.', fb: 'f_readSpeedy' },
    ignoreMinutes: { name: 'Ignored the minute hand (said "o\'clock")', tip: 'It is only o\'clock when the long hand is at the very top. Look at the long hand every time.', fb: 'f_ignoreMinutes' },
    pastTo:        { name: 'Mixed up "past" and "to"', tip: 'Right side of the clock = past, left side = to. Shade the halves of a paper clock in two colours.', fb: 'f_pastTo' },
    toWrongHour:   { name: '"Quarter to" with the wrong hour', tip: 'Quarter to uses the NEXT hour (the one the short hand is about to reach): 3:45 is quarter to 4.', fb: 'f_toWrongHour' },
    faceValue:     { name: 'Read the minute number as minutes (4 instead of 20)', tip: 'Each number is worth 5 minutes. Practise counting by 5s around the clock; write 5, 10, 15... outside a paper clock.', fb: 'f_faceValue' },
    offBy5:        { name: 'Counted by 5s one step off', tip: 'Touch each number while counting. Shortcut: the 6 is always 30.', fb: 'f_offBy5' },
    hourStill:     { name: 'Left the hour hand sitting on the number', tip: 'Turn a geared clock\'s minute hand slowly and watch the hour hand creep along too.', fb: 'f_hourStill' },
    minuteWrong:   { name: 'Minute hand in the wrong place', tip: 'Say the time aloud, then point to where the long hand should go before moving it.', fb: 'f_minuteWrong' },
    hourWrong:     { name: 'Hour hand in the wrong place', tip: 'Find the hour number first and put the short hand near it.', fb: 'f_hourWrong' },
    misread:       { name: 'Other misreading', tip: 'Read slowly: short hand first, then long hand.', fb: 'f_misread' }
  };

  /* ---------- wrong answers that real mistakes would produce ---------- */
  function mistakeTimes(stage, t, fmt = 'phrase') {
    const out = [], add = (tt, mc) => { if (tt && !same(tt, t) && tt.m >= 0 && tt.m < 60) out.push({ t: { h: wrap12(tt.h), m: tt.m }, mc }); };
    const mn = t.m / 5, num = mn === 0 ? 12 : mn;                // number under the minute hand
    if (stage === 1) return out;
    if (t.m >= 30 && !(fmt === 'phrase' && t.m === 45)) add({ h: t.h + 1, m: t.m }, 'nexthour');
    if (stage <= 4) add({ h: num, m: 0 }, t.m === 0 ? 'swap' : 'readSpeedy');
    if (t.m !== 0 && stage <= 4) add({ h: t.h, m: 0 }, 'ignoreMinutes');
    if (t.m === 15) add({ h: t.h - 1, m: 45 }, 'pastTo');      // "quarter to 3" for quarter past 3
    if (t.m === 45) { add({ h: t.h, m: 15 }, 'pastTo'); if (fmt === 'phrase') add({ h: t.h - 1, m: 45 }, 'toWrongHour'); }
    if (Number.isInteger(mn) && t.m) add({ h: t.h, m: mn }, 'faceValue');
    if (stage === 5) { add({ h: t.h, m: t.m + 5 < 60 ? t.m + 5 : t.m - 10 }, 'offBy5'); add({ h: t.h, m: t.m - 5 > 0 ? t.m - 5 : t.m + 10 }, 'offBy5'); }
    if (Number.isInteger(mn)) add({ h: num, m: (t.h % 12) * 5 }, 'swap');
    return out;
  }
  const allowedPhrase = t => [0, 15, 30, 45].includes(t.m);

  /* Pick answer options: the right one + 2 (or 1) wrong ones tagged with their mistake. */
  function options(stage, t, fmt, r = RND, n = 3, focus) {
    const label = x => fmt === 'digital' ? digital(x) : STAGES[stage].name(x);
    let cands = mistakeTimes(stage, t, fmt).filter(c => fmt === 'digital' || allowedPhrase(c.t));
    if (stage === 2 && fmt !== 'digital') cands = cands.filter(c => c.t.m === 0);
    if (stage === 3 && fmt !== 'digital') cands = cands.filter(c => c.t.m === 0 || c.t.m === 30);
    cands = r.shuffle(cands);
    if (focus) cands.sort((a, b) => (b.mc === focus) - (a.mc === focus));
    const picked = [], seen = new Set([label(t)]);
    for (const c of cands) { const l = label(c.t); if (!seen.has(l)) { seen.add(l); picked.push(c); } if (picked.length === n - 1) break; }
    while (picked.length < n - 1) {                              // filler: another plausible time
      const f = genTime(stage, r); const l = label(f);
      if (!seen.has(l)) { seen.add(l); picked.push({ t: f, mc: 'misread' }); }
    }
    return r.shuffle([{ t, mc: null, right: true }, ...picked]).map(o => ({ ...o, text: label(o.t) }));
  }

  /* Stage 1 hour-only options */
  function s1HourOptions(t, r = RND) { return r.shuffle([t.h, wrap12(t.h + 1), wrap12(t.h - 1)]); }
  function s1Classify(t, chosenH) { return chosenH === t.h ? null : chosenH === wrap12(t.h + 1) ? 'nexthour' : 'misread'; }
  function s1FindOptions(t, r = RND) {
    const target = hourPos(t), out = [{ t, right: true, mc: null }];
    const cands = [];
    for (let dh = -2; dh <= 2; dh++) for (const c of Object.keys(S1CAT)) {
      const tt = { h: wrap12(t.h + dh), m: S1CAT[c] }, p = t.h + dh + S1CAT[c] / 60;
      if (Math.abs(p - (t.h + t.m / 60)) >= .5) cands.push({ t: tt, p, mc: Math.floor(p) === t.h ? 'hourPos' : p > t.h + t.m / 60 ? 'nexthour' : 'misread' });
    }
    for (const c of r.shuffle(cands)) { if (out.every(o => Math.abs((o.p ?? target) - c.p) >= .5)) out.push(c); if (out.length === 3) break; }
    return r.shuffle(out);
  }
  const S1ZONE = { at: [-0.12, 0.12], after: [0.1, 0.42], half: [0.36, 0.64], almost: [0.58, 0.92] };
  function s1ClassifySet(t, hp) {
    const c = s1cat(t), d = hrDiff(hp, t.h), z = S1ZONE[c];
    if (d >= z[0] && d <= z[1]) return null;
    const target = t.h + S1CAT[c] / 60;
    if (d > 0 && d < 1.2 && hrDiff(hp, target) > 0) return Math.floor(t.h + d) === t.h && d < 1 ? 'hourPos' : 'nexthour';
    if (d >= -0.12 && d < 1) return 'hourPos';
    return 'misread';
  }

  /* ---------- setting the clock (both hands) ---------- */
  function classifySet(stage, t, hp, mp) {
    if (stage === 1) return s1ClassifySet(t, hp);
    const exp = hourPos(t);
    const minOK = Math.abs(minDiff(mp, t.m)) <= 2.5;
    const dh = hrDiff(hp, exp);
    let hourOK = t.m === 0 ? Math.abs(dh) <= 0.16 : Math.abs(dh) <= 0.24 && Math.abs(hrDiff(hp, t.h % 12)) >= 0.07;
    if (t.m >= 15 && t.m <= 45 && Math.abs(hrDiff(hp, t.h % 12)) < 0.07) hourOK = false;
    if (minOK && hourOK) return null;
    const mn = t.m / 5;
    if (Math.abs(hrDiff(hp, (mn || 12) % 12)) <= 0.3 && Math.abs(minDiff(mp, (t.h % 12) * 5)) <= 3 && !(minOK)) return 'swap';
    if (!minOK) {
      if ((t.m === 15 || t.m === 45) && Math.abs(minDiff(mp, 60 - t.m)) <= 2.5) return 'pastTo';
      if (t.m > 0 && t.m < 12 && Math.abs(minDiff(mp, t.m * 5)) <= 2.5) return 'faceValue';
      if (Math.abs(Math.abs(minDiff(mp, t.m)) - 5) <= 2.5) return 'offBy5';
      if (t.m !== 0 && Math.abs(minDiff(mp, 0)) <= 2.5) return 'ignoreMinutes';
      return 'minuteWrong';
    }
    if (t.m >= 15 && Math.abs(hrDiff(hp, t.h % 12)) < 0.07) return 'hourStill';
    if (dh > 0.24 && dh < 1.4) return 'nexthour';
    return 'hourWrong';
  }

  /* ---------- typed answers (stage 5) ---------- */
  function classifyTyped(t, h, m) {
    if (h === t.h && m === t.m) return null;
    const mn = t.m / 5;
    if (h === (mn || 12) && m === (t.h % 12) * 5) return 'swap';
    if (h === t.h && m === mn) return 'faceValue';
    if (h === t.h && Math.abs(m - t.m) === 5) return 'offBy5';
    if (h === t.h && m === 0) return 'ignoreMinutes';
    if (h === wrap12(t.h + 1) && m === t.m) return 'nexthour';
    if (h === (mn || 12) && m !== t.m) return 'readSpeedy';
    if (h === t.h) return 'minuteWrong';
    if (m === t.m) return 'hourWrong';
    return 'misread';
  }

  /* Which question types tend to show each mistake (for targeted help practice) */
  const MC_TYPES = {
    nexthour: ['read', 'type', 'hour'], hourPos: ['find', 'set'], swap: ['set', 'find', 'read'], readSpeedy: ['read', 'type'],
    ignoreMinutes: ['read', 'find'], pastTo: ['read', 'set', 'digital'], toWrongHour: ['read'], faceValue: ['digital', 'type', 'set'],
    offBy5: ['type', 'set'], hourStill: ['set'], minuteWrong: ['set'], hourWrong: ['set'], misread: ['read', 'find']
  };
  /* A time that is likely to provoke a given mistake */
  function timeFor(stage, mc, r = RND) {
    for (let i = 0; i < 40; i++) {
      const t = genTime(stage, r);
      if (mc === 'nexthour' && !(t.m >= 30 || (stage === 1 && t.m >= 23))) continue;
      if (mc === 'toWrongHour' && t.m !== 45) continue;
      if (mc === 'pastTo' && !(t.m === 15 || t.m === 45)) continue;
      if ((mc === 'readSpeedy' || mc === 'ignoreMinutes' || mc === 'hourStill') && t.m === 0) continue;
      if (mc === 'faceValue' && !(t.m > 0 && t.m < 60)) continue;
      return t;
    }
    return genTime(stage, r);
  }

  /* ---------- worksheets: same items in the PDF and the app ---------- */
  const WS1A = { p1: [[2, 0], [5, 15], [8, 30], [10, 48], [1, 30], [6, 48]], p2: [[4, 0], [9, 15], [2, 30], [6, 47], [12, 0], [10, 30]] };
  function worksheet(stage, variant) {
    const vi = 'ABC'.indexOf(variant), r = rng(1000 * stage + 17 * (vi + 1));
    const read = [], draw = [];
    if (stage === 1 && variant === 'A') {
      WS1A.p1.forEach(([h, m]) => read.push({ t: { h, m }, opts: s1HourOptions({ h, m }, r) }));
      WS1A.p2.forEach(([h, m]) => draw.push({ t: { h, m } }));
      read[0].opts = [1, 2, 3]; read[1].opts = [5, 6, 4]; read[2].opts = [9, 8, 7]; read[3].opts = [11, 10, 9]; read[4].opts = [2, 12, 1]; read[5].opts = [6, 7, 5];
      return { stage, variant, read, draw };
    }
    let last = 0; const mk = () => { const t = genTime(stage, r, last); last = t.h; return t; };
    for (let i = 0; i < 6; i++) {
      const t = (stage === 4 && i < 3) ? { ...mk(), m: [15, 45, 45][i] } : mk();
      if (stage === 1) read.push({ t, opts: s1HourOptions(t, r) });
      else if (stage === 5) read.push({ t, write: true });
      else read.push({ t, opts: options(stage, t, 'phrase', r).map(o => ({ text: o.text, mc: o.mc, right: !!o.right, t: o.t })) });
    }
    for (let i = 0; i < 6; i++) draw.push({ t: mk() });
    return { stage, variant, read, draw };
  }

  root.Engine = { STAGES, MC, MC_TYPES, wrap12, pad, key, digital, hourPos, hrDiff, minDiff, same, rng, RND, genTime, timeFor,
    s1cat, S1CAT, s1name, quarterName, mistakeTimes, options, s1HourOptions, s1Classify, s1FindOptions, s1ClassifySet,
    classifySet, classifyTyped, worksheet };
})(typeof window !== 'undefined' ? window : globalThis);
