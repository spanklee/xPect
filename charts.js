/* Chart kit (prototype). Production web: same visuals in React (components/charts/*), data from PredictionSnapshot. */
window.Charts = (() => {
  let uid = 0;
  const id = () => 'c' + (++uid);
  const f2 = (n) => (+n).toFixed(2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // smooth path through points (Catmull–Rom → cubic Bézier)
  function smooth(P) {
    if (P.length < 3) return P.map((p, i) => (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1])).join(' ');
    let d = 'M' + f2(P[0][0]) + ' ' + f2(P[0][1]);
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, k = 0.18;
      d += ` C${f2(p1[0] + (p2[0] - p0[0]) * k)} ${f2(p1[1] + (p2[1] - p0[1]) * k)} ${f2(p2[0] - (p3[0] - p1[0]) * k)} ${f2(p2[1] - (p3[1] - p1[1]) * k)} ${f2(p2[0])} ${f2(p2[1])}`;
    }
    return d;
  }

  /* Line / area chart with HTML labels, event markers and scrub tooltip.
     series: [{pts, color, name, area, dash}], markers: [{i, label, color}], hline: {v, label, color} */
  function line({ series, h = 200, min, max, xl = [], xn, markers = [], hline, fmt = 'num', ticks = 3, glow = true, aria = '', mini = false }) {
    const all = series.flatMap((s) => s.pts).concat(hline ? [hline.v] : []);
    min = min ?? Math.min(...all); max = max ?? Math.max(...all);
    if (min === max) { min -= 1; max += 1; }
    const n = series[0].pts.length, PT = mini ? 10 : 12, PB = mini ? 10 : 6;
    const X = (i) => (i / (n - 1)) * 100, Y = (v) => PT + (1 - (v - min) / (max - min)) * (100 - PT - PB);
    const g = id();
    const ns = 'vector-effect="non-scaling-stroke"';
    const grid = mini ? '' : Array.from({ length: ticks }, (_, k) => { const v = min + ((max - min) * k) / (ticks - 1); return `<line x1="0" x2="100" y1="${f2(Y(v))}" y2="${f2(Y(v))}" stroke="rgba(255,255,255,.055)" ${ns}/>`; }).join('');
    const ylab = mini ? '' : Array.from({ length: ticks }, (_, k) => { const v = min + ((max - min) * k) / (ticks - 1); return `<span class="ylab" style="top:${f2(Y(v))}%">${fmtV(v, fmt)}</span>`; }).join('');
    const defs = series.map((s, k) => `<linearGradient id="${g}a${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${s.color};stop-opacity:${mini ? 0.32 : 0.28}"/><stop offset="1" style="stop-color:${s.color};stop-opacity:0"/></linearGradient>
      <linearGradient id="${g}s${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:${s.color};stop-opacity:.35"/><stop offset=".55" style="stop-color:${s.color};stop-opacity:1"/></linearGradient>`).join('');
    const paths = series.map((s, k) => {
      const d = smooth(s.pts.map((v, i) => [X(i), Y(v)]));
      const area = s.area ? `<path d="${d} L100 100 L0 100Z" fill="url(#${g}a${k})" style="animation:fade .9s var(--ease) both"/>` : '';
      const halo = glow && !s.dash ? `<path d="${d}" fill="none" stroke="${s.color}" stroke-opacity=".16" stroke-width="7" stroke-linecap="round" ${ns}/>` : '';
      return area + halo + `<path d="${d}" fill="none" stroke="${s.dash ? s.color : `url(#${g}s${k})`}" stroke-width="${mini ? 1.8 : 2.2}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="4 4"' : 'pathLength="1" stroke-dasharray="1" style="animation:draw 1.3s var(--ease) both"'} ${ns}/>`;
    }).join('');
    const hl = hline ? `<line x1="0" x2="100" y1="${f2(Y(hline.v))}" y2="${f2(Y(hline.v))}" stroke="${hline.color}" stroke-opacity=".8" stroke-dasharray="3 4" ${ns}/>` : '';
    const hlLab = hline && hline.label ? `<span class="ylab" style="top:${f2(Y(hline.v))}%;right:auto;left:0;color:${hline.color};background:none;transform:translateY(${Y(hline.v) > 70 ? '-130%' : '30%'})">${esc(hline.label)}</span>` : '';
    const mk = markers.map((m) => `<line x1="${f2(X(m.i))}" x2="${f2(X(m.i))}" y1="${PT - 6}" y2="100" stroke="${m.color}" stroke-opacity=".7" stroke-dasharray="2 3" ${ns}/>`).join('');
    const mkLab = markers.map((m) => `<span class="mk" style="left:${f2(X(m.i))}%;color:${m.color};${X(m.i) > 80 ? 'transform:translateX(-90%)' : X(m.i) < 12 ? 'transform:translateX(-10%)' : ''}">${esc(m.label)}</span><i class="end" style="left:${f2(X(m.i))}%;top:${f2(Y(series[0].pts[m.i]))}%;--c:${m.color};width:7px;height:7px;margin:-3.5px 0 0 -3.5px"></i>`).join('');
    const ends = series.filter((s) => !s.dash).map((s) => `<i class="end" style="left:100%;top:${f2(Y(s.pts[n - 1]))}%;--c:${s.color}"></i>`).join('');
    const xs = xl.map(([i, t]) => `<span class="xlab" style="left:${f2(X(i))}%;${i === n - 1 ? 'transform:translateX(-100%)' : ''}">${esc(t)}</span>`).join('');
    const data = esc(JSON.stringify({ s: series.map((s) => s.pts), c: series.map((s) => s.color), n: series.map((s) => s.name || ''), x: xn || [], f: fmt, min, max, pt: PT, pb: PB }));
    return `<div class="cbox ${mini ? 'mini' : ''}" role="img" aria-label="${esc(aria)}" data-chart="${data}" style="--h:${h}px;margin-bottom:${xl.length ? 22 : 0}px;padding-right:${mini ? 0 : 0}px">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${defs}</defs>${grid}${hl}${mk}${paths}</svg>
      ${ylab}${hlLab}${mkLab}${ends}${xs}<i class="guide"></i>${series.map((s) => `<i class="hdot" style="--c:${s.color}"></i>`).join('')}<div class="tt"></div></div>`;
  }
  function fmtV(v, f) {
    if (f === 'odds') return window.Model.fmtOdds(v, window.S?.odds || 'dec');
    if (f === 'pct') return Math.round(v) + '%';
    if (f === 'pct1') return v.toFixed(1) + '%';
    if (f === 'units') return Math.round(v);
    return (+v).toFixed(2);
  }
  const spark = (pts, color, o = {}) => line({ series: [{ pts, color, area: true, name: o.name }], h: o.h || 44, mini: true, glow: true, hline: o.fair ? { v: o.fair, color: 'var(--green)' } : null, fmt: o.fmt || 'odds', xn: o.xn, aria: o.aria || '', min: o.min, max: o.max });

  // hover / scrub tooltip — one delegated handler for every chart
  function scrub(e) {
    const box = e.target.closest?.('.cbox[data-chart]');
    document.querySelectorAll('.cbox.on').forEach((b) => b !== box && b.classList.remove('on'));
    if (!box) return;
    let d; try { d = JSON.parse(box.dataset.chart); } catch (err) { return; }
    if (!d?.s?.[0]?.length) return;
    const r = box.getBoundingClientRect();
    const n = d.s[0].length, i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))));
    const x = (i / (n - 1)) * 100, Y = (v) => d.pt + (1 - (v - d.min) / (d.max - d.min)) * (100 - d.pt - d.pb);
    box.classList.add('on');
    box.querySelector('.guide').style.left = x + '%';
    box.querySelectorAll('.hdot').forEach((h, k) => { h.style.left = x + '%'; h.style.top = Y(d.s[k][i]) + '%'; });
    const tt = box.querySelector('.tt');
    tt.innerHTML = `<b>${esc(d.x[i] ?? '')}</b>` + d.s.map((s, k) => `<div><span style="display:flex;align-items:center;gap:6px;font-family:var(--f-text);font-weight:500;color:var(--ink-2)"><i style="--c:${d.c[k]}"></i>${esc(d.n[k])}</span><span>${fmtV(s[i], d.f)}</span></div>`).join('');
    const w = tt.offsetWidth, px = (x / 100) * r.width;
    const ht = tt.offsetHeight, py = (Y(d.s[0][i]) / 100) * r.height;
    tt.style.left = Math.max(0, Math.min(r.width - w, px + (px > r.width / 2 ? -w - 12 : 12))) + 'px';
    tt.style.top = Math.max(-ht - 4, Math.min(r.height - ht, py - ht / 2)) + 'px';
    box.querySelector('.guide').style.transform = i === n - 1 ? 'translateX(-1px)' : '';
  }
  addEventListener('pointermove', scrub, { passive: true });
  addEventListener('pointerdown', scrub, { passive: true });

  function ring(p, { size = 96, stroke = 7, c1 = 'var(--green-2)', c2 = 'var(--green)', big = '', small = '', ticks = true, color } = {}) {
    if (color) { c1 = color; c2 = color; }
    const r = (size - stroke) / 2 - (ticks ? 5 : 0), c = 2 * Math.PI * r, g = id(), cx = size / 2;
    return `<div style="position:relative;width:${size}px;height:${size}px;flex:none">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" style="transform:rotate(-90deg);overflow:visible">
        <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${c1}"/><stop offset="1" style="stop-color:${c2}"/></linearGradient></defs>
        ${ticks ? `<circle cx="${cx}" cy="${cx}" r="${cx - 1.5}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-dasharray="1 ${f2((2 * Math.PI * (cx - 1.5)) / 48 - 1)}"/>` : ''}
        <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="${stroke}"/>
        <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${c2}" stroke-opacity=".18" stroke-width="${stroke + 6}" stroke-linecap="round" stroke-dasharray="${f2(c)}" stroke-dashoffset="${f2(c * (1 - p))}" style="transition:stroke-dashoffset .6s var(--ease)"/>
        <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="url(#${g})" stroke-width="${stroke}" stroke-linecap="round" pathLength="1" stroke-dasharray="${f2(p)} 1" style="animation:draw 1.2s var(--ease) both;transition:stroke-dasharray .6s var(--ease)"/>
      </svg>
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;text-align:center">
        <span class="num" style="font-size:${Math.max(11, Math.round(size / 4.4))}px;font-weight:700">${big}</span>${small ? `<span style="font-size:${size > 80 ? 11 : 9}px;color:var(--mute);margin-top:2px">${small}</span>` : ''}
      </div></div>`;
  }

  function semi(p, { w = 220, big = '', small = '', c1 = 'var(--green-2)', c2 = 'var(--green)' } = {}) {
    const r = w / 2 - 16, hgt = r + 22, L = Math.PI * r, g = id(), cy = hgt - 8;
    const tk = Array.from({ length: 21 }, (_, k) => { const a = Math.PI * (1 - k / 20), r1 = r + 11, r2 = r + (k % 5 ? 14 : 17); return `<line x1="${f2(w / 2 + Math.cos(a) * r1)}" y1="${f2(cy - Math.sin(a) * r1)}" x2="${f2(w / 2 + Math.cos(a) * r2)}" y2="${f2(cy - Math.sin(a) * r2)}" stroke="rgba(255,255,255,${k % 5 ? 0.12 : 0.28})" stroke-width="1.2"/>`; }).join('');
    const arc = `M${16} ${cy} A${r} ${r} 0 0 1 ${w - 16} ${cy}`;
    return `<div style="position:relative;width:${w}px;max-width:100%;flex:none">
      <svg viewBox="-4 -8 ${w + 8} ${hgt + 8}" width="100%" aria-hidden="true" style="overflow:visible">
        <defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" style="stop-color:${c1}"/><stop offset="1" style="stop-color:${c2}"/></linearGradient></defs>${tk}
        <path d="${arc}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="12" stroke-linecap="round"/>
        <path d="${arc}" fill="none" stroke="${c2}" stroke-opacity=".16" stroke-width="20" stroke-linecap="round" stroke-dasharray="${f2(L)}" stroke-dashoffset="${f2(L * (1 - p))}" style="transition:stroke-dashoffset .6s var(--ease)"/>
        <path d="${arc}" fill="none" stroke="url(#${g})" stroke-width="12" stroke-linecap="round" stroke-dasharray="${f2(L)}" stroke-dashoffset="${f2(L * (1 - p))}" style="transition:stroke-dashoffset .6s var(--ease)"/>
      </svg>
      <div style="position:absolute;left:0;right:0;bottom:2px;text-align:center;line-height:1.1">
        <div class="num" style="font-size:${Math.round(w / 7.2)}px;font-weight:700">${big}</div><div style="font-size:12px;color:var(--mute);margin-top:3px">${small}</div>
      </div></div>`;
  }

  function radar(labels, a, b, { size = 320, names = ['', ''] } = {}) {
    const c = size / 2, R = size / 2 - 52, n = labels.length, g = id();
    const pt = (k, f) => { const t = -Math.PI / 2 + (k * 2 * Math.PI) / n; return [c + Math.cos(t) * R * f, c + Math.sin(t) * R * f]; };
    const poly = (v) => v.map((x, k) => pt(k, x).map(f2).join(',')).join(' ');
    const rings = [0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${poly(Array(n).fill(f))}" fill="${f === 1 ? 'rgba(255,255,255,.015)' : 'none'}" stroke="rgba(255,255,255,${f === 1 ? 0.12 : 0.05})"/>`).join('');
    const spokes = labels.map((_, k) => { const [x, y] = pt(k, 1); return `<line x1="${c}" y1="${c}" x2="${f2(x)}" y2="${f2(y)}" stroke="rgba(255,255,255,.05)"/>`; }).join('');
    const lab = labels.map((t, k) => { const [x, y] = pt(k, 1.2); return `<text x="${f2(x)}" y="${f2(y + 4)}" font-size="12" font-weight="600" fill="var(--ink-2)" text-anchor="${Math.abs(x - c) < 6 ? 'middle' : x > c ? 'start' : 'end'}">${esc(t)}</text>`; }).join('');
    const dots = (v, col, nm) => v.map((x, k) => { const [px, py] = pt(k, x); return `<circle cx="${f2(px)}" cy="${f2(py)}" r="3.5" fill="#05060A" stroke="${col}" stroke-width="2"><title>${esc(nm)} · ${esc(labels[k])}: ${Math.round(x * 100)}</title></circle>`; }).join('');
    const anim = 'style="transform-origin:center;transform-box:view-box;animation:rise .8s var(--ease) both"';
    return `<svg class="chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(names.join(' / '))}" style="width:100%;display:block;overflow:visible">
      <defs><radialGradient id="${g}a"><stop offset="0" stop-color="#8C8FFF" stop-opacity=".05"/><stop offset="1" stop-color="#8C8FFF" stop-opacity=".35"/></radialGradient>
      <radialGradient id="${g}b"><stop offset="0" stop-color="#3BC9F5" stop-opacity=".04"/><stop offset="1" stop-color="#3BC9F5" stop-opacity=".28"/></radialGradient></defs>
      ${rings}${spokes}
      <g ${anim}><polygon points="${poly(b)}" fill="url(#${g}b)" stroke="var(--away)" stroke-width="1.8" stroke-linejoin="round"/>${dots(b, 'var(--away)', names[1])}</g>
      <g ${anim}><polygon points="${poly(a)}" fill="url(#${g}a)" stroke="var(--home)" stroke-width="1.8" stroke-linejoin="round"/>${dots(a, 'var(--home)', names[0])}</g>${lab}</svg>`;
  }

  function scatterCal(pts, { w = 340, h = 260 } = {}) {
    const X = (v) => 36 + v * (w - 52), Y = (v) => h - 30 - v * (h - 46), g = id();
    const d = smooth(pts.map(([p, a]) => [X(p), Y(a)]));
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Calibration" style="width:100%;display:block">
      <defs><linearGradient id="${g}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1E8FD6"/><stop offset="1" stop-color="#3BC9F5"/></linearGradient></defs>
      ${[0, 0.25, 0.5, 0.75, 1].map((v) => `<line x1="${X(0)}" x2="${X(1)}" y1="${f2(Y(v))}" y2="${f2(Y(v))}" stroke="rgba(255,255,255,.05)"/>`).join('')}
      <path d="M${X(0)} ${Y(0)} L${X(1)} ${Y(1)} L${X(1)} ${Y(0)}Z" fill="rgba(255,255,255,.015)"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--mute)" stroke-dasharray="4 4"/>
      <path d="${d}" fill="none" stroke="url(#${g})" stroke-width="2.2" pathLength="1" stroke-dasharray="1" style="animation:draw 1.4s var(--ease) both"/>
      ${pts.map(([p, a, n]) => `<circle cx="${f2(X(p))}" cy="${f2(Y(a))}" r="${f2(3 + n / 45)}" fill="rgba(59,201,245,.18)" stroke="var(--cyan)" stroke-width="1.5"><title>${Math.round(p * 100)}% → ${Math.round(a * 100)}% (${n})</title></circle>`).join('')}
      ${[0, 50, 100].map((v) => `<text x="${X(0) - 8}" y="${f2(Y(v / 100) + 4)}" font-size="10.5" fill="var(--dim)" text-anchor="end" style="font-family:var(--f-num)">${v}</text>`).join('')}
      <text x="${X(1)}" y="${h - 8}" font-size="11" fill="var(--dim)" text-anchor="end">100%</text></svg>`;
  }


  /* Pitch heatmap: home attacks →, away attacks ←; zones = [left, centre, right] share of attacks (%) */
  function pitchHeatmap(zonesA = [34, 28, 38], zonesB = [41, 30, 29], { homeName = 'Home', awayName = 'Away', homeColor = '#8C8FFF', awayColor = '#3BC9F5', labels = ['L', 'C', 'R'], height = 230, iso = false } = {}) {
    const g = id(), W = 160, H = 104;
    const norm = (arr) => { const s = arr.reduce((x, y) => x + y, 0) || 1; return arr.map((v) => v / s); };
    const a = norm(zonesA), b = norm(zonesB), laneY = [20, 52, 84];
    // home attacks the right half: their left flank is the top lane; away attacks left: their left flank is the bottom lane
    const spot = (cx, cy, share, grad) => `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(14 + share * 34)}" ry="${f2(10 + share * 20)}" fill="url(#${grad})" opacity="${f2(Math.min(0.95, 0.3 + share * 1.6))}"><animate attributeName="opacity" from="0" to="${f2(Math.min(0.95, 0.3 + share * 1.6))}" dur=".9s" fill="freeze"/></ellipse>`;
    const hs = a.map((s, i) => spot(112 + s * 18, laneY[i], s, g + 'h')).join('');
    const as = b.map((s, i) => spot(48 - s * 18, laneY[2 - i], s, g + 'a')).join('');
    const tag = (x, y, v, col, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="5.2" font-weight="700" fill="${col}" style="font-family:var(--f-num)">${v}%</text>`;
    const hTags = zonesA.map((v, i) => tag(150, laneY[i] + 2, v, homeColor, 'end')).join('');
    const aTags = zonesB.map((v, i) => tag(10, laneY[2 - i] + 2, v, awayColor, 'start')).join('');
    return `<div class="pitch ${iso ? 'iso' : ''}" style="max-width:${Math.round(height * 1.9)}px;margin:0 auto">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(homeName)} / ${esc(awayName)}">
        <defs>
          <radialGradient id="${g}h"><stop offset="0" stop-color="${homeColor}" stop-opacity=".95"/><stop offset=".55" stop-color="${homeColor}" stop-opacity=".32"/><stop offset="1" stop-color="${homeColor}" stop-opacity="0"/></radialGradient>
          <radialGradient id="${g}a"><stop offset="0" stop-color="${awayColor}" stop-opacity=".95"/><stop offset=".55" stop-color="${awayColor}" stop-opacity=".32"/><stop offset="1" stop-color="${awayColor}" stop-opacity="0"/></radialGradient>
          <linearGradient id="${g}g" x1="0" x2="1"><stop offset="0" stop-color="#0E1A1A"/><stop offset=".5" stop-color="#0D1620"/><stop offset="1" stop-color="#121428"/></linearGradient>
          <pattern id="${g}s" width="16" height="${H}" patternUnits="userSpaceOnUse"><rect width="8" height="${H}" fill="rgba(255,255,255,.018)"/></pattern>
        </defs>
        <rect x="0" y="0" width="${W}" height="${H}" rx="4" fill="url(#${g}g)"/><rect x="0" y="0" width="${W}" height="${H}" fill="url(#${g}s)"/>
        <g style="mix-blend-mode:screen">${as}${hs}</g>
        <g fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".5">
          <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="1.5"/><line x1="${W / 2}" y1="4" x2="${W / 2}" y2="${H - 4}"/><circle cx="${W / 2}" cy="${H / 2}" r="11"/>
          <rect x="4" y="${H / 2 - 22}" width="22" height="44"/><rect x="4" y="${H / 2 - 10}" width="8" height="20"/><path d="M26 ${H / 2 - 9} A11 11 0 0 1 26 ${H / 2 + 9}"/>
          <rect x="${W - 26}" y="${H / 2 - 22}" width="22" height="44"/><rect x="${W - 12}" y="${H / 2 - 10}" width="8" height="20"/><path d="M${W - 26} ${H / 2 - 9} A11 11 0 0 0 ${W - 26} ${H / 2 + 9}"/>
          <rect x="1.5" y="${H / 2 - 5}" width="2.5" height="10"/><rect x="${W - 4}" y="${H / 2 - 5}" width="2.5" height="10"/>
        </g>
        <g fill="rgba(255,255,255,.4)"><circle cx="${W / 2}" cy="${H / 2}" r=".9"/><circle cx="18" cy="${H / 2}" r=".7"/><circle cx="${W - 18}" cy="${H / 2}" r=".7"/></g>
        ${hTags}${aTags}
        <path d="M${W / 2 + 14} ${H - 1.6} l8 0 m-2 -1.4 l2 1.4 -2 1.4" stroke="${homeColor}" stroke-width=".6" fill="none"/><path d="M${W / 2 - 14} 1.6 l-8 0 m2 -1.4 l-2 1.4 2 1.4" stroke="${awayColor}" stroke-width=".6" fill="none"/>
      </svg>
      <div class="pitch-leg"><span><i style="background:${homeColor}"></i>${esc(homeName)} →</span><span>${labels.map(esc).join(' · ')}</span><span>← ${esc(awayName)}<i style="background:${awayColor}"></i></span></div>
    </div>`;
  }

  // odds history generator for sample data (deterministic): from open price to current
  function hist(now, drift, seed = 1, n = 16) {
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5);
    const open = now * (1 + drift);
    return Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return +(open + (now - open) * (t ** 1.4) + (i && i < n - 1 ? rnd() * Math.abs(now - open) * 0.5 + rnd() * now * 0.012 : 0)).toFixed(3); });
  }
  return { line, spark, ring, semi, radar, scatterCal, hist, fmtV, pitchHeatmap };
})();
