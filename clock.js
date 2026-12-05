/* Clock School — shared clock drawing (used by the videos, the app and the worksheets).
   All functions return SVG markup strings. Clock is drawn in a -100..100 box (radius ~96).
   hour:   hour-hand position as a decimal (3.5 = halfway between 3 and 4)
   minute: minute-hand position in minutes (0..60)                                   */
(function (root) {
  const C = {
    navy: '#1F2A44', face: '#FFFFFF', tick: '#9AA6BF',
    shorty: '#FF7A1A', shortyDark: '#C9560A',
    speedy: '#2F80ED', speedyDark: '#1B5BB5',
    hi: '#FFD84D', hiSoft: '#FFF1B3', grey: '#D5DBE6', good: '#2BB673', bad: '#F05A5A',
    font: "'Fredoka', 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif"
  };
  const rad = d => d * Math.PI / 180;
  const pt = (deg, r) => [r * Math.sin(rad(deg)), -r * Math.cos(rad(deg))];
  const f = n => (Math.round(n * 100) / 100);

  const SHORTY_PATH = 'M -8,8 L -8,-36 L -14,-36 L 0,-54 L 14,-36 L 8,-36 L 8,8 Z';
  const SPEEDY_PATH = 'M -4.5,10 L -4.5,-70 L -9,-70 L 0,-86 L 9,-70 L 4.5,-70 L 4.5,10 Z';

  function eyes(y, r, sep, asleep, look) {
    if (asleep) {
      return [-sep, sep].map(x =>
        `<path d="M ${f(x - r)},${f(y)} Q ${f(x)},${f(y + r * 1.1)} ${f(x + r)},${f(y)}" fill="none" stroke="${C.navy}" stroke-width="${f(r * 0.45)}" stroke-linecap="round"/>`).join('');
    }
    const ly = look == null ? -r * 0.35 : look;
    return [-sep, sep].map(x =>
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" stroke="${C.navy}" stroke-width="${f(r * 0.22)}"/>` +
      `<circle cx="${f(x)}" cy="${f(y + ly)}" r="${f(r * 0.5)}" fill="${C.navy}"/>`).join('');
  }

  function hand(kind, deg, o = {}) {
    const s = kind === 'shorty';
    const path = s ? SHORTY_PATH : SPEEDY_PATH;
    const fill = s ? C.shorty : C.speedy, dark = s ? C.shortyDark : C.speedyDark;
    const op = o.opacity == null ? 1 : o.opacity;
    if (op <= 0.001) return '';
    let glow = '';
    if (o.glow) glow = `<path d="${path}" fill="none" stroke="${C.hi}" stroke-width="${s ? 9 : 7}" stroke-linejoin="round" opacity="${f(o.glow)}"/>`;
    const face = o.faces === false ? '' :
      (s ? eyes(-22, 3.9, 4.1, o.asleep) : eyes(-54, 2.9, 2.3, o.asleep));
    const sc = o.scale ? ` scale(${f(o.scale)})` : '';
    return `<g transform="rotate(${f(deg)})${sc}" opacity="${f(op)}">${glow}` +
      `<path d="${path}" fill="${fill}" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/>${face}</g>`;
  }

  function ghost(deg, kind = 'shorty') {
    const path = kind === 'shorty' ? SHORTY_PATH : SPEEDY_PATH, col = kind === 'shorty' ? C.shorty : C.speedy;
    return `<g transform="rotate(${f(deg)})"><path d="${path}" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-width="2.2" stroke-dasharray="5 4" stroke-linejoin="round"/></g>`;
  }

  function sector(a0, a1, r, fill, op) {
    if (Math.abs(a1 - a0) < 0.3) return '';
    if (Math.abs(a1 - a0) >= 359.9) return `<circle r="${r}" fill="${fill}" opacity="${op}"/>`;
    const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
    return `<path d="M 0,0 L ${f(x0)},${f(y0)} A ${r} ${r} 0 ${large} ${sweep} ${f(x1)},${f(y1)} Z" fill="${fill}" opacity="${op}"/>`;
  }

  function wedge(fromH, toH, color = C.shorty, opacity = 0.22, r = 90) {
    const a0 = fromH * 30, a1 = toH * 30;
    if (Math.abs(a1 - a0) < 0.3) return '';
    const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
    return `<path d="M 0,0 L ${f(x0)},${f(y0)} A ${r} ${r} 0 ${large} ${sweep} ${f(x1)},${f(y1)} Z" fill="${color}" opacity="${opacity}"/>`;
  }

  /* o: { hour, minute, shorty:opacity, speedy:opacity, asleep, numbers: count shown (0..12),
         numberPop:{n:scale}, highlight:{n:'yes'|'no'|'soft'}, wedge:[from,to], ghost:hour,
         glowShorty, glowSpeedy, faces, ticks, labelSize }                                   */
  function clock(o = {}) {
    const out = [];
    out.push(`<circle r="99" fill="${C.navy}" opacity="0.12" transform="translate(3,5)"/>`);
    out.push(`<circle r="96" fill="${C.face}" stroke="${C.navy}" stroke-width="6"/>`);
    if (o.ticks !== false) {
      for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0;
        const [x0, y0] = pt(i * 6, big ? 84 : 87), [x1, y1] = pt(i * 6, 91);
        out.push(`<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${big ? C.navy : C.tick}" stroke-width="${big ? 2.6 : 1.3}" stroke-linecap="round"/>`);
      }
    }
    if (o.halves) {
      const op = o.halves;
      out.push(`<g opacity="${f(op)}">${sector(0, 180, 90, C.good, .16)}${sector(180, 360, 90, C.shorty, .16)}
        <line x1="0" y1="-92" x2="0" y2="92" stroke="${C.navy}" stroke-width="1.6" stroke-dasharray="4 4"/>
        <text x="44" y="18" text-anchor="middle" font-family="${C.font}" font-weight="600" font-size="15" fill="${C.good}">past</text>
        <text x="-44" y="18" text-anchor="middle" font-family="${C.font}" font-weight="600" font-size="15" fill="${C.shortyDark}">to</text></g>`);
    }
    if (o.mwedge) out.push(sector(o.mwedge[0] * 6, o.mwedge[1] * 6, 90, C.speedy, .18));
    if (o.wedge) out.push(wedge(o.wedge[0], o.wedge[1]));
    if (o.ring5) {
      const hlm = o.ringHi || {};
      for (let i = 0; i < 12; i++) {
        const v = i * 5, [x, y] = pt(i * 30, 111), on = hlm[v];
        out.push(`<g opacity="${f(o.ring5)}" transform="translate(${f(x)},${f(y)})">${on ? `<circle r="10" fill="${C.speedy}"/>` : ''}<text y="4.6" text-anchor="middle" font-family="${C.font}" font-weight="600" font-size="13" fill="${on ? '#fff' : C.speedy}">${v === 0 ? '00' : v}</text></g>`);
      }
    }
    const shown = o.numbers == null ? 12 : o.numbers;
    const hl = o.highlight || {};
    for (let n = 1; n <= 12; n++) {
      if (n > shown) continue;
      const [x, y] = pt(n * 30, 70);
      const pop = (o.numberPop && o.numberPop[n]) || 1;
      const h = hl[n];
      let bg = '';
      if (h) {
        const col = h === 'no' ? C.grey : h === 'soft' ? C.hiSoft : h === 'good' ? C.good : C.hi;
        bg = `<circle r="15.5" fill="${col}"/>`;
      }
      const size = o.labelSize || 22;
      out.push(`<g transform="translate(${f(x)},${f(y)}) scale(${f(pop)})">${bg}<text y="${f(size * 0.36)}" text-anchor="middle" font-family="${C.font}" font-weight="600" font-size="${size}" fill="${h === 'good' ? '#fff' : C.navy}">${n}</text></g>`);
    }
    if (o.ghost != null) out.push(ghost(o.ghost * 30));
    if (o.ghostMinute != null) out.push(ghost(o.ghostMinute * 6, 'speedy'));
    if (o.speedy) out.push(hand('speedy', (o.minute || 0) * 6, { opacity: o.speedy, asleep: o.asleep, glow: o.glowSpeedy, faces: o.faces }));
    if (o.shorty !== 0) out.push(hand('shorty', (o.hour || 0) * 30, { opacity: o.shorty == null ? 1 : o.shorty, glow: o.glowShorty, faces: o.faces, scale: o.shortyScale }));
    out.push(`<circle r="7" fill="${C.navy}"/><circle r="2.6" fill="#fff"/>`);
    if (o.labels) {
      const tag = (deg, r, txt, col) => { const [x, y] = pt(deg, r); const w = txt.length * 7.4 + 10;
        return `<g transform="translate(${f(x)},${f(y)})"><rect x="${f(-w / 2)}" y="-9" width="${f(w)}" height="18" rx="9" fill="${col}"/><text y="4.5" text-anchor="middle" font-family="${C.font}" font-weight="600" font-size="12.5" fill="#fff">${txt}</text></g>`; };
      if (o.speedy) out.push(tag((o.minute || 0) * 6, 62, 'minutes', C.speedy));
      if (o.shorty !== 0) out.push(tag((o.hour || 0) * 30, 30, 'hour', C.shortyDark));
    }
    return out.join('');
  }

  function clockSVG(o = {}, attrs = '') {
    const vb = o.ring5 ? '-126 -126 254 256' : '-104 -104 210 212';
    return `<svg viewBox="${vb}" ${attrs}>${clock(o)}</svg>`;
  }

  /* Hour-hand position helpers shared by the app and worksheets */
  const CAT = { at: 0, after: 0.25, half: 0.5, almost: 0.78 };
  const wrap12 = h => ((h - 1) % 12 + 12) % 12 + 1;          // 0 -> 12, 13 -> 1
  function classify(pos) {                                      // pos: decimal hour position
    const p = ((pos % 12) + 12) % 12;
    let h = Math.floor(p), fr = p - h;
    if (fr >= 0.88) return { h: wrap12(h + 1), cat: 'at' };
    if (fr < 0.12) return { h: wrap12(h), cat: 'at' };
    if (fr < 0.38) return { h: wrap12(h), cat: 'after' };
    if (fr < 0.62) return { h: wrap12(h), cat: 'half' };
    return { h: wrap12(h), cat: 'almost' };                     // "almost h+1", hour is h
  }
  function phrase(h, cat) {
    const n = wrap12(h + 1);
    return cat === 'at' ? `${h} o'clock` : cat === 'after' ? `just after ${h}` :
      cat === 'half' ? `halfway between ${h} and ${n}` : `almost ${n}`;
  }

  root.ClockKit = { C, clock, clockSVG, hand, ghost, wedge, sector, pt, CAT, classify, phrase, wrap12 };
})(typeof window !== 'undefined' ? window : globalThis);
