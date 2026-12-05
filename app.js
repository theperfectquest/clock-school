/* Clock School app — all stages, exact feedback, help mode, worksheet checking, learning log. */
{
const K = window.ClockKit, E = window.Engine, $ = s => document.querySelector(s), view = $('#view');
const R = E.RND, pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="#fff"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  again: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/></svg>',
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="#2F80ED" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#2F80ED"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff" stroke="none"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  paper: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  finger: '<svg viewBox="0 0 64 64"><path d="M26 6c3 0 5 2 5 5v18l3-1c3-1 5 0 6 2l1 1 3-1c3-1 5 1 6 3l3-1c3 0 5 2 5 5v9c0 8-6 14-14 14h-6c-5 0-9-2-12-6l-9-13c-2-2-1-5 1-6 2-2 5-1 7 1l3 4V11c0-3 2-5 5-5z" fill="#fff" stroke="#1F2A44" stroke-width="3" stroke-linejoin="round"/></svg>'
};
const PRAISE = ['praise1', 'praise2', 'praise3', 'praise4', 'praise5'];
const VIDEO = { 1: 'stage1.mp4', 2: 'stage2.mp4', 3: 'stage3.mp4', 4: 'stage4.mp4', 5: 'stage5.mp4' };
const DEFAULT_SCAF = { 1: { wedge: 1 }, 2: { labels: 1 }, 3: { labels: 1 }, 4: { halves: 1 }, 5: { ring5: 1 } };
const SCAF = { nexthour: { wedge: 1 }, hourPos: { wedge: 1 }, swap: { labels: 1 }, readSpeedy: { labels: 1 }, ignoreMinutes: { labels: 1, mwedge: 1 },
  pastTo: { halves: 1 }, toWrongHour: { halves: 1, wedge: 1 }, faceValue: { ring5: 1 }, offBy5: { ring5: 1 }, hourStill: { wedge: 1 },
  minuteWrong: { ring5: 1 }, hourWrong: { labels: 1, wedge: 1 }, misread: { labels: 1 } };

/* ---------------- progress (this device only) ---------------- */
const KEY = 'clockschool.v1';
const blankStage = () => ({ watched: false, tried: false, practiced: false, passed: false, best: 0, checks: [] });
const fresh = () => ({ v: 2, stars: 0, unlockAll: false, theme: 'sky', st: { 1: blankStage(), 2: blankStage(), 3: blankStage(), 4: blankStage(), 5: blankStage() },
  stats: { minutes: 0, days: [] }, log: [], mcCount: {}, wheels: {}, helpRuns: {} });
let P = fresh();
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && s.v === 2) P = Object.assign(fresh(), s);
  else if (s && s.s1) { P.st[1] = Object.assign(blankStage(), s.s1); P.stars = s.stars || 0; P.stats.days = (s.stats && s.stats.days) || []; P.stats.minutes = (s.stats && s.stats.minutes) || 0; }
} catch (e) {}
const THEMES = { sky: ['Sky', '#A9DCFF', '#E4F5FF'], sunny: ['Sunny', '#FFE08A', '#FFF6D6'], meadow: ['Meadow', '#A8E6B8', '#E6F8EA'],
  berry: ['Berry', '#F7B8D2', '#FDE8F1'], lavender: ['Lavender', '#C9B8F5', '#EFE9FD'] };
const applyTheme = () => { if (!THEMES[P.theme]) P.theme = 'sky'; document.documentElement.dataset.theme = P.theme; };
applyTheme();
const save = () => { if (P.log.length > 1500) P.log = P.log.slice(-1500); try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} $('#starN').textContent = P.stars; };
const now = new Date(), dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
if (!P.stats.days.includes(dayKey)) P.stats.days.push(dayKey);
setInterval(() => { if (!document.hidden) { P.stats.minutes++; save(); } }, 60000);
save();
const unlocked = n => n === 1 || P.unlockAll || P.st[n - 1].passed;
const currentStage = () => { for (let n = 1; n <= 5; n++) if (!P.st[n].passed) return unlocked(n) ? n : n - 1; return 5; };
function logAnswer(e) {
  P.log.push(Object.assign({ d: dayKey, at: Date.now() }, e));
  if (e.mc) { const m = (P.mcCount[e.s] = P.mcCount[e.s] || {}); m[e.mc] = (m[e.mc] || 0) + 1; }
  save();
}

/* ---------------- voice: audio sprites, loaded when needed ---------------- */
const V = { ctx: null, sp: {}, token: 0, last: [], src: null, started: false };
const spriteOf = id => /^[pd]_/.test(id) ? 's1' : /^q[nd]_/.test(id) ? 'q' : /^f[nd]_/.test(id) ? 's5' : 'common';
V.init = () => {
  if (!V.started) { V.started = true; try { V.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} V.need('common'); }
  if (V.ctx && V.ctx.state === 'suspended') V.ctx.resume();
};
V.need = name => V.sp[name] || (V.sp[name] = Promise.all([fetch(`audio_${name}.json`).then(r => r.json()), fetch(`audio_${name}.mp3`).then(r => r.arrayBuffer())])
  .then(([map, ab]) => V.ctx ? new Promise((ok, no) => V.ctx.decodeAudioData(ab, b => ok({ map, buf: b }), no)) : { map, buf: null })
  .catch(e => { console.warn('audio', name, e); return { map: {}, buf: null }; }));
V.stop = () => { V.token++; try { V.src && V.src.stop(); } catch (e) {} V.src = null; $('#say').classList.remove('talk'); };
V.play = async (ids, keep = true) => {
  ids = ids.filter(Boolean);
  V.stop(); const tk = V.token; if (keep) V.last = ids;
  if (!V.started) return true;
  const sps = await Promise.all(ids.map(id => V.need(spriteOf(id))));
  if (tk !== V.token) return false;
  $('#say').textContent = ids.map((id, i) => (sps[i].map[id] || [, , ''])[2]).join(' ').replace(/\s+([.,!?])/g, '$1').replace(/, It's/g, ", it's");
  $('#say').classList.add('talk');
  for (let i = 0; i < ids.length; i++) {
    const m = sps[i].map[ids[i]], buf = sps[i].buf;
    if (!m || !buf) continue;
    await new Promise(res => { const s = V.ctx.createBufferSource(); s.buffer = buf; s.connect(V.ctx.destination); s.onended = res; V.src = s; s.start(0, m[0], m[1]); });
    if (tk !== V.token) return false;
    await wait(110);
  }
  $('#say').classList.remove('talk');
  return tk === V.token;
};
V.sfx = good => {
  if (!V.ctx) return;
  const t = V.ctx.currentTime;
  (good ? [660, 880] : [300, 220]).forEach((f, i) => {
    const o = V.ctx.createOscillator(), g = V.ctx.createGain();
    o.type = good ? 'triangle' : 'sine'; o.frequency.value = f; o.connect(g); g.connect(V.ctx.destination);
    g.gain.setValueAtTime(.0001, t + i * .12); g.gain.exponentialRampToValueAtTime(.22, t + i * .12 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .12 + .25);
    o.start(t + i * .12); o.stop(t + i * .12 + .3);
  });
};
const say = text => { V.stop(); $('#say').textContent = text; };
$('#replay').onclick = () => { V.init(); V.last.length && V.play(V.last); };

/* ---------------- clock widget ---------------- */
function Clock(el, o = {}) {
  const st = Object.assign({ hp: 0, mp: 0, both: false, drag: false, geared: false, snap: 0, ghost: null, scaf: {}, highlight: {}, glowS: 0, glowM: 0, wedge: null }, o);
  if (o.t) { st.hp = E.hourPos(o.t); st.mp = o.t.m; }
  const draw = () => {
    const sc = st.scaf || {}, hpN = ((st.hp % 12) + 12) % 12;
    let wedge = st.wedge;
    if (!wedge && sc.wedge) { const f = Math.floor(hpN + 1e-6); if (hpN - f > .04) wedge = [f, hpN]; }
    el.innerHTML = K.clockSVG({ hour: st.hp, minute: st.mp, speedy: st.both ? 1 : 0, ghost: st.ghost ? E.hourPos(st.ghost) : null,
      ghostMinute: st.ghost && st.both ? st.ghost.m : null, ring5: sc.ring5 ? 1 : 0, halves: sc.halves ? 1 : 0, labels: !!sc.labels,
      mwedge: sc.mwedge && st.both ? [0, st.mp] : null, wedge, highlight: st.highlight, glowShorty: st.glowS, glowSpeedy: st.glowM }, 'role="img" aria-label="clock"');
  };
  let down = null;
  const angle = e => {
    const svg = el.querySelector('svg'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const cx = r.left + r.width * (-vb.x) / vb.width, cy = r.top + r.height * (-vb.y) / vb.height;
    const dx = e.clientX - cx, dy = e.clientY - cy, unit = r.width / vb.width;
    let deg = Math.atan2(dx, -dy) * 180 / Math.PI; if (deg < 0) deg += 360;
    return { deg, rad: Math.hypot(dx, dy) / unit };
  };
  const angDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const move = (which, deg) => {
    if (which === 'h') { const old = st.hp; st.hp = deg / 30; if (st.geared) st.mp = ((st.hp % 1) + 1) % 1 * 60; if (st.hp < 0.001 && old > 6) st.hp = 0; }
    else { const old = st.mp, nm = deg / 6; if (st.geared) { let d = nm - old; if (d > 30) d -= 60; if (d < -30) d += 60; st.hp = ((st.hp + d / 60) % 12 + 12) % 12; } st.mp = nm; }
    draw(); o.onMove && o.onMove(st);
  };
  el.addEventListener('pointerdown', e => {
    if (!st.drag) return;
    const a = angle(e);
    let which = 'h';
    if (st.both) {
      const dh = angDist(a.deg, st.hp * 30), dm = angDist(a.deg, st.mp * 6);
      which = (Math.abs(dh - dm) < 25) ? (a.rad < 58 ? 'h' : 'm') : (dh < dm ? 'h' : 'm');
    }
    down = which; el.setPointerCapture(e.pointerId); move(which, a.deg); e.preventDefault();
  });
  el.addEventListener('pointermove', e => { if (down) move(down, angle(e).deg); });
  const up = () => {
    if (!down) return;
    if (down === 'm' && st.snap) {
      const s = Math.round(st.mp / st.snap) * st.snap % 60;
      if (st.geared) { let d = s - st.mp; if (d > 30) d -= 60; if (d < -30) d += 60; st.hp = ((st.hp + d / 60) % 12 + 12) % 12; }
      st.mp = s; draw();
    }
    down = null; o.onEnd && o.onEnd(st);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  if (st.drag) el.classList.add('drag');
  draw();
  return {
    st, draw, set(p) { Object.assign(st, p); if (p.t) { st.hp = E.hourPos(p.t); st.mp = p.t.m; } draw(); },
    animateTo(t, ms = 1000) {
      const h0 = st.hp, m0 = st.mp, h1 = E.hourPos(t), m1 = t.m;
      const dh = ((h1 - h0) % 12 + 18) % 12 - 6, dm = ((m1 - m0) % 60 + 90) % 60 - 30, t0 = performance.now();
      return new Promise(res => { const step = n => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        st.hp = ((h0 + dh * e) % 12 + 12) % 12; st.mp = ((m0 + dm * e) % 60 + 60) % 60; draw(); k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
    },
    animateGeared(t, ms = 2200) {                                     // real clock movement (minutes forward)
      const start = Math.round(st.hp * 60), end = Math.round(E.hourPos(t) * 60), total = ((end - start) % 720 + 720) % 720, t0 = performance.now();
      return new Promise(res => { const step = n => { const k = Math.min(1, (n - t0) / ms), cur = start + total * k;
        st.hp = (cur / 60) % 12; st.mp = cur % 60; draw(); k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
    }
  };
}

/* ---------------- screen chrome ---------------- */
let screen = 'home', nav = 0;
function chrome(name, step, stage) {
  screen = name; nav++; V.stop();
  const steps = ['Watch', 'Try', 'Practise', 'Check'];
  const s = stage && P.st[stage], done = s ? [s.watched, s.tried, s.practiced, s.passed] : [];
  $('#steps').innerHTML = step == null ? (stage ? `<div class="step on"><span>Stage ${stage} · ${E.STAGES[stage].title}</span></div>` : '') :
    steps.map((x, i) => `<div class="step ${i === step ? 'on' : done[i] ? 'done' : ''}"><i></i><span>${x}</span></div>`).join('');
  view.innerHTML = ''; window.scrollTo(0, 0);
  return nav;
}
const alive = n => n === nav;
function burst() {
  const b = document.createElement('div'); b.className = 'burst';
  const cols = ['#FF7A1A', '#2F80ED', '#2BB673', '#FFD84D', '#F05A5A'];
  b.innerHTML = Array.from({ length: 70 }, () => `<b style="left:${Math.random() * 100}%;background:${pick(cols)};animation-delay:${(Math.random() * .8).toFixed(2)}s;animation-duration:${(1.8 + Math.random()).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(b); setTimeout(() => b.remove(), 3600);
}
const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const trophySVG = n => `<svg class="trophy" viewBox="0 0 120 120"><path d="M30 18h60v22c0 18-13 32-30 32S30 58 30 40z" fill="#FFD84D" stroke="#E0A800" stroke-width="4"/><path d="M30 26H16c0 14 6 22 16 24M90 26h14c0 14-6 22-16 24" fill="none" stroke="#E0A800" stroke-width="5"/><rect x="52" y="72" width="16" height="16" fill="#E0A800"/><rect x="36" y="88" width="48" height="14" rx="4" fill="#FF7A1A"/><text x="60" y="52" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="26" fill="#C9560A">${n}</text></svg>`;

/* ---------------- HOME ---------------- */
function home() {
  chrome('home');
  const cur = currentStage(), started = P.st[1].watched;
  view.innerHTML = `<div class="center home">
    <h1>Clock School</h1>
    <div class="hero clockbox" id="heroClock"></div>
    <button class="big pulse" id="go">${ICON.play}${started ? 'Keep going' : 'Start'}</button>
    <div class="tiles">${[1, 2, 3, 4, 5].map(n => { const S = E.STAGES[n], open = unlocked(n), done = P.st[n].passed;
      return `<button class="tile ${open ? (done ? 'done' : '') : 'lock'}" data-n="${n}"><span class="n">${open ? n : ICON.lock}</span>${S.title}</button>`; }).join('')}</div>
    <div class="row"><button class="big blue small" id="playBtn">${ICON.clock}Play clock</button></div>
  </div><button class="grownup" id="grown">Grown-ups: press and hold<span class="fill"></span></button>`;
  const c = Clock($('#heroClock'), { t: { h: 10, m: 10 }, both: unlocked(2) });
  const myNav = nav; let k = 0;
  const iv = setInterval(() => { if (!alive(myNav)) return clearInterval(iv); k += .05; c.set({ hp: 10.17 + Math.sin(k) * .2 }); }, 50);
  say(started ? 'Welcome back! Tap Keep going.' : "Hi! I'm Shorty. Tap Start!");
  $('#go').onclick = () => { V.init(); nextStep(cur); };
  $('#playBtn').onclick = () => { V.init(); playClock(); };
  view.querySelectorAll('.tile').forEach(b => b.onclick = () => { V.init(); const n = +b.dataset.n; unlocked(n) ? hub(n) : V.play(['locked']); });
  const g = $('#grown'), fill = g.querySelector('.fill'); let h = null;
  g.addEventListener('pointerdown', e => { e.preventDefault(); fill.style.transition = 'width 1.6s linear'; fill.style.width = '100%'; h = setTimeout(parent, 1600); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => g.addEventListener(ev, () => { clearTimeout(h); fill.style.transition = 'none'; fill.style.width = '0'; }));
  if (V.started) V.play([started ? 'resume' : 'welcome']);
}
function nextStep(n) {
  const s = P.st[n];
  if (!s.watched) return watch(n);
  if (!s.tried) return tryIt(n);
  if (!s.passed) return s.practiced ? quiz(n, 'check') : quiz(n, 'practice');
  return hub(n);
}

/* ---------------- STAGE HUB ---------------- */
function hub(n) {
  chrome('hub', null, n);
  const s = P.st[n];
  const items = [['Watch the video', s.watched, () => watch(n)], ['Try it', s.tried, () => tryIt(n)], ['Practise', s.practiced, () => quiz(n, 'practice')],
    ['Big check', s.passed, () => quiz(n, 'check')], ['More practice', null, () => quiz(n, 'more')], ['Check my sheet', null, () => sheetPick(n)]];
  view.innerHTML = `<div class="center"><h2>Stage ${n} · ${E.STAGES[n].title}</h2>${s.passed ? trophySVG(n) : ''}
    <div class="hub">${items.map(([t, d], i) => `<button class="big small ${d ? 'green' : i >= 4 ? 'blue' : ''}" data-i="${i}">${t}${d ? ICON.tick : i === 4 ? ICON.more : i === 5 ? ICON.paper : ICON.next}</button>`).join('')}</div>
    ${n < 5 && s.passed ? `<button class="big small" id="nextStage">${ICON.next}Stage ${n + 1}</button>` : ''}</div>`;
  view.querySelectorAll('[data-i]').forEach(b => b.onclick = () => items[+b.dataset.i][2]());
  const ns = $('#nextStage'); if (ns) ns.onclick = () => hub(n + 1);
  if (!s.watched) V.play([`si_${n}`]); else say(`Stage ${n}: ${E.STAGES[n].title}. What would you like to do?`);
}

/* ---------------- WATCH ---------------- */
function watch(n) {
  const my = chrome('watch', 0, n);
  view.innerHTML = `<div class="vwrap"><video id="vid" src="${VIDEO[n]}" playsinline preload="auto" controls></video>
    <button class="vplay" id="vplay" aria-label="Play video"><span>${ICON.play}</span></button></div>
    <div class="row" style="margin-top:18px"><button class="big blue small" id="again">${ICON.again}Watch again</button>
    <button class="big green" id="nx" ${P.st[n].watched ? '' : 'disabled'}>${ICON.next}Next</button></div>`;
  const v = $('#vid');
  fetch(VIDEO[n]).then(r => r.blob()).then(b => {                 // whole file -> always seekable
    if (!alive(my)) return; const t = v.currentTime, was = !v.paused; v.src = URL.createObjectURL(b);
    v.addEventListener('loadedmetadata', () => { v.currentTime = t; if (was) v.play(); }, { once: true });
  }).catch(() => {});
  $('#vplay').onclick = () => { V.stop(); v.play(); $('#vplay').remove(); };
  v.onplay = () => { V.stop(); const p = $('#vplay'); p && p.remove(); };
  v.onended = () => { P.st[n].watched = true; save(); $('#nx').disabled = false; $('#nx').classList.add('pulse'); V.play(['after_video']); };
  $('#again').onclick = () => { v.currentTime = 0; v.play(); };
  $('#nx').onclick = () => { v.pause(); tryIt(n); };
  V.play([`si_${n}`]);
}

/* ---------------- TRY IT (guided setting) ---------------- */
const GUIDED = {
  1: [{ t: { h: 3, m: 0 }, ghost: true, clip: ['try1'], start: { h: 12, m: 0 } }, { t: { h: 3, m: 30 }, ghost: true, clip: ['try2'], start: { h: 3, m: 0 } }, { t: { h: 5, m: 47 }, clip: ['try3'], start: { h: 3, m: 30 } }],
  2: [{ h: 3, m: 0 }, { h: 7, m: 0 }, { h: 10, m: 0 }], 3: [{ h: 3, m: 30 }, { h: 8, m: 30 }, { h: 5, m: 30 }],
  4: [{ h: 3, m: 15 }, { h: 3, m: 45 }, { h: 9, m: 15 }], 5: [{ h: 2, m: 20 }, { h: 7, m: 35 }, { h: 4, m: 50 }]
};
function tryIt(n) {
  const S = E.STAGES[n];
  const tasks = n === 1 ? GUIDED[1] : GUIDED[n].map((t, i) => ({ t, ghost: i < 2, start: { h: 12, m: 0 },
    clip: i === 0 ? ['g_intro', 'q_set', S.nameId(t), 'g_match'] : i === 1 ? ['q_set', S.nameId(t), 'g_match'] : ['g_noghost', 'q_set', S.nameId(t)] }));
  let i = 0;
  const my = chrome('try', 1, n);
  const run = () => {
    if (!alive(my)) return;
    const t = tasks[i];
    view.innerHTML = `<div class="prog">${tasks.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'cur' : ''}"></i>`).join('')}</div>
      <div class="task"><div class="clockbox" id="ck"></div><div class="side"><button class="big green" id="ok">${ICON.tick}Done</button></div></div>`;
    const box = $('#ck');
    const c = Clock(box, { t: t.start, both: n > 1, drag: true, snap: n > 1 ? 5 : 0, ghost: t.ghost ? t.t : null, onMove: () => { const f = box.querySelector('.hand'); f && f.remove(); } });
    if (i === 0) { const f = document.createElement('div'); f.className = 'hand'; f.innerHTML = ICON.finger; f.style.cssText = 'left:46%;top:16%;--dx:90px;--dy:90px'; box.appendChild(f); }
    let tries = 0;
    V.play(t.clip);
    $('#ok').onclick = async () => {
      const mc = E.classifySet(n, t.t, c.st.hp, c.st.mp);
      logAnswer({ s: n, m: 'try', q: 'set', t: E.digital(t.t), a: E.digital({ h: Math.floor(c.st.hp) || 12, m: Math.round(c.st.mp) % 60 }), ok: !mc, mc });
      if (!mc) {
        V.sfx(true); c.set({ ghost: null, glowS: .8, highlight: { [t.t.h]: 'yes' } });
        await V.play([pick(PRAISE), S.descId(t.t)]);
        if (!alive(my)) return;
        if (++i < tasks.length) return run();
        P.st[n].tried = true; P.stars++; save(); burst();
        await V.play(['try_done']); if (alive(my)) quiz(n, 'practice'); return;
      }
      tries++; V.sfx(false); shake(box);
      if (tries < 2) return V.play([E.MC[mc].fb, 'try_again']);
      c.set({ drag: false }); await c.animateTo(t.t);
      await V.play(['look', S.descId(t.t), 'try_again']);
      if (alive(my)) { c.set({ drag: true, t: t.start }); tries = 0; }
    };
  };
  run();
}

/* ---------------- QUESTIONS ---------------- */
function planQuestions(n, mode) {
  const S = E.STAGES[n];
  if (mode === 'check') {
    const spec = { 1: [['hour', 47], ['set'], ['find'], ['hour', 30], ['set', 15]], 2: [['read'], ['set'], ['find'], ['read'], ['set']],
      3: [['read', 30], ['set', 30], ['digital'], ['find'], ['set', 30]], 4: [['read', 45], ['set', 15], ['digital'], ['read', 45], ['set', 45]],
      5: [['type'], ['set'], ['digital'], ['type'], ['set']] }[n];
    let last = 0;
    return spec.map(([type, m]) => { const t = E.genTime(n, R, last); if (m != null) t.m = n === 1 ? m : m; last = t.h; return { stage: n, type, t }; });
  }
  const qs = []; let last = 0;
  S.types.forEach(type => { const t = E.genTime(n, R, last); last = t.h; qs.push({ stage: n, type, t }); });
  if (n > 1) {                                                      // spaced review from earlier stages
    for (const pos of [3, 6]) { const rs = 1 + Math.floor(Math.random() * (n - 1)), RS = E.STAGES[rs];
      qs.splice(pos, 0, { stage: rs, type: pick(RS.types), t: E.genTime(rs, R), review: true }); }
  }
  return qs;
}
const promptIds = (q, sheetNo) => {
  const S = E.STAGES[q.stage], nm = S.nameId(q.t);
  if (sheetNo) {
    const num = `num_${sheetNo}`;
    return { hour: [num, 'sh_hour'], read: [num, 'sh_read'], type: [num, 'sh_type'], set: [num, 'q_set', nm, q.stage === 1 ? 'sh_draw1' : 'sh_draw'] }[q.type];
  }
  return { hour: ['q_hour'], find: ['q_find', nm], read: ['q_what'], digital: ['q_digital'], type: ['q_type'],
    set: q.stage === 1 ? ['q_move', nm] : ['q_set', nm].concat(q.firstSet ? ['q_set_how'] : []) }[q.type];
};

/* Renders one question and resolves {ok (first try), mc, answered} when the child is finished with it. */
function ask(q, ctx) {
  return new Promise(resolve => {
    const n = q.stage, S = E.STAGES[n], hourOnly = n === 1;
    const scaf = q.scaf || {}, nOpts = ctx.nOpts || 3, maxTries = ctx.mode === 'check' || ctx.mode === 'sheet' ? 1 : 2;
    const my = nav;
    let tries = 0, done = false, firstMc = null;
    const head = (ctx.banner || '') + (ctx.prog || '');
    let opts = null, c = null;
    // ----- build the screen -----
    if (q.type === 'find') {
      opts = hourOnly ? E.s1FindOptions(q.t, R) : E.options(n, q.t, 'phrase', R, nOpts, q.focus);
      view.innerHTML = head + `<div class="cards" id="cards">${opts.map((o, k) => `<button class="card" data-k="${k}" aria-label="clock ${k + 1}">${K.clockSVG({ hour: E.hourPos(o.t), minute: o.t.m, speedy: hourOnly ? 0 : 1, labels: !!scaf.labels, halves: scaf.halves ? 1 : 0, ring5: scaf.ring5 ? 1 : 0 })}</button>`).join('')}</div>`;
    } else {
      let side = '';
      if (q.type === 'hour') { opts = q.sheet ? q.sheet.opts : E.s1HourOptions(q.t, R); side = `<div class="opts">${opts.map(v => `<button class="num" data-v="${v}">${v}</button>`).join('')}</div>`; }
      if (q.type === 'read' || q.type === 'digital') {
        opts = q.sheet ? q.sheet.opts : E.options(n, q.t, q.type === 'digital' ? 'digital' : 'phrase', R, nOpts, q.focus);
        side = `<div class="optcol">${opts.map((o, k) => `<button class="opt ${q.type === 'digital' ? 'dig' : ''}" data-k="${k}"><span>${esc(o.text)}</span>${q.type === 'read' ? `<span class="spk" data-say="${k}" role="button" aria-label="hear it">${ICON.spk}</span>` : ''}</button>`).join('')}</div>`;
      }
      if (q.type === 'set') side = `<button class="big green" id="ok">${ICON.tick}Done</button>`;
      if (q.type === 'type') side = `<div class="digi" id="digi"></div><div class="keys" id="keys"></div>`;
      view.innerHTML = head + `<div class="task"><div class="clockbox" id="ck"></div><div class="side">${side}</div></div>`;
      const start = q.type === 'set' ? (q.start || (() => { let s; do { s = E.genTime(n, R); } while (s.h === q.t.h); return n === 1 ? { h: s.h, m: 0 } : { h: 12, m: 0 }; })()) : q.t;
      c = Clock($('#ck'), { t: start, both: !hourOnly, drag: q.type === 'set', snap: hourOnly ? 0 : 5, scaf });
    }
    V.play(promptIds(q, q.sheetNo));

    // ----- answer handling -----
    const answerText = () => q.type === 'set' ? E.digital({ h: Math.floor(((c.st.hp % 12) + 12) % 12) || 12, m: Math.round(c.st.mp) % 60 }) : '';
    const finish = (ok) => { done = true; resolve({ ok, mc: firstMc, tries }); };
    const reveal = async () => {
      if (q.type === 'find') view.querySelectorAll('.card').forEach((el, k) => el.classList.add(opts[k].right ? 'right' : 'wrong'));
      if (q.type === 'hour') view.querySelector(`.num[data-v="${q.t.h}"]`).classList.add('right');
      if (q.type === 'read' || q.type === 'digital') view.querySelectorAll('.opt').forEach((el, k) => opts[k].right && el.classList.add('right'));
      if (q.type === 'set') { c.set({ drag: false }); await c.animateTo(q.t); }
      if (q.type === 'type') showTyped(q.t.h, E.pad(q.t.m), true);
      if (c) c.set({ highlight: { [q.t.h]: 'yes' }, scaf: Object.assign({}, scaf, hourOnly || q.t.m >= 30 ? { wedge: 1 } : {}) });
    };
    const handle = async (mc, el, answer) => {
      if (done || !alive(my)) return;
      logAnswer({ s: n, m: ctx.mode, q: q.type, t: E.digital(q.t), a: answer, ok: !mc, mc, sc: Object.keys(scaf).length ? 1 : 0, try: tries + 1, rv: q.review ? 1 : 0 });
      if (!mc) {
        done = true; V.sfx(true);
        if (el) el.classList.add('right');
        if (c) c.set({ glowS: .8, highlight: { [q.t.h]: 'yes' } });
        await V.play(ctx.mode === 'check' ? [pick(PRAISE)] : ctx.mode === 'sheet' ? ['sh_right'] : [pick(PRAISE), S.descId(q.t)]);
        if (!alive(my)) return;
        await wait(250); return finish(tries === 0);
      }
      if (!firstMc) firstMc = mc;
      tries++; V.sfx(false); shake(el || $('#ck') || view);
      if (tries < maxTries) {
        if (el && q.type !== 'set') el.classList.add('wrong');
        return V.play([E.MC[mc].fb, 'try_again']);
      }
      done = true;
      if (el && q.type !== 'set') el.classList.add('wrong');
      await V.play([E.MC[mc].fb]);
      if (!alive(my)) return;
      await reveal();
      await V.play(['look', S.descId(q.t)]);
      if (!alive(my)) return;
      const side = view.querySelector('.side') || view;
      const b = document.createElement('button'); b.className = 'big green pulse'; b.innerHTML = ICON.next + 'Next'; side.appendChild(b);
      b.onclick = () => finish(false);
      V.play(['keep_going']);
    };
    if (q.type === 'hour') view.querySelectorAll('.num').forEach(b => b.onclick = () => handle(E.s1Classify(q.t, +b.dataset.v), b, b.dataset.v));
    if (q.type === 'find') view.querySelectorAll('.card').forEach(b => b.onclick = () => { const o = opts[+b.dataset.k]; handle(o.right ? null : o.mc || 'misread', b, E.digital(o.t)); });
    if (q.type === 'read' || q.type === 'digital') view.querySelectorAll('.opt').forEach(b => b.onclick = e => {
      const sp = e.target.closest('[data-say]');
      if (sp) { e.stopPropagation(); const o = opts[+sp.dataset.say]; V.play([S.nameId(o.t)], false); return; }
      const o = opts[+b.dataset.k]; handle(o.right ? null : o.mc || 'misread', b, o.text);
    });
    if (q.type === 'set') $('#ok').onclick = () => handle(E.classifySet(n, q.t, c.st.hp, c.st.mp), null, answerText());
    // keypad for typed answers (stage 5)
    let th = null, tm = '';
    function showTyped(h, m, good) {
      $('#digi').innerHTML = `<span class="${h == null ? 'cur' : ''}" style="${good ? 'color:#7CF29A' : ''}">${h == null ? '__' : h}</span><b>:</b><span class="${h != null ? 'cur' : ''}" style="${good ? 'color:#7CF29A' : ''}">${(m + '__').slice(0, 2)}</span>`;
    }
    function keypad() {
      const keys = $('#keys'); if (!keys) return;
      if (th == null) { keys.className = 'keys'; keys.innerHTML = Array.from({ length: 12 }, (_, i) => `<button data-h="${i + 1}">${i + 1}</button>`).join(''); }
      else { keys.className = 'keys d'; keys.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('') + `<button data-x="1" aria-label="delete">&#9003;</button><button data-d="0">0</button><button class="go" data-ok="1" aria-label="done">&#10003;</button>`; }
      showTyped(th, tm);
      keys.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (done) return;
        if (b.dataset.h) { th = +b.dataset.h; keypad(); V.play(['q_type_m'], false); return; }
        if (b.dataset.d != null) { if (tm.length < 2) tm += b.dataset.d; showTyped(th, tm); return; }
        if (b.dataset.x) { if (tm) tm = tm.slice(0, -1); else { th = null; keypad(); } showTyped(th, tm); return; }
        if (b.dataset.ok) {
          if (!tm) return;
          const m = +tm, ans = `${th}:${E.pad(m)}`;
          const mc = E.classifyTyped(q.t, th, m);
          handle(mc, null, ans);
          if (mc && !done) { th = null; tm = ''; setTimeout(keypad, 50); }
        }
      });
    }
    if (q.type === 'type') keypad();
  });
}

/* ---------------- practice / check / more / help ---------------- */
async function quiz(n, mode) {
  const isCheck = mode === 'check', isMore = mode === 'more';
  let my = chrome(mode, isCheck ? 3 : isMore ? null : 2, n);
  let qs = isMore ? [] : planQuestions(n, mode);
  const marks = [], recent = [], helped = {};
  let i = 0, score = 0, extra = 0, setSeen = false, streak = 0;
  const t0 = Date.now();
  if (isMore) await V.play(['mp_intro']);
  const wheels = () => !!P.wheels[n];
  while (alive(my)) {
    if (isMore) { const t = E.genTime(n, R); qs[i] = Math.random() < .2 && n > 1 ? (() => { const rs = 1 + Math.floor(Math.random() * (n - 1)); return { stage: rs, type: pick(E.STAGES[rs].types), t: E.genTime(rs, R), review: true }; })() : { stage: n, type: pick(E.STAGES[n].types), t }; }
    if (i >= qs.length) break;
    const q = qs[i];
    if (q.type === 'set' && !setSeen && q.stage > 1) { q.firstSet = true; setSeen = true; }
    if (wheels() && !isCheck && !q.scaf) q.scaf = DEFAULT_SCAF[q.stage];
    const prog = isMore ? `<div class="prog">${marks.slice(-12).map(m => `<i class="${m ? 'ok' : 'no'}"></i>`).join('')}<i class="cur"></i></div>`
      : `<div class="prog">${qs.map((_, k) => `<i class="${marks[k] === 1 ? 'ok' : marks[k] === 0 ? 'no' : k === i ? 'cur' : ''}"></i>`).join('')}</div>`;
    const r = await ask(q, { mode, prog, nOpts: wheels() && !isCheck ? 2 : 3 });
    if (!alive(my)) return;
    marks[i] = r.ok ? 1 : 0; if (r.ok) { score++; streak++; } else streak = 0;
    if (r.ok && !isCheck) { P.stars++; save(); }
    if (r.mc) recent.push(r.mc); else recent.push(null);
    if (!isCheck && !r.ok && !isMore && extra < 3) { qs.push({ stage: q.stage, type: q.type, t: E.timeFor(q.stage, r.mc, R), focus: r.mc }); extra++; }
    i++;
    if (isMore && i % 10 === 0 && Date.now() - t0 > 10 * 60000) await V.play(['mp_break']);
    // ---- struggling? same mistake twice in the last 6 answers -> help time
    if (!isCheck && r.mc && r.mc !== 'misread') {
      const same = recent.slice(-6).filter(x => x === r.mc).length;
      if (same >= 2 && (helped[r.mc] || 0) < 2) {
        helped[r.mc] = (helped[r.mc] || 0) + 1;
        recent.length = 0;
        const passed = await help(q.stage, r.mc);
        if (passed === null) return;                                  // child left during help
        if (!passed) { P.wheels[q.stage] = true; save(); await V.play(['h_wheels']); }
        my = chrome(mode, isCheck ? 3 : isMore ? null : 2, n);
      }
    }
    if (wheels() && streak >= 6) { P.wheels[n] = false; save(); }     // helpers fade away after a good streak
  }
  if (!alive(my)) return;
  if (isCheck) return afterCheck(n, score, qs.length);
  return afterPractice(n);
}

/* Help time: a short lesson for one mistake, then 2 helped + 2 unhelped questions. Returns true if mastered. */
const LESSON = {
  nexthour: [{ say: ['L_nh1'], t: { h: 3, m: 50 }, hl: { 4: 'no' }, wedge: 1 }, { say: ['L_nh2'], hl: { 3: 'yes', 4: 'no' }, wedge: 1 }, { say: ['L_nh3'], hl: { 3: 'yes' } }],
  hourPos: [{ say: ['L_hp1'], t: { h: 3, m: 0 }, hl: { 3: 'yes' } }, { say: ['L_hp2'], to: { h: 3, m: 15 }, wedge: 1 }, { say: ['L_hp3'], to: { h: 3, m: 30 }, wedge: 1 }, { say: ['L_hp4'], to: { h: 3, m: 48 }, wedge: 1 }],
  swap: [{ say: ['L_sw1'], t: { h: 3, m: 0 }, glowS: 1, labels: 1 }, { say: ['L_sw2'], glowM: 1, labels: 1 }, { say: ['L_sw3'], labels: 1 }],
  readSpeedy: [{ say: ['L_rs1'], t: { h: 3, m: 30 }, glowM: 1, hl: { 6: 'no' } }, { say: ['L_rs2'], glowS: 1, wedge: 1, hl: { 3: 'yes' } }, { say: ['L_rs3'], labels: 1 }],
  ignoreMinutes: [{ say: ['L_im1'], t: { h: 4, m: 30 }, glowM: 1 }, { say: ['L_im2'], mwedge: 1 }, { say: ['L_im3'], mwedge: 1 }],
  pastTo: [{ say: ['L_pt1'], t: { h: 3, m: 0 }, halves: 1 }, { say: ['L_pt2'], to: { h: 3, m: 15 }, geared: 1, halves: 1 }, { say: ['L_pt3'], to: { h: 3, m: 45 }, geared: 1, halves: 1 }],
  toWrongHour: [{ say: ['L_tw1'], t: { h: 3, m: 45 }, halves: 1 }, { say: ['L_tw2'], glowS: 1, hl: { 4: 'yes' } }, { say: ['L_tw3'], hl: { 4: 'yes' } }],
  faceValue: [{ say: ['L_fv1'], t: { h: 3, m: 20 }, ring5: 1 }, { say: ['L_fv2'], ring5: 1, mwedge: 1 }, { say: ['L_fv3'], ring5: 1 }],
  offBy5: [{ say: ['L_ob1'], t: { h: 3, m: 35 }, ring5: 1 }, { say: ['L_ob2'], ring5: 1, mwedge: 1 }, { say: ['L_ob3'], ring5: 1 }],
  hourStill: [{ say: ['L_hs1'], t: { h: 3, m: 0 } }, { say: ['L_hs2'], to: { h: 3, m: 30 }, geared: 1, wedge: 1 }, { say: ['L_hs3'], wedge: 1 }]
};
async function help(n, mc) {   // true = mastered, false = still struggling, null = left
  P.helpRuns[n] = P.helpRuns[n] || {}; P.helpRuns[n][mc] = (P.helpRuns[n][mc] || 0) + 1; save();
  for (let round = 0; round < 2; round++) {
    // lesson
    const my = chrome('help', null, n);
    view.innerHTML = `<div class="helpbar">Help time</div><div class="task solo"><div class="clockbox" id="ck" style="max-width:min(420px,calc(100vh - 300px))"></div></div><div class="row" id="hrow"></div>`;
    const steps = LESSON[mc] || [{ say: ['L_gen', `rule_${n}`], t: E.genTime(n, R), labels: n > 1 ? 1 : 0, wedge: 1 }];
    const c = Clock($('#ck'), { t: steps[0].t || { h: 3, m: 0 }, both: n > 1 });
    await V.play([round ? 'h_again' : 'h_intro']);
    for (const s of steps) {
      if (!alive(my)) return null;
      if (s.t) c.set({ t: s.t });
      if (s.to) await (s.geared ? c.animateGeared(s.to, 1800) : c.animateTo(s.to, 1200));
      c.set({ scaf: { wedge: s.wedge, labels: s.labels, halves: s.halves, ring5: s.ring5, mwedge: s.mwedge }, highlight: s.hl || {}, glowS: s.glowS ? .8 : 0, glowM: s.glowM ? .8 : 0 });
      await V.play(s.say);
      await wait(400);
    }
    if (!alive(my)) return null;
    // targeted practice
    await V.play(['h_practice']);
    const types = (E.MC_TYPES[mc] || ['read']).filter(t => E.STAGES[n].types.includes(t));
    const tlist = types.length ? types : E.STAGES[n].types;
    let plainOK = 0;
    for (let k = 0; k < 4; k++) {
      if (!alive(my)) return null;
      if (k === 2) await V.play(['h_noscaf']);
      const q = { stage: n, type: tlist[k % tlist.length], t: E.timeFor(n, mc, R), focus: mc, scaf: k < 2 ? (SCAF[mc] || DEFAULT_SCAF[n]) : null };
      const banner = `<div class="helpbar">Help time · ${k < 2 ? 'with a helper' : 'on your own'}</div>`;
      const prog = `<div class="prog">${[0, 1, 2, 3].map(j => `<i class="${j < k ? 'ok' : j === k ? 'cur' : ''}"></i>`).join('')}</div>`;
      const r = await ask(q, { mode: 'help', banner, prog });
      if (k >= 2 && r.ok) plainOK++;
    }
    if (!alive(my)) return null;
    if (plainOK === 2) { await V.play(['h_done']); return true; }
  }
  return false;
}

async function afterPractice(n) {
  P.st[n].practiced = true; save();
  chrome('pdone', 2, n);
  view.innerHTML = `<div class="center"><h2>Great practising!</h2><div class="hero clockbox" id="ck"></div>
    <div class="row"><button class="big green pulse" id="go">${ICON.next}Big check</button><button class="big blue small" id="more">${ICON.more}More practice</button></div></div>`;
  Clock($('#ck'), { t: { h: 4, m: 30 }, both: n > 1, glowS: .8 });
  $('#go').onclick = () => quiz(n, 'check'); $('#more').onclick = () => quiz(n, 'more');
  V.play(['practice_done']);
}
async function afterCheck(n, score, total) {
  const pass = score >= 4;
  P.st[n].checks.push({ day: dayKey, score, n: total }); P.st[n].best = Math.max(P.st[n].best, score);
  if (pass) { P.st[n].passed = true; P.stars += 5; }
  save();
  const my = chrome('result', 3, n);
  if (pass) {
    view.innerHTML = `<div class="center"><h1>You did it!</h1>${trophySVG(n)}<h2>${score} out of ${total}</h2>
      <div class="row">${n < 5 ? `<button class="big green small" id="nx">${ICON.next}Stage ${n + 1}</button>` : ''}<button class="big blue small" id="pl">${ICON.clock}Play clock</button><button class="big small" id="hm">${ICON.back}Home</button></div></div>`;
    burst(); V.sfx(true);
    $('#pl').onclick = playClock; $('#hm').onclick = home; const nx = $('#nx'); if (nx) nx.onclick = () => hub(n + 1);
    await V.play(['check_pass']); if (alive(my)) V.play([n < 5 ? 'unlocked' : 'all_done']);
  } else {
    P.st[n].practiced = false; save();
    view.innerHTML = `<div class="center"><h2>${score} out of ${total}. So close!</h2><div class="hero clockbox" id="ck"></div>
      <button class="big green pulse" id="go">${ICON.next}Practise more</button></div>`;
    Clock($('#ck'), { t: { h: 7, m: 30 }, both: n > 1 });
    $('#go').onclick = () => quiz(n, 'practice');
    V.play(['check_fail']);
  }
}

/* ---------------- CHECK MY SHEET ---------------- */
function sheetPick(n) {
  chrome('sheet', null, n);
  view.innerHTML = `<div class="center"><h2>Stage ${n} worksheet</h2><p style="margin:0;font-size:20px">Which big letter is at the top of your sheet?</p>
    <div class="letters">${['A', 'B', 'C'].map(l => `<button data-l="${l}">${l}</button>`).join('')}</div></div>`;
  view.querySelectorAll('[data-l]').forEach(b => b.onclick = () => sheetCheck(n, b.dataset.l));
  V.play(['sheet_intro']);
}
async function sheetCheck(n, letter) {
  const ws = E.worksheet(n, letter), my = chrome('sheet', null, n);
  const items = [
    ...ws.read.map((it, k) => ({ part: 1, no: k + 1, q: { stage: n, t: it.t, type: n === 1 ? 'hour' : n === 5 ? 'type' : 'read', sheet: it.opts ? { opts: n === 1 ? it.opts : it.opts } : null, sheetNo: k + 1 } })),
    ...ws.draw.map((it, k) => ({ part: 2, no: k + 1, q: { stage: n, t: it.t, type: 'set', sheetNo: k + 1, start: { h: 12, m: 0 } } }))
  ];
  const res = [];
  for (const it of items) {
    if (!alive(my)) return;
    const banner = `<div class="helpbar">Sheet ${letter} · Page ${it.part} · Number ${it.no}</div>`;
    const r = await ask(it.q, { mode: 'sheet', banner });
    res.push({ ...it, ok: r.ok, mc: r.mc });
  }
  if (!alive(my)) return;
  const right = res.filter(r => r.ok).length, mcs = {};
  res.forEach(r => { if (r.mc) mcs[r.mc] = (mcs[r.mc] || 0) + 1; });
  chrome('sheetdone', null, n);
  view.innerHTML = `<div class="center"><h1>${right} out of ${res.length}</h1>
    <div class="panel" style="max-width:560px"><h3>What to practise</h3>${Object.keys(mcs).length ? Object.entries(mcs).map(([m, c]) => `<p style="margin:6px 0"><b>${esc(E.MC[m].name)}</b> <span class="tag2">${c}×</span></p>`).join('') : '<p>Everything was right!</p>'}</div>
    <div class="row"><button class="big blue small" id="more">${ICON.more}More practice</button><button class="big small" id="hb">${ICON.back}Back</button></div></div>`;
  $('#more').onclick = () => quiz(n, 'more'); $('#hb').onclick = () => hub(n);
  if (right === res.length) { burst(); P.stars += 3; save(); }
  V.play(['sh_done']);
}

/* ---------------- PLAY CLOCK ---------------- */
function playClock() {
  chrome('play', null);
  const full = unlocked(2);
  view.innerHTML = `<div class="task solo"><div class="clockbox" id="ck" style="max-width:min(500px,calc(100vh - 300px))"></div><div class="center" style="flex:none;margin-top:10px"><div class="digi" id="dg">${full ? '2:30' : ''}</div></div></div>`;
  if (!full) $('#dg').style.display = 'none';
  const show = st => {
    let h = Math.floor(((st.hp % 12) + 12) % 12 + 1e-6), m = Math.round(st.mp / 5) * 5 % 60;
    if (m === 0 && st.mp > 55) h = h + 1;
    h = E.wrap12(h);
    return { h, m };
  };
  const c = Clock($('#ck'), { t: { h: 2, m: 30 }, both: full, drag: true, geared: full, snap: full ? 5 : 0,
    onMove: st => { if (full) { const t = show(st); $('#dg').textContent = E.digital(t); } },
    onEnd: st => {
      if (!full) { const w = K.classify(st.hp); c.set({ highlight: { [w.h]: 'yes' } }); V.play([`d_${w.h}_${w.cat}`]); return; }
      const t = show(st); $('#dg').textContent = E.digital(t);
      V.play([t.m % 15 === 0 ? `qd_${E.key(t)}` : `fd_${E.key(t)}`]);
    } });
  V.play([full ? 'play_intro' : 'play_intro1']);
}

/* ---------------- GROWN-UPS ---------------- */
function parent() {
  chrome('parent', null);
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const rows = [1, 2, 3, 4, 5].map(n => {
    const s = P.st[n], L = P.log.filter(e => e.s === n && e.m !== 'try').slice(-20), ok = L.filter(e => e.ok).length;
    const status = s.passed ? `Passed (best ${s.best}/5)` : s.checks.length ? `Check not passed yet (best ${s.best}/5)` : s.watched ? 'In progress' : unlocked(n) ? 'Not started' : 'Locked';
    return `<tr><td><b>${n}. ${esc(E.STAGES[n].title)}</b>${P.wheels[n] ? ' <span class="tag2">helpers on</span>' : ''}</td><td>${status}</td><td style="width:22%"><div class="meter"><i style="width:${pct(ok, L.length)}%"></i></div></td><td class="r">${L.length ? pct(ok, L.length) + '%' : '–'}</td></tr>`;
  }).join('');
  const tally = {};
  for (const s in P.mcCount) for (const m in P.mcCount[s]) { tally[m] = tally[m] || { c: 0, st: [] }; tally[m].c += P.mcCount[s][m]; tally[m].st.push(s); }
  const mcRows = Object.entries(tally).sort((a, b) => b[1].c - a[1].c).map(([m, v]) =>
    `<tr><td><b>${esc(E.MC[m].name)}</b><br><span style="font-size:15px">${esc(E.MC[m].tip)}</span></td><td class="r">${v.c}×<br><span style="font-size:13px">stage ${v.st.join(', ')}</span></td></tr>`).join('');
  const recentErr = P.log.filter(e => !e.ok).slice(-8).reverse().map(e => `<tr><td>Stage ${e.s} · ${esc(e.m)}</td><td>${esc(e.t)} → answered <b>${esc(e.a || '')}</b></td><td>${e.mc ? esc(E.MC[e.mc].name) : ''}</td></tr>`).join('');
  const helpRuns = Object.entries(P.helpRuns).flatMap(([s, o]) => Object.entries(o).map(([m, c]) => `Stage ${s}: ${E.MC[m] ? E.MC[m].name : m} (${c}×)`));
  view.innerHTML = `<div style="display:grid;gap:14px">
   <div class="panel"><h3>Progress</h3><table>${rows}</table><p style="margin:10px 0 0;font-size:15px">Accuracy = first-try answers in the last 20 questions of that stage. ${P.stats.days.length} day(s), ${P.stats.minutes} minutes, ${P.stars} stars.</p></div>
   <div class="panel"><h3>Mistakes your child makes</h3>${mcRows ? `<table>${mcRows}</table>` : '<p>No mistakes recorded yet.</p>'}</div>
   ${recentErr ? `<div class="panel"><h3>Latest wrong answers</h3><table>${recentErr}</table></div>` : ''}
   <div class="panel"><h3>Extra help given</h3>${helpRuns.length ? `<p>${helpRuns.map(esc).join('<br>')}</p>` : '<p>None yet.</p>'}
     <p style="font-size:15px;margin:8px 0 0">If the same mistake happens twice, the app stops for a short help lesson, then gives two questions with an on-clock helper and two without. If the child still struggles, helpers stay on in practice (and there are only 2 answer choices) until they get 6 right in a row.</p></div>
   <div class="panel"><h3>Settings</h3>
     <div>Background colour</div>
     <div class="swatches">${Object.entries(THEMES).map(([k, [name, a, b]]) => `<button class="swatch${P.theme === k ? ' on' : ''}" data-theme="${k}" aria-label="${name}" title="${name}" style="background:linear-gradient(${a},${b})"></button>`).join('')}</div>
     <label class="toggle"><input type="checkbox" id="ua" ${P.unlockAll ? 'checked' : ''} style="width:24px;height:24px"> Unlock all stages (to explore or review)</label>
     <p style="font-size:15px">Worksheets: print the PDF for each stage (sheets A, B and C). The child then taps <b>Check my sheet</b> in that stage and enters what they wrote; the app explains each mistake.</p>
     <div class="row" style="justify-content:flex-start"><button class="big small blue" id="cp">Copy learning data</button><button class="big small" id="rs">Reset progress</button><button class="big small green" id="hm">${ICON.back}Back</button></div></div></div>`;
  say('Grown-ups page.');
  $('#ua').onchange = e => { P.unlockAll = e.target.checked; save(); };
  view.querySelectorAll('.swatch').forEach(b => b.onclick = () => {
    P.theme = b.dataset.theme; applyTheme(); save();
    view.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#hm').onclick = home;
  $('#cp').onclick = async () => {
    const data = JSON.stringify({ exported: new Date().toString(), stages: P.st, mistakes: P.mcCount, helpRuns: P.helpRuns, wheels: P.wheels, log: P.log });
    let ok = false; try { await navigator.clipboard.writeText(data); ok = true; } catch (e) {}
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="panel"><h3>${ok ? 'Copied!' : 'Copy this text'}</h3><p>${ok ? 'The learning data is on your clipboard. Paste it to Claude to tune the questions and help.' : 'Select all the text below and copy it.'}</p>${ok ? '' : `<textarea readonly>${esc(data)}</textarea>`}<div class="row"><button class="big small" id="cl">Close</button></div></div>`;
    document.body.appendChild(m); m.querySelector('#cl').onclick = () => m.remove();
  };
  $('#rs').onclick = () => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="panel"><h3>Reset all progress?</h3><p>Stars, scores, finished steps and the learning log on this device will be cleared.</p><div class="row"><button class="big small blue" id="no">Keep</button><button class="big small" id="yes">Reset</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('#no').onclick = () => m.remove();
    m.querySelector('#yes').onclick = () => { const theme = P.theme; P = fresh(); P.theme = theme; P.stats.days.push(dayKey); save(); m.remove(); home(); };
  };
}

$('#homeBtn').onclick = () => { V.init(); home(); };
home();
}
