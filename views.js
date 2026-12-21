/* Screens. Each returns an HTML string; app.js wires events via data-act / data-in. */
window.Views = (() => {
  const S = () => window.S, t = (k) => window.t(k), D = window.DATA, M = window.Model, C = window.Charts;
  const en = () => S().lang === 'en';
  const nm = (side) => side[en() ? 1 : 0], ab = (side) => side[en() ? 3 : 2];
  const lgName = (id) => D.leagues[id][en() ? 'en' : 'bg'], lgS = (id) => D.leagues[id][en() ? 'se' : 's'];
  const pc = (p, d = 1) => (p * 100).toFixed(d);
  const O = (d) => M.fmtOdds(d, S().odds);
  const evCls = (e) => (e >= 0.05 ? 'pos' : e >= 0 ? '' : 'dim');
  const evTxt = (e) => (e >= 0 ? '+' : '−') + Math.abs(e * 100).toFixed(1) + '%';
  const evBadge = (e) => `<span class="ev num ${evCls(e)}" style="background:${e >= 0.05 ? 'var(--pos-bg)' : e >= 0 ? 'var(--surf2)' : 'transparent'}">${evTxt(e)}</span>`;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const TYPING = '<span style="animation:typing 1s infinite">●</span> <span style="animation:typing 1s .2s infinite">●</span> <span style="animation:typing 1s .4s infinite">●</span>';
  const loc = () => (en() ? 'en-GB' : 'bg-BG');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const todayTxt = () => { try { return cap(new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())); } catch (e) { return t('today'); } };
  const minutesSince = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  const updatedTxt = () => { const n = minutesSince(D.snapshot.updatedAt); return n < 1 ? t('updatedNow') : t('updatedAgo').replace('{n}', n); };
  const monthAgo = (weeks) => { const d = new Date(); d.setDate(d.getDate() - weeks * 7); return new Intl.DateTimeFormat(loc(), { month: 'short' }).format(d); };
  const MK = ['h', 'd', 'a', 'o25', 'u25', 'btts', 'nobtts'];
  const mkP = (r, k) => ({ h: r.H, d: r.D, a: r.A, o25: r.o25, u25: 1 - r.o25, btts: r.btts, nobtts: 1 - r.btts })[k];

  // enrich matches with model output (in production: PredictionSnapshot from API)
  function enriched() {
    return D.matches.map((m) => {
      const r = M.predict(m.lh, m.la);
      const mk = MK.map((k, i) => ({ k, p: mkP(r, k), o: m.odds[i], e: M.ev(mkP(r, k), m.odds[i]) }));
      const best = mk.slice().sort((a, b) => b.e - a.e)[0];
      return { ...m, r, mk, best };
    });
  }
  const byId = (id) => enriched().find((m) => m.id === id);
  const star = (id) => { const on = S().watch.includes(id); return `<button type="button" class="icon-btn" data-act="watch" data-arg="${id}" aria-pressed="${on}" aria-label="${t('watch')}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></button>`; };
  const crest = (m, side, size = '') => { const c = m.col ? m.col[side === 'h' ? 0 : 1] : (side === 'h' ? '#5B5FE0' : '#1E8FD6'); return `<span class="crest ${size}" style="background:linear-gradient(145deg,${c},color-mix(in srgb,${c} 45%,#05060A));box-shadow:0 8px 20px -10px ${c}">${ab(side === 'h' ? m.h : m.a)}</span>`; };
  const tri = (r) => `<div class="tri"><i class="h" style="width:${pc(r.H)}%"></i><i class="d" style="width:${pc(r.D)}%"></i><i class="a" style="width:${pc(r.A)}%"></i></div>`;
  const formChips = (f) => f.map((x) => `<span class="num" style="width:20px;height:20px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;background:${x === 'W' ? 'rgba(46,230,166,.22)' : x === 'L' ? 'rgba(242,84,91,.22)' : 'var(--surf2)'};color:${x === 'W' ? 'var(--green)' : x === 'L' ? 'var(--red)' : 'var(--ink2)'}">${t('f' + x)}</span>`).join('');
  const gate = (key) => S().pro ? '' : `<div class="gate"><span class="lock">PRO</span><h3>${t(key)}</h3><p class="mute" style="font-size:14px">${t('gateLine')}</p><button type="button" class="btn btn-pro" data-act="pro">${t('unlockDemo')}</button></div>`;
  const sample = () => `<span class="chip">${t('sampleTag')}</span>`;

  /* ---------------- HOME ---------------- */
  const IC = {
    an: 'M3 17l5-5 4 3 8-8M15 7h5v5', vs: 'M7 4v16M17 4v16M3 8h8M13 16h8',
    live: 'M12 12m-2 0a2 2 0 104 0 2 2 0 10-4 0M6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4',
    l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7', bell: 'M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18'
  };
  const ico = (d, s = 16) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const bell = (m, k) => { const on = S().alerts.some((a) => a.mid === m.id && a.mk === k && !a.fired); return `<button type="button" class="ibtn bell" data-act="alertNew" data-arg="${m.id}|${k}" aria-pressed="${on}" aria-label="${t('alertSet')}: ${t('mk_' + k)}" data-tip="${t('alertSet')}">${ico(IC.bell, 15)}</button>`; };
  const cmpBtn = (id) => { const on = S().cmpSet.includes(id); return `<button type="button" class="ibtn" data-act="cmpToggle" data-arg="${id}" aria-pressed="${on}" aria-label="${t(on ? 'cmpRemove' : 'cmpAdd')}" data-tip="${t(on ? 'cmpRemove' : 'cmpAdd')}">${ico(on ? IC.check : IC.plus)}</button>`; };
  const xnames = (n) => Array.from({ length: n }, (_, i) => (i === n - 1 ? t('now') : '−' + Math.round(48 - (i * 48) / (n - 1)) + t('hShort')));
  const status = (m) => {
    if (m.st === 'live') { const L = D.liveNow[m.id]; return `<span class="st live"><span class="pulse-dot"></span>LIVE ${L ? L.min + "'" : ''}</span>`; }
    if (m.st === 'lineup') return `<span class="st lineup">${t('stLineup')}</span>`;
    return `<span class="st">${t('stUp')}</span>`;
  };
  const evB = (e) => `<span data-v="${(e * 100).toFixed(1)}" class="ev ${e >= 0.05 ? 'hit' : e >= 0 ? 'near' : ''}">${evTxt(e)}</span>`;
  const kindOf = (k) => (['h', 'd', 'a'].includes(k) ? ['1X2', ''] : ['o25', 'u25'].includes(k) ? [t('kGoals'), 'goals'] : [t('kBtts'), 'btts']);
  const kindTag = (k) => { const [l, c] = kindOf(k); return `<span class="kind ${c}">${l}</span>`; };
  function why(m, x) {
    const parts = [];
    const gap = ((x.p - 1 / x.o) * 100).toFixed(1);
    if (['o25', 'u25'].includes(x.k)) parts.push(t('whyGoals').replace('{l}', (m.lh + m.la).toFixed(2)));
    else if (['btts', 'nobtts'].includes(x.k)) parts.push(t('whyBtts').replace('{a}', m.lh.toFixed(2)).replace('{b}', m.la.toFixed(2)));
    else parts.push(t('whyXg').replace('{d}', (m.lh - m.la >= 0 ? '+' : '−') + Math.abs(m.lh - m.la).toFixed(2)));
    if (m.flags.includes('abs')) parts.push(t('whyAbs'));
    if (m.drift > 0.04) parts.push(t('whyDrift'));
    return t('whyLead').replace('{p}', pc(x.p)).replace('{q}', pc(1 / x.o)).replace('{g}', gap) + ' ' + parts.join(', ') + '.';
  }
  const QF = { all: () => true, ev: (m) => m.best.e >= 0.05, live: (m) => m.st === 'live', lineup: (m) => m.st === 'lineup', derby: (m) => !!m.derby };
  function home() {
    const st = S(), all = enriched(), qf = QF[st.qf] ? st.qf : 'all';
    const inLg = (m) => st.lg === 'all' || m.lg === st.lg;
    const base = all.filter(inLg), list = base.filter(QF[qf]);
    const signals = base.flatMap((m) => m.mk.filter((x) => x.e >= 0.05).map((x) => ({ m, x }))).sort((a, b) => b.x.e - a.x.e);
    const hero = signals[0];
    const more = list.filter((m) => !hero || m.id !== hero.m.id).map((m) => ({ m, x: m.best })).sort((a, b) => b.x.e - a.x.e).slice(0, 5);
    const sorted = list.slice().sort(st.sort === 'ev' ? (a, b) => b.best.e - a.best.e : st.sort === 'conf' ? (a, b) => b.r.conf - a.r.conf : (a, b) => a.t.localeCompare(b.t));
    const avgConf = Math.round(base.reduce((s, m) => s + Math.min(m.r.conf, 95), 0) / (base.length || 1));
    const n = 16, xn = xnames(n), R = D.record;
    const movers = base.slice().sort((a, b) => Math.abs(b.drift) - Math.abs(a.drift)).slice(0, 5);
    const mvMax = Math.max(0.01, ...movers.map((m) => Math.abs(m.drift)));
    const fav = (m) => (m.r.H >= m.r.A ? [ab(m.h), m.r.H] : [ab(m.a), m.r.A]);

    const heroHtml = hero ? (() => {
      const { m, x } = hero, h = Charts.hist(x.o, m.drift, 3, n), fair = 1 / x.p, gap = (x.p - 1 / x.o) * 100;
      return `<section class="glass card glow hero no-lift" aria-labelledby="heroH">
        <div class="stack" style="gap:16px;position:relative;z-index:1">
          <div class="row between"><span class="eyebrow"><span class="ok-dot"></span>${t('sotd')}</span><span class="row" style="gap:8px"><span class="chip"><i style="width:6px;height:6px;border-radius:50%;background:${D.lgColor[m.lg]}"></i>${lgName(m.lg)}</span>${status(m)}<span class="num mute" style="font-size:12px">${m.t}</span></span></div>
          <div class="duel">
            <div class="side">${crest(m, 'h', 'lg')}<h2 id="heroH">${nm(m.h)}<span class="sr"> – ${nm(m.a)}</span></h2><span class="mute">${t('homeSide')}</span></div>
            <div class="mid"><span class="num kick">${m.t}</span>${kindTag(x.k)}<b>${t('mk_' + x.k)}</b><span class="num mute">@ ${O(x.o)}</span></div>
            <div class="side away">${crest(m, 'a', 'lg')}<b class="nm" aria-hidden="true">${nm(m.a)}</b><span class="mute">${t('awaySide')}</span></div>
          </div>
          <div class="metrics">
            <div><span>${t('model')}</span><b class="pos">${pc(x.p)}%</b><small>${t('mModel')}</small></div>
            <div><span>${t('marketImpl')}</span><b>${pc(1 / x.o)}%</b><small>${t('mMarket')}</small></div>
            <div><span>${t('diff')}</span><b class="pos">+${gap.toFixed(1)}</b><small>${t('pp')}</small></div>
            <div><span>${t('fair')} / ${t('oddsWord')}</span><b style="font-size:16px;white-space:nowrap"><span class="pos">${O(fair)}</span><span class="dim"> / </span>${O(x.o)}</b><small>EV <b class="pos num">${evTxt(x.e)}</b></small></div>
          </div>
          <p class="why" style="margin:0"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" style="flex:none;margin-top:2px"><path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18.4 5.6l-2.1 2.1M21 12h-3M9 18h6M10 21h4M12 8a4 4 0 00-2 7.5V17h4v-1.5A4 4 0 0012 8z"/></svg><span>${why(m, x)}</span></p>
        </div>
        <div class="stack" style="gap:12px;position:relative;z-index:1;justify-content:space-between">
          <div class="row between"><div class="legend"><span><i style="--c:var(--cyan)"></i>${t('odds48')}</span><span><i class="dash" style="--c:var(--green)"></i>${t('fair')} ${O(fair)}</span></div><span class="ev hit" style="height:32px;font-size:14px;min-width:84px">${evTxt(x.e)}</span></div>
          ${C.line({ series: [{ pts: h, color: 'var(--cyan)', area: true, name: t('mk_' + x.k) }], h: 170, min: Math.min(...h, fair) * 0.98, max: Math.max(...h, fair) * 1.02, hline: { v: fair, label: t('fair') + ' ' + O(fair), color: 'var(--green)' }, xl: [[0, '−48' + t('hShort')], [n - 1, t('now')]], xn, fmt: 'odds', aria: t('odds48') })}
          <div class="row" style="gap:8px"><a class="btn btn-pro" style="flex:1" href="#match-${m.id}">${ico(IC.an, 15)}${t('openAnalysis')}</a><a class="btn" href="#compare-${m.id}">${ico(IC.vs, 15)}1v1</a><a class="btn" href="#live-${m.id}">${ico(IC.live, 15)}${t('liveShort')}</a>${star(m.id)}</div>
        </div>
      </section>`;
    })() : '';

    const qfBar = `<div class="qf" role="group" aria-label="${t('quickFilters')}">${Object.keys(QF).map((k) => `<button type="button" data-act="qf" data-arg="${k}" aria-pressed="${qf === k}">${k === 'live' ? '<span class="pulse-dot"></span>' : ''}${t('qf_' + k)}<span class="n">${base.filter(QF[k]).length}</span></button>`).join('')}</div>`;

    const kpis = `<div class="kpis" style="animation:rise .5s var(--ease) both">
      <div class="kpi"><span>${t('kMatches')}</span><b>${base.length}</b><small>${t('kLeagues').replace('{n}', new Set(base.map((m) => m.lg)).size)}</small></div>
      <div class="kpi"><span>${t('kSignals')}</span><b class="pos">${signals.length}</b><small>${signals[0] ? t('kBest') + ' ' + evTxt(signals[0].x.e) : '—'}</small></div>
      <div class="kpi"><span>${t('kConf')}</span><b>${avgConf}<span class="dim" style="font-size:13px">/100</span></b><small>${t('kConfSub')}</small></div>
      <div class="kpi"><span>${t('kClv')}</span><b class="cy">+${R.clv}%</b><small>Brier ${R.brier.toFixed(3)}</small></div>
    </div>`;

    const card = ({ m, x }, i) => {
      const locked = !st.pro && i >= 3, h = Charts.hist(x.o, m.drift, i + 3, n), fair = 1 / x.p, [fa, fp] = fav(m), hit = x.e >= 0.05;
      return `<article class="glass sig card ${locked ? 'locked' : ''}" style="animation-delay:${i * 0.06}s">
        ${locked ? `<div class="gate"><span class="lock">PRO</span><b style="font-family:var(--f-display);font-size:15px">${t('lockedSig')}</b><button type="button" class="btn btn-pro btn-sm" data-act="pro">${t('unlockDemo')}</button></div>` : ''}
        <div class="row between"><span class="chip"><i style="width:6px;height:6px;border-radius:50%;background:${D.lgColor[m.lg]}"></i>${lgName(m.lg)}</span><span class="row" style="gap:8px">${status(m)}<span class="num mute" style="font-size:12px">${m.t}</span></span></div>
        <div class="duel sm"><div class="side">${crest(m, 'h', 'md')}<b>${nm(m.h)}</b></div><div class="mid">${m.derby ? `<span class="chip amb">${t('derby')}</span>` : '<span class="dim" style="font-size:12px">vs</span>'}</div><div class="side away">${crest(m, 'a', 'md')}<b>${nm(m.a)}</b></div></div>
        <div class="tags"><span class="tag ${x.k.length === 1 ? 'on' : ''}">1X2 <b>${fa} ${pc(fp, 0)}%</b></span><span class="tag ${['o25', 'u25'].includes(x.k) ? 'on' : ''}">xG <b>${(m.lh + m.la).toFixed(1)}</b></span><span class="tag ${['o25', 'u25'].includes(x.k) ? 'on' : ''}">2.5+ <b>${pc(m.r.o25, 0)}%</b></span><span class="tag ${hit ? 'on' : ''}">EV <b>${evTxt(x.e)}</b></span></div>
        <div class="mkt">
          <div class="stack" style="gap:3px"><span class="row" style="gap:6px">${kindTag(x.k)}<span class="mute" style="font-size:11px;font-weight:600">${t('strongest')}</span></span><span class="name">${t('mk_' + x.k)}</span></div>
          <div class="stack" style="gap:4px;align-items:flex-end"><span><span class="ml">${t('oddsWord')}</span><span class="num" style="font-size:20px;font-weight:700">${O(x.o)}</span></span><span><span class="ml">${t('fair')}</span><span class="num" style="color:var(--green);font-weight:600">${O(fair)}</span></span></div>
          <div class="duo" style="grid-column:1/-1;margin-top:8px">
            <div class="row between" style="height:auto;background:none;font-size:11.5px;color:var(--mute);overflow:visible"><span>${t('model')} <b class="num" style="color:var(--green)">${pc(x.p)}%</b></span><span>${t('diff')} <b class="num" style="color:${hit ? 'var(--green)' : 'var(--ink-2)'}">${(x.p - 1 / x.o) * 100 >= 0 ? '+' : '−'}${Math.abs((x.p - 1 / x.o) * 100).toFixed(1)}</b></span><span>${t('marketImpl')} <b class="num" style="color:var(--ink-2)">${pc(1 / x.o)}%</b></span></div>
            <div><i style="width:${pc(x.p)}%;background:var(--grad-pos)"></i></div>
            <div><i style="width:${pc(1 / x.o)}%;background:rgba(255,255,255,.35);animation-delay:.15s"></i></div>
          </div>
        </div>
        ${C.spark(h, 'var(--cyan)', { h: 52, fair, xn, name: t('mk_' + x.k), aria: t('odds48'), min: Math.min(...h, fair) * 0.985, max: Math.max(...h, fair) * 1.015 })}
        <div class="row" style="gap:8px"><a class="btn btn-sm" style="flex:1" href="#match-${m.id}">${ico(IC.an, 14)}${t('analysis')}</a><a class="btn btn-sm" href="#compare-${m.id}">${ico(IC.vs, 14)}1v1</a>${star(m.id)}</div>
      </article>`;
    };

    const row = (m, i) => {
      const h = Charts.hist(m.odds[0], m.drift, i + 11, n), fair = 1 / m.r.H, L = D.liveNow[m.id], b = m.best;
      return `<div class="mrow ${b.e >= 0.05 ? 'sigrow' : ''}" data-key="${m.id}" style="animation-delay:${0.03 * i}s">
        <div class="when"><b>${m.t}</b>${status(m)}</div>
        <div class="tm"><div>${crest(m, 'h')}<span>${nm(m.h)}</span>${L ? `<span class="sc">${L.score[0]}</span>` : ''}</div><div>${crest(m, 'a')}<span class="mute">${nm(m.a)}</span>${L ? `<span class="sc">${L.score[1]}</span>` : m.derby ? `<span class="chip amb" style="margin-left:auto;height:20px;font-size:10px">${t('derby')}</span>` : ''}</div></div>
        <div class="pr"><div class="lab"><span style="color:var(--home)">${pc(m.r.H, 0)}</span><span class="mute">${pc(m.r.D, 0)}</span><span style="color:var(--away)">${pc(m.r.A, 0)}</span></div>${tri(m.r)}</div>
        <div class="spk">${C.spark(h, 'var(--home)', { h: 38, fair, xn, name: '1 · ' + nm(m.h), aria: t('odds48'), min: Math.min(...h, fair) * 0.99, max: Math.max(...h, fair) * 1.01 })}</div>
        <div class="bm right stack" style="gap:3px;align-items:flex-end"><span class="row" style="gap:6px;flex-wrap:nowrap">${kindTag(b.k)}<span style="font-size:12.5px;font-weight:600">${t('mk_' + b.k)}</span></span><span class="cmp"><span class="ml">${t('model')}</span><b style="color:var(--green)">${pc(b.p)}</b><span class="ml" style="margin-left:4px">${t('marketImpl')}</span><b style="color:var(--mute)">${pc(1 / b.o)}</b></span><span class="cmp"><span class="ml">${t('fair')}</span><b style="color:var(--green)">${O(1 / b.p)}</b><span class="ml" style="margin-left:4px">${t('oddsWord')}</span><b>${O(b.o)}</b></span></div>
        <div class="evc right">${evB(b.e)}</div>
        <div class="acts">${cmpBtn(m.id)}<a class="ibtn" href="#match-${m.id}" data-tip="${t('analysis')}" aria-label="${t('analysis')}">${ico(IC.an)}</a><a class="ibtn" href="#compare-${m.id}" data-tip="1v1" aria-label="1v1">${ico(IC.vs)}</a><a class="ibtn" href="#live-${m.id}" data-tip="${t('liveShort')}" aria-label="${t('liveShort')}" style="${m.st === 'live' ? 'color:var(--green);border-color:rgba(52,245,176,.4)' : ''}">${ico(IC.live)}</a></div>
      </div>`;
    };

    return `
    <div class="row between" style="align-items:flex-end">
      <div class="stack" style="gap:6px"><span class="eyebrow"><span class="ok-dot"></span><span id="upd">${updatedTxt()}</span></span><h1>${t('dashTitle')}</h1></div>
      <span class="mute" style="font-size:13px">${todayTxt()}</span>
    </div>
    ${heroHtml}
    ${kpis}
    ${qfBar}
    <section aria-labelledby="sigH">
      <div class="sec-h"><div class="row" style="gap:10px"><h2 id="sigH">${t('moreSignals')}</h2><span class="sub">${t('moreSub')}</span></div>
        <div class="row" style="gap:6px"><button type="button" class="ibtn" data-act="car" data-arg="-1" aria-label="${t('prev')}">${ico(IC.l)}</button><button type="button" class="ibtn" data-act="car" data-arg="1" aria-label="${t('next')}">${ico(IC.r)}</button></div></div>
      ${more.length ? `<div class="car" id="car" tabindex="0" aria-label="${t('moreSignals')}">${more.map(card).join('')}</div>` : `<div class="glass empty">${t('noSignals')}</div>`}
    </section>

    <div class="board">
      <section class="glass" aria-labelledby="mH" style="animation:rise .5s .1s var(--ease) both">
        <div class="sec-h" style="padding:16px 18px 0;margin-bottom:8px"><div class="row" style="gap:10px"><h2 id="mH">${t('matchesToday')}</h2><span class="sub">${t('rows').replace('{n}', list.length)}</span></div>
          <div class="seg" role="group" aria-label="${t('sortBy')}">${['time', 'ev', 'conf'].map((k) => `<button type="button" data-act="sort" data-arg="${k}" aria-pressed="${st.sort === k}">${t('sort_' + k)}</button>`).join('')}</div></div>
        <div class="mlist">
          <div class="mhead"><span>${t('colTime')}</span><span>${t('match')}</span><span>1 · X · 2 %</span><span>${t('colOdds')}</span><span>${t('colBest')}</span><span>EV</span><span style="text-align:right">${t('colAct')}</span></div>
          ${sorted.length ? sorted.map(row).join('') : `<div class="empty">${t('noMatchesQf')}</div>`}
        </div>
      </section>

      <aside class="stack" style="gap:16px">
        <section class="glass side-card" style="animation:rise .5s .15s var(--ease) both">
          <div class="sec-h" style="margin-bottom:8px"><h2>${t('movers')}</h2><span class="sub">48${t('hShort')}</span></div>
          ${movers.map((m) => { const d = -m.drift / (1 + m.drift) * 100, up = d > 0; return `<a class="mover" href="#match-${m.id}" style="color:inherit;text-decoration:none"><span style="font-weight:600">${nm(m.h)} <span class="mute" style="font-weight:500">– ${nm(m.a)}</span></span>
            <span class="track" style="display:flex;justify-content:${up ? 'flex-start' : 'flex-end'};height:6px;overflow:hidden"><i class="gbar ${up ? '' : 'a rev'}" style="width:${(Math.abs(m.drift) / mvMax) * 100}%;height:6px;${up ? 'background:linear-gradient(90deg,rgba(255,181,71,.3),var(--amber));box-shadow:0 0 12px -3px rgba(255,181,71,.6)' : ''}"></i></span>
            <b class="num" style="text-align:right;font-size:12.5px;color:${up ? 'var(--amber)' : 'var(--cyan)'}">${up ? '▲' : '▼'}${Math.abs(d).toFixed(1)}%</b></a>`; }).join('')}
          <p class="dim" style="font-size:11.5px;margin:10px 0 0">${t('moversNote')}</p>
        </section>
        <section class="glass side-card" style="animation:rise .5s .2s var(--ease) both">
          <div class="sec-h" style="margin-bottom:6px"><h2>${t('acc30')}</h2><a class="btn btn-sm" href="#record">${t('details')}</a></div>
          <div class="row" style="gap:18px;margin-bottom:10px"><div class="stack" style="gap:0"><span class="mute" style="font-size:11.5px">CLV</span><b class="num pos" style="font-size:20px">+${R.clv}%</b></div><div class="stack" style="gap:0"><span class="mute" style="font-size:11.5px">Brier</span><b class="num" style="font-size:20px">${R.brier.toFixed(3)}</b></div><div class="stack" style="gap:0"><span class="mute" style="font-size:11.5px">${t('hitsShort')}</span><b class="num" style="font-size:20px">${R.hits}/${R.signals}</b></div></div>
          ${C.line({ series: [{ pts: R.clvSeries, color: 'var(--green)', area: true, name: 'CLV' }], h: 110, min: 0, max: 3.5, fmt: 'pct1', xn: R.clvSeries.map((_, i) => t('week') + ' ' + (i + 1)), ticks: 3, aria: 'CLV' })}
        </section>
      </aside>
    </div>`;
  }

  /* ---------------- MATCH ---------------- */
  function deepFor(m) {
    if (D.deep[m.id]) return D.deep[m.id];
    const k = m.lh / (m.lh + m.la);
    return { form: [['W', 'D', 'W', 'L', 'W'], ['D', 'L', 'W', 'D', 'W']], radar: { axes: ['attack', 'defense', 'form', 'xg', 'setp'], a: [0.5 + k * 0.4, 0.6, 0.7, 0.5 + k * 0.35, 0.65], b: [0.9 - k * 0.4, 0.6, 0.62, 0.85 - k * 0.35, 0.6] }, xg: [Array.from({ length: 10 }, (_, i) => m.lh + Math.sin(i) * 0.15), Array.from({ length: 10 }, (_, i) => m.la + Math.cos(i) * 0.12)], zones: { a: [33, 31, 36], b: [35, 32, 33] }, cmp: [], players: [], versions: [['t24', m.lh * 0.97, m.la * 1.02], ['t2', m.lh * 0.99, m.la], ['lock', m.lh, m.la]], pick: null };
  }
  function verdict(m) {
    const r = m.r, fav = r.H > r.A ? nm(m.h) : nm(m.a), fp = Math.max(r.H, r.A);
    const goals = r.o25 >= 0.55 ? t('vGoalsHi') : r.o25 <= 0.45 ? t('vGoalsLo') : t('vGoalsMid');
    const val = m.best.e >= 0.05 ? t('vValue').replace('{m}', t('mk_' + m.best.k)).replace('{e}', evTxt(m.best.e)) : t('vNoValue');
    return `${t('vFav').replace('{t}', fav).replace('{p}', pc(fp))} ${goals} ${val}`;
  }
  function drivers(m, dp) {
    const r = m.r, out = [];
    out.push(['pos', t('drXg').replace('{a}', m.lh.toFixed(2)).replace('{b}', m.la.toFixed(2))]);
    if (m.flags.includes('abs')) out.push(['red', t('drAbs')]);
    if (m.flags.includes('rot')) out.push(['amb', t('drRot')]);
    if (m.flags.includes('lineup')) out.push(['amb', t('drLineup')]);
    out.push(['cy', t('drScore').replace('{s}', r.top[0][1]).replace('{p}', pc(r.top[0][0]))]);
    return out.slice(0, 3);
  }
  function match(id) {
    const st = S(), m = byId(id) || byId('ars-che'), r = m.r, dp = deepFor(m), mode = st.mode;
    const modes = ['quick', 'analyst', 'pro'];
    const timeA = M.timing(m.lh), timeB = M.timing(m.la), tmax = Math.max(...timeA, ...timeB);
    const head = `
    <section class="card glass" style="display:flex;flex-direction:column;gap:18px">
      <div class="row between"><a href="#home" class="btn btn-sm">← ${t('back')}</a><span class="mute" style="font-size:13px">${lgName(m.lg)} · <span class="num">${m.t}</span></span><span class="row" style="gap:6px">${cmpBtn(m.id)}${star(m.id)}</span></div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px">
        <div class="stack" style="align-items:center;gap:8px">${crest(m, 'h', 'lg')}<b style="font-size:17px">${nm(m.h)}</b><div class="row" style="gap:4px">${formChips(dp.form[0])}</div></div>
        <div class="stack" style="align-items:center;gap:2px"><span class="mute" style="font-size:12px">${t('xgExp')}</span><span class="num" style="font-size:clamp(28px,5vw,40px);letter-spacing:-.02em">${m.lh.toFixed(2)}<span class="dim"> : </span>${m.la.toFixed(2)}</span><span class="mute" style="font-size:12px">${t('likely')} ${r.top[0][1]}</span></div>
        <div class="stack" style="align-items:center;gap:8px">${crest(m, 'a', 'lg')}<b style="font-size:17px">${nm(m.a)}</b><div class="row" style="gap:4px">${formChips(dp.form[1])}</div></div>
      </div>
      <div class="stack" style="gap:8px">${tri(r)}<div class="row between"><span><b class="num" style="color:var(--home);font-size:18px">${pc(r.H)}%</b> <span class="mute" style="font-size:12px">${t('win1')}</span></span><span><b class="num" style="font-size:18px">${pc(r.D)}%</b> <span class="mute" style="font-size:12px">${t('draw')}</span></span><span><b class="num" style="color:var(--away);font-size:18px">${pc(r.A)}%</b> <span class="mute" style="font-size:12px">${t('win2')}</span></span></div></div>
    </section>
    <div class="row between">
      <div class="seg" role="group" aria-label="${t('viewMode')}">${modes.map((x) => `<button type="button" data-act="mode" data-arg="${x}" aria-pressed="${mode === x}">${t('mode_' + x)}${x === 'pro' ? ' <span class="lock">PRO</span>' : ''}</button>`).join('')}</div>
      <a class="btn btn-sm" href="#compare-${m.id}">${t('open1v1')} →</a>
    </div>`;

    const quick = `
    <div class="grid g2">
      <section class="card hot"><div class="card-h"><h2>${t('aiVerdict')}</h2><span class="chip ${m.vol >= 60 ? 'amb' : 'cy'}">${t('volatility')} ${m.vol}</span></div>
        <p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:var(--ink2)">${verdict(m)}</p>
        <div class="stack">${drivers(m, dp).map(([c, x]) => `<div class="row" style="flex-wrap:nowrap;gap:10px;padding:10px 12px;border-radius:12px;background:var(--surf)"><span class="dot ${c}" style="flex:none;color:var(--${c === 'cy' ? 'cyan' : c === 'amb' ? 'amber' : c})"></span><span style="font-size:14px">${x}</span></div>`).join('')}</div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('keyMarkets')}</h2></div>
        <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));justify-items:center;gap:8px">
          ${[['mk_h', r.H, 'var(--home)'], ['mk_o25', r.o25, 'var(--green)'], ['mk_btts', r.btts, 'var(--cyan)']].map(([k, p, c]) => `<div class="stack" style="align-items:center;gap:6px">${C.ring(p, { size: 88, stroke: 7, big: pc(p, 0) + '%', color: c })}<span style="font-size:13px;text-align:center" class="mute">${t(k)}</span></div>`).join('')}
        </div>
        <div class="stack" style="margin-top:14px;gap:8px">${m.mk.filter((x) => ['h', 'o25', 'btts'].includes(x.k)).map((x) => `<div class="row between" style="font-size:14px"><span>${t('mk_' + x.k)} <span class="mute num">@ ${O(x.o)}</span></span><span class="row" style="gap:8px">${evBadge(x.e)}${bell(m, x.k)}</span></div>`).join('')}</div>
      </section>
    </div>`;

    const analyst = `
    <div class="grid g2">
      <section class="card"><div class="card-h"><h2>${t('goals')}</h2><span class="mute">${t('fromModel')}</span></div>
        <div class="row" style="gap:20px;flex-wrap:wrap;justify-content:center">${C.semi(r.o25, { w: 230, big: pc(r.o25) + '%', small: t('mk_o25') })}
          <div class="stack" style="flex:1;min-width:180px">${[['mk_o15', r.o15], ['mk_o35', r.o35], ['mk_btts', r.btts], ['csHome', r.csH]].map(([k, p]) => `<div class="stack" style="gap:4px"><div class="row between" style="font-size:13px"><span class="mute">${t(k)}</span><b class="num">${pc(p)}%</b></div><div class="meter"><i style="width:${pc(p)}%;background:var(--pos)"></i></div></div>`).join('')}</div></div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('teamProfile')}</h2><span class="row" style="gap:10px;font-size:12px"><span class="row" style="gap:5px"><i style="width:10px;height:3px;background:var(--home);display:inline-block"></i>${ab(m.h)}</span><span class="row" style="gap:5px"><i style="width:10px;height:3px;background:var(--away);display:inline-block"></i>${ab(m.a)}</span></span></div>
        <div style="max-width:340px;margin:0 auto">${C.radar(dp.radar.axes.map((x) => t('ax_' + x)), dp.radar.a, dp.radar.b, { names: [nm(m.h), nm(m.a)] })}</div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('xgTrend')}</h2>${sample()}</div>
        ${C.line({ series: [{ pts: dp.xg[0], color: 'var(--home)', area: true, name: nm(m.h) }, { pts: dp.xg[1], color: 'var(--away)', area: true, name: nm(m.a) }], h: 200, min: 1, max: 2.1, xl: [[0, t('m10')], [9, t('last')]], xn: dp.xg[0].map((_, i) => t('game') + ' ' + (i + 1)), fmt: 'num', aria: t('xgTrend') })}
      </section>
      <section class="card"><div class="card-h"><h2>${t('goalTiming')}</h2><span class="mute">${t('perBucket')}</span></div>
        <div class="stack" style="gap:9px">${['0–15', '16–30', '31–45', '46–60', '61–75', '76–90+'].map((b, i) => `<div style="display:grid;grid-template-columns:58px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;font-size:12px"><span class="num mute">${b}'</span>
          <div class="track" style="display:flex;justify-content:flex-end;height:14px"><i class="gbar h rev" style="height:14px;width:${(timeA[i] / tmax) * 100}%;background:linear-gradient(270deg,var(--home),rgba(91,95,224,.25));animation-delay:${i * 0.05}s" title="${nm(m.h)} ${timeA[i].toFixed(2)}"></i></div>
          <div class="track" style="height:14px"><i class="gbar a" style="height:14px;width:${(timeB[i] / tmax) * 100}%;background:linear-gradient(90deg,var(--away),rgba(30,143,214,.25));animation-delay:${i * 0.05}s" title="${nm(m.a)} ${timeB[i].toFixed(2)}"></i></div></div>`).join('')}
          <div class="row between mute" style="font-size:12px;padding-left:66px"><span>← ${nm(m.h)}</span><span>${nm(m.a)} →</span></div></div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('zones')}</h2><span class="mute">${t('zonesSub')}</span></div>
        ${C.pitchHeatmap(dp.zones.a, dp.zones.b, { iso: mode === 'pro', homeName: nm(m.h), awayName: nm(m.a), labels: [t('left'), t('centre'), t('right')], homeColor: '#8C8FFF', awayColor: '#3BC9F5' })}
      </section>
      <section class="card"><div class="card-h"><h2>${t('volConf')}</h2></div>
        ${[['confidence', Math.min(r.conf, 95), 'var(--green)', t('confLine')], ['volatility', m.vol, m.vol >= 60 ? 'var(--amber)' : 'var(--cyan)', t('volLine')]].map(([k, v, c, line]) => `<div class="stack" style="gap:6px;margin-bottom:16px"><div class="row between"><b style="text-transform:capitalize">${t(k)}</b><span class="num" style="color:${c};font-size:20px">${v}<span class="dim" style="font-size:12px">/100</span></span></div>
          <div style="display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:3px">${Array.from({ length: 20 }, (_, i) => `<i style="height:16px;border-radius:3px;background:${i < v / 5 ? c : 'rgba(255,255,255,.07)'};animation:rise .4s ${i * 0.02}s both"></i>`).join('')}</div><span class="mute" style="font-size:13px">${line}</span></div>`).join('')}
      </section>
    </div>`;

    // Pro
    const cells = []; let mx = 0;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) mx = Math.max(mx, r.M[i][j]);
    const vers = dp.versions.map(([k, a, b]) => [k, M.predict(a, b)]);
    const pick = dp.pick;
    const pro = `
    <div class="grid g2 locked" style="border-radius:var(--r-lg)">
      ${gate('proMatch')}
      <section class="card"><div class="card-h"><h2>${t('mvm')}</h2><span class="mute">${t('signalRule')}</span></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>${t('marketCol')}</th><th>${t('model')}</th><th>${t('fair')}</th><th>${t('odds')}</th><th>EV</th><th><span class="sr">${t('alertSet')}</span></th></tr></thead><tbody>
        ${m.mk.map((x) => `<tr><td>${t('mk_' + x.k)}</td><td>${pc(x.p)}%</td><td class="mute">${O(1 / x.p)}</td><td>${O(x.o)}</td><td>${evBadge(x.e)}</td><td style="width:40px">${bell(m, x.k)}</td></tr>`).join('')}</tbody></table></div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('scoreMatrix')}</h2><span class="mute">${ab(m.h)} ↓ · ${ab(m.a)} →</span></div>
        <div style="display:grid;grid-template-columns:24px repeat(5,minmax(0,1fr));gap:5px">
          <span></span>${[0, 1, 2, 3, '4+'].map((x) => `<span class="num" style="text-align:center;font-size:11px;color:var(--away)">${x}</span>`).join('')}
          ${[0, 1, 2, 3, 4].map((i) => `<span class="num" style="font-size:11px;color:var(--home);align-self:center">${i === 4 ? '4+' : i}</span>` + [0, 1, 2, 3, 4].map((j) => { const v = r.M[i][j], a = v / mx, top = r.top[0][1] === i + ':' + j; return `<span class="num" style="height:44px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:12px;background:rgba(139,147,255,${(0.05 + a * 0.7).toFixed(2)});color:${a > 0.5 ? '#fff' : 'var(--ink2)'};${top ? 'outline:2px solid var(--pos);outline-offset:-2px' : ''}">${pc(v)}</span>`; }).join('')).join('')}
        </div>
      </section>
      <section class="card"><div class="card-h"><h2>${t('fcShift')}</h2><span class="mute">${t('mk_h')}</span></div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px">${vers.map(([k, vr], i) => { const prev = i ? vers[i - 1][1].H : null, d = prev == null ? null : vr.H - prev; return `<div class="stack" style="gap:4px;padding:12px;border-radius:14px;background:var(--surf);border:1px solid ${i === vers.length - 1 ? 'rgba(52,245,176,.35)' : 'var(--line)'};${i === vers.length - 1 ? 'background:linear-gradient(180deg,rgba(52,245,176,.10),rgba(52,245,176,.02))' : ''}"><span class="mute" style="font-size:12px">${t('v_' + k)}</span><span class="num" style="font-size:20px">${pc(vr.H)}%</span><span class="track" style="height:5px"><i class="gbar ${i === vers.length - 1 ? 'g' : 'h'}" style="height:5px;width:${pc(vr.H)}%"></i></span>${d == null ? '<span class="dim" style="font-size:12px">—</span>' : `<span class="num ${d >= 0 ? 'pos' : 'red'}" style="font-size:12px">${d >= 0 ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(1)}</span>`}</div>`; }).join('')}</div>
        ${pick ? `<div class="row between" style="margin-top:14px;padding:12px;border-radius:14px;background:var(--pos-bg);border:1px solid rgba(46,230,166,.3)"><span style="font-size:14px">${t('clvLine').replace('{o}', O(pick.odds)).replace('{c}', O(pick.close))}</span><b class="num pos" style="font-size:18px">+${((pick.odds / pick.close - 1) * 100).toFixed(1)}%</b></div>` : ''}
      </section>
      <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="card-h" style="margin:0"><h2>${t('chatTitle')}</h2><span class="chip cy">${t('chatScope')}</span></div>
        <div id="chatLog" class="stack" style="gap:8px;max-height:280px;overflow:auto">${(st.chat[m.id] || [{ who: 'ai', txt: t('chatHello') }]).map((c) => `<div style="max-width:88%;padding:10px 12px;border-radius:14px;font-size:14px;line-height:1.5;${c.who === 'me' ? 'align-self:flex-end;background:var(--surf2)' : 'background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.2)'}">${c.typing ? TYPING : esc(c.txt)}</div>`).join('')}</div>
        <div class="row" style="gap:6px">${['qValue', 'qWin', 'qGoals', 'qForm', 'qAbs', 'qScore'].map((q) => `<button type="button" class="chip" style="height:32px;border:1px solid var(--line2);cursor:pointer" data-act="ask" data-arg="${q}">${t(q)}</button>`).join('')}</div>
        <form class="row" style="flex-wrap:nowrap" data-form="chat" data-arg="${m.id}"><label class="sr" for="chatIn">${t('chatPh')}</label><input id="chatIn" autocomplete="off" placeholder="${t('chatPh')}" style="flex:1;height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--line2);background:var(--bg2);font-size:16px"><button class="btn btn-pro" type="submit">${t('send')}</button></form>
        <span class="dim" style="font-size:12px">${t('chatNote')}</span>
      </section>
    </div>`;
    return head + quick + (mode !== 'quick' ? analyst : '') + (mode === 'pro' ? pro : '');
  }

  function chatAnswer(m, q) {
    const r = m.r, low = q.toLowerCase();
    if (/стойност|value|\bev\b|\+ev|залог/.test(low)) return m.best.e >= 0.05 ? t('aValue').replace('{m}', t('mk_' + m.best.k)).replace('{p}', pc(m.best.p)).replace('{o}', O(m.best.o)).replace('{e}', evTxt(m.best.e)) : t('aNoValue');
    if (/контуз|липс|injur|absen|защит/.test(low)) return m.flags.includes('abs') ? t('aAbs') : t('aNoAbs');
    if (/резултат|score|точен/.test(low)) return t('aScore').replace('{s}', r.top.map(([p, s]) => `${s} (${pc(p)}%)`).join(', '));
    if (/кога|минут|полувреме|when|minute|half/.test(low)) { const tm = M.timing(m.lh + m.la), i = tm.indexOf(Math.max(...tm)); return t('aTiming').replace('{b}', ['0–15', '16–30', '31–45', '46–60', '61–75', '76–90+'][i]); }
    if (/гол\/гол|двата|btts|both/.test(low)) return t('aBtts').replace('{b}', pc(r.btts)).replace('{o}', O(m.odds[5])).replace('{f}', O(1 / r.btts));
    if (/гол|goal|над|под|over|under|2\.5/.test(low)) return t('aGoals').replace('{o}', pc(r.o25)).replace('{b}', pc(r.btts)).replace('{l}', (m.lh + m.la).toFixed(2));
    if (/победа|печели|фаворит|кой|1x2|win|favou?rite|who/.test(low)) return t('aWin').replace('{h}', nm(m.h)).replace('{ph}', pc(r.H)).replace('{d}', pc(r.D)).replace('{a}', nm(m.a)).replace('{pa}', pc(r.A));
    if (/xg|очаквани|expected/.test(low)) return t('aXg').replace('{h}', nm(m.h)).replace('{x}', m.lh.toFixed(2)).replace('{a}', nm(m.a)).replace('{y}', m.la.toFixed(2));
    if (/форма|form/.test(low)) { const f = (D.statsFor(m).form || [[], []]).map((x) => x.map((c) => t('f' + c)).join(' ')); return t('aForm').replace('{h}', nm(m.h)).replace('{fh}', f[0]).replace('{a}', nm(m.a)).replace('{fa}', f[1]); }
    if (/увереност|риск|несигур|нестаб|confiden|risk|volatil/.test(low)) return t('aRisk').replace('{c}', Math.min(r.conf, 95)).replace('{v}', m.vol);
    if (/коеф|честен|odds|fair|price/.test(low)) return t('aOdds').replace('{h}', O(m.odds[0])).replace('{fh}', O(1 / r.H)).replace('{o}', O(m.odds[3])).replace('{fo}', O(1 / r.o25));
    if (/корнер|ъглов|картон|corner|card/.test(low)) return t('aNoData');
    return t('aDefault');
  }

  /* ---------------- 1v1 COMPARE + WHAT-IF ---------------- */
  const picker = (route, cur) => `<label class="picker"><span class="sr">${t('pickMatch')}</span><select data-nav="${route}" aria-label="${t('pickMatch')}">${enriched().map((x) => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${nm(x.h)} – ${nm(x.a)} · ${x.t}</option>`).join('')}</select></label>`;
  function compare(id) {
    const st = S(), m = byId(id) || byId('ars-che'), dp = deepFor(m), sim = st.sim, stats = D.statsFor(m);
    let lh = m.lh * sim.ha / 100, la = m.la * sim.aa / 100;
    // baseline λ already reflects each player's default status (p.st); apply only the change
    dp.players.forEach((p) => {
      const v = sim.pl[p.id] ?? (p.st ? 100 : 0), fit = v / 100;
      const f = p.st === 1 ? (v === 0 ? 1 - p.imp : 1 - p.imp * (1 - fit) * 0.5) : (v === 0 ? 1 : 1 / (1 + p.imp * fit));
      if (p.side === 'h') lh *= f; else la *= f;
    });
    const base = m.r, nr = M.predict(lh, la);
    const delta = (a, b) => { const d = (a - b) * 100; return `<span class="num ${Math.abs(d) < 0.05 ? 'dim' : d > 0 ? 'pos' : 'red'}" style="font-size:12px">${Math.abs(d) < 0.05 ? '±0.0' : (d > 0 ? '▲' : '▼') + Math.abs(d).toFixed(1)}</span>`; };
    const tab = st.cmpTab || 'tactics';
    const rows = tab === 'context' ? stats.context : stats[tab];
    const bar = ([k, a, b, better, unit = ''], i) => {
      const tot = a + b || 1, aw = (a / tot) * 100, aWin = a === b ? null : better === 'high' ? a > b : a < b;
      return `<div class="stack" style="gap:6px"><div class="row between" style="font-size:13px;flex-wrap:nowrap"><b class="num" style="color:${aWin ? 'var(--home)' : 'var(--ink-2)'};font-size:15px">${a}${unit}</b><span class="mute" style="text-align:center">${t('c_' + k)}<span class="dim" style="font-size:11px"> · ${t(better === 'high' ? 'hiBetter' : 'loBetter')}</span></span><b class="num" style="color:${aWin === false ? 'var(--away)' : 'var(--ink-2)'};font-size:15px">${b}${unit}</b></div>
        <div style="display:flex;gap:4px;height:10px"><span class="track" style="flex:${aw};display:flex;justify-content:flex-end"><i class="gbar h rev" style="width:100%;height:10px;opacity:${aWin ? 1 : 0.35};background:linear-gradient(270deg,var(--home),rgba(91,95,224,.25));animation-delay:${i * 0.05}s"></i></span><span class="track" style="flex:${100 - aw}"><i class="gbar a" style="width:100%;height:10px;opacity:${aWin === false ? 1 : 0.35};animation-delay:${i * 0.05}s"></i></span></div></div>`;
    };
    const formRow = `<div class="stack" style="gap:8px"><span class="mute" style="font-size:13px;text-align:center">${t('c_form')}</span><div class="row between">${[0, 1].map((k) => `<span class="row" style="gap:4px">${stats.form[k].map((x) => `<span class="num" style="width:24px;height:24px;border-radius:7px;display:inline-grid;place-items:center;font-size:11px;background:${x === 'W' ? 'rgba(52,245,176,.18)' : x === 'L' ? 'rgba(255,93,108,.18)' : 'rgba(255,255,255,.06)'};color:${x === 'W' ? 'var(--green)' : x === 'L' ? 'var(--red)' : 'var(--ink-2)'}">${t('f' + x)}</span>`).join('')}</span>`).join('')}</div></div>`;
    return `
    <div class="row between" style="align-items:flex-end"><div class="stack" style="gap:4px"><h1>${t('cmpTitle')}</h1><span class="mute">${lgName(m.lg)} · ${m.t}</span></div><div class="row">${picker('compare', m.id)}${sample()}</div></div>
    <section class="card glass no-lift" style="padding:0;overflow:hidden">
      <div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch">
        <div class="row" style="gap:14px;padding:20px;flex-wrap:nowrap;background:linear-gradient(90deg,rgba(140,143,255,.22),transparent);clip-path:polygon(0 0,100% 0,92% 100%,0 100%)">${crest(m, 'h', 'lg')}<div class="stack" style="gap:0"><span class="mute" style="font-size:12px">${t('teamA')}</span><b style="font-family:var(--f-display);font-size:clamp(17px,2.4vw,26px)">${nm(m.h)}</b></div></div>
        <div class="stack" style="align-items:center;justify-content:center;padding:0 6px;gap:2px"><span style="font-family:var(--f-display);font-weight:800;font-size:28px;font-style:italic;color:var(--ink-2)">VS</span><span class="num mute" style="font-size:11px">${pc(base.H, 0)}·${pc(base.D, 0)}·${pc(base.A, 0)}</span></div>
        <div class="row" style="gap:14px;padding:20px;flex-wrap:nowrap;justify-content:flex-end;background:linear-gradient(270deg,rgba(59,201,245,.2),transparent);clip-path:polygon(8% 0,100% 0,100% 100%,0 100%)"><div class="stack" style="gap:0;align-items:flex-end"><span class="mute" style="font-size:12px">${t('teamB')}</span><b style="font-family:var(--f-display);font-size:clamp(17px,2.4vw,26px)">${nm(m.a)}</b></div>${crest(m, 'a', 'lg')}</div>
      </div>
    </section>
    <div class="grid g2">
      <section class="card no-lift"><div class="card-h"><h2>${t('advBench')}</h2><span class="mute">${t('last10')}</span></div>
        <div class="seg" role="tablist" style="margin-bottom:16px">${['tactics', 'shots', 'context'].map((k) => `<button type="button" role="tab" data-act="cmpTab" data-arg="${k}" aria-pressed="${tab === k}" aria-selected="${tab === k}">${t('tab_' + k)}</button>`).join('')}</div>
        <div class="stack" style="gap:16px" role="tabpanel">${rows.map(bar).join('')}${tab === 'context' ? formRow : ''}</div>
      </section>

      <section class="card hot locked no-lift" style="display:flex;flex-direction:column;gap:14px">
        ${gate('proSim')}
        <div class="card-h" style="margin:0"><h2>${t('whatIf')}</h2><button type="button" class="btn btn-sm" data-act="simReset">${t('reset')}</button></div>
        <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center">
          ${[['win1', nr.H, base.H, 'var(--home)'], ['draw', nr.D, base.D, 'var(--ink-2)'], ['win2', nr.A, base.A, 'var(--away)']].map(([k, p, b, c]) => `<div class="stack" style="gap:2px;padding:12px 6px;border-radius:14px;background:var(--surf);border:1px solid var(--edge)"><span class="mute" style="font-size:12px">${t(k)}</span><b class="num" data-v="${pc(p)}" style="font-size:22px;color:${c}">${pc(p)}%</b><span class="row" style="gap:4px;justify-content:center"><span class="ml">${t('vsBase')}</span>${delta(p, b)}</span></div>`).join('')}
        </div>
        ${tri(nr)}
        <div class="row between" style="font-size:13px"><span><span class="ml">${t('xgExp')}</span><b class="num">${lh.toFixed(2)} : ${la.toFixed(2)}</b></span><span><span class="ml">${t('mk_o25')}</span><b class="num">${pc(nr.o25)}%</b> ${delta(nr.o25, base.o25)}</span></div>
        ${[['ha', t('atkA').replace('{t}', nm(m.h)), 'var(--home)'], ['aa', t('atkB').replace('{t}', nm(m.a)), 'var(--away)']].map(([k, l, c]) => `<label class="field" for="sim_${k}" style="color:var(--ink-2)"><span class="row between"><span>${l}</span><b class="num">${sim[k]}%</b></span><input id="sim_${k}" type="range" min="70" max="130" value="${sim[k]}" data-in="sim_${k}" style="--c:${c};--p:${((sim[k] - 70) / 60) * 100}%;margin:4px 0"></label>`).join('')}
        ${dp.players.length ? `<div class="stack" style="gap:8px">${dp.players.map((p) => { const v = sim.pl[p.id] ?? 100, c = p.team === 'a' ? 'var(--home)' : 'var(--away)'; return `<div class="stack" style="gap:6px;padding:12px;border-radius:14px;background:var(--surf);border:1px solid ${v === 0 ? 'rgba(255,93,108,.35)' : 'var(--edge)'}">
          <div class="row between" style="flex-wrap:nowrap"><div class="stack" style="gap:0"><span style="font-size:14px;font-weight:600"><span style="color:${c}">${p.team === 'a' ? ab(m.h) : ab(m.a)}</span> · ${t('pl_' + p.role)}</span><span class="mute" style="font-size:12px">${t('impact')} ${(p.imp * 100).toFixed(0)}% ${t('impactOn')} ${p.side === 'h' ? ab(m.h) : ab(m.a)} xG</span></div>
          <button type="button" class="switch" data-act="plToggle" data-arg="${p.id}" aria-pressed="${v > 0}" aria-label="${t('available')}"></button></div>
          ${v > 0 ? `<label class="field" for="fit_${p.id}" style="font-size:12px"><span class="row between"><span>${t('fitness')}</span><b class="num" style="color:var(--ink)">${v}%</b></span><input id="fit_${p.id}" type="range" min="40" max="100" step="5" value="${v}" data-in="fit_${p.id}" style="--c:${c};--p:${((v - 40) / 60) * 100}%;margin:2px 0"></label>` : `<span class="chip red" style="align-self:flex-start">${t('out')}</span>`}</div>`; }).join('')}</div>` : `<p class="mute" style="margin:0;font-size:13px">${t('noPlayers')}</p>`}
        <button type="button" class="btn" data-act="aiRerun"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5"/></svg>${t('aiRerun')}</button>
        <span class="dim" style="font-size:12px">${t('simNote')}</span>
      </section>
    </div>`;
  }

  /* ---------------- LIVE RADAR ---------------- */
  function liveState(min, id = 'ars-che') {
    const m = byId(id) || byId('ars-che'), script = D.liveFor(m), ev = script.events.filter((e) => e[0] <= min);
    let gh = 0, ga = 0, red = false;
    ev.forEach(([, k, s]) => { if (k === 'goal') s === 'h' ? gh++ : ga++; if (k === 'red') red = true; });
    const rem = Math.max(0, (93 - min) / 93);
    let lh = m.lh * rem, la = m.la * rem;
    if (red) { lh *= 1.3; la *= 0.65; }
    const N = 9, fact = [1]; for (let i = 1; i < N; i++) fact[i] = fact[i - 1] * i;
    const P = (k, l) => Math.exp(-l) * l ** k / fact[k];
    let H = 0, Dr = 0, o25 = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = P(i, lh) * P(j, la), fh = gh + i, fa = ga + j; if (fh > fa) H += v; else if (fh === fa) Dr += v; if (fh + fa > 2) o25 += v; }
    const none = Math.exp(-(lh + la));
    return { gh, ga, red, H, D: Dr, A: 1 - H - Dr, o25, nextH: (1 - none) * (lh / (lh + la || 1)), nextA: (1 - none) * (la / (lh + la || 1)), none, ev, script };
  }
  function live(id) {
    const st = S(), m = byId(id) || byId('ars-che'), min = st.live.min, ls = liveState(min, m.id);
    const steps = []; for (let x = 0; x <= Math.max(min, 1); x += 3) steps.push(x); if (steps[steps.length - 1] !== min) steps.push(min);
    const series = steps.map((x) => liveState(x, m.id));
    const evMarkers = ls.script.events.filter((e) => e[0] <= min).map(([mm, k]) => ({ i: steps.findIndex((x) => x >= mm), label: `${mm}' ${k === 'goal' ? t('goal') : t('redCard')}`, color: k === 'goal' ? 'var(--green)' : 'var(--red)' }));
    const pre = Charts.hist(m.odds[0], m.drift, 7, 12), fairH = 1 / m.r.H;
    const press = ls.script.pressure, pi = Math.min(press.length - 1, Math.floor(min / 5)), mom = press[pi];
    const dp = deepFor(m), pick = dp.pick;
    const fcs = [...dp.versions.map(([k, a, b]) => [k, M.predict(a, b).H]), ['live', ls.H]];
    const clvP = pick ? pick.odds / pick.close - 1 : pre[0] / pre[pre.length - 1] - 1;
    return `
    <div class="row between" style="align-items:flex-end"><div class="stack" style="gap:4px"><h1>${t('liveTitle')}</h1><span class="mute">${t('liveSub')}</span></div><div class="row">${picker('live', m.id)}${sample()}</div></div>
    <div class="locked" style="display:flex;flex-direction:column;gap:16px;border-radius:var(--r-lg)">
    ${gate('proLive')}
    <section class="card glass no-lift" style="display:flex;flex-direction:column;gap:16px">
      <div class="row between"><span class="chip red"><span class="dot live"></span>LIVE · <span class="num">${min}'</span></span><span class="mute" style="font-size:13px">${lgName(m.lg)} · ${t('replay')}</span></div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px">
        <div class="stack" style="align-items:center;gap:6px">${crest(m, 'h', 'lg')}<b>${nm(m.h)}</b></div>
        <span class="num" style="font-size:clamp(40px,7vw,60px);letter-spacing:-.03em">${ls.gh}<span class="dim"> – </span>${ls.ga}</span>
        <div class="stack" style="align-items:center;gap:6px">${crest(m, 'a', 'lg')}<b>${nm(m.a)}${ls.red ? ' <span style="display:inline-block;width:10px;height:14px;border-radius:2px;background:var(--red);vertical-align:-2px"></span>' : ''}</b></div>
      </div>
      <div class="row" style="flex-wrap:nowrap;gap:12px">
        <button type="button" class="icon-btn" data-act="livePlay" aria-label="${st.live.playing ? t('pause') : t('play')}" style="width:48px;height:48px;border-radius:50%;background:var(--grad-pos);color:#03140D;border:0;box-shadow:var(--green-glow)">${st.live.playing ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>'}</button>
        <label class="sr" for="liveMin">${t('minute')}</label><input id="liveMin" class="scrub ${st.live.playing ? 'playing' : ''}" type="range" min="0" max="90" value="${min}" data-in="liveMin" style="--p:${(min / 90) * 100}%;flex:1">
      </div>
      <div class="stack" style="gap:6px"><div class="row between" style="font-size:13px"><span style="color:var(--home)">${t('momentum')} <b class="num">${mom}%</b></span><span class="mute">${mom >= 60 ? t('pressureH') : mom <= 45 ? t('pressureA') : t('balanced')}</span><span style="color:var(--away)"><b class="num">${100 - mom}%</b></span></div>
        <div style="display:flex;height:12px;gap:3px"><i class="gbar h" style="width:${mom}%;height:12px;animation:none"></i><i class="gbar a" style="width:${100 - mom}%;height:12px;animation:none"></i></div></div>
    </section>
    <div class="grid g4">
      ${[['win1', ls.H, 'var(--home)'], ['draw', ls.D, 'var(--ink-2)'], ['win2', ls.A, 'var(--away)'], ['mk_o25', ls.o25, 'var(--green)']].map(([k, p, c]) => `<div class="card" style="padding:14px;display:flex;align-items:center;gap:12px">${C.ring(p, { size: 64, stroke: 6, big: pc(p, 0), color: c, ticks: false })}<div class="stack" style="gap:0"><span class="mute" style="font-size:12px">${t(k)}</span><b class="num" data-v="${pc(p)}" style="font-size:18px">${pc(p)}%</b><span class="mute" style="font-size:12px"><span class="ml">${t('fair')}</span><span class="num">${p > 0.995 ? '—' : O(1 / p)}</span></span></div></div>`).join('')}
    </div>
    <div class="grid g2">
      <section class="card no-lift"><div class="card-h"><h2>${t('inplayProb')}</h2><div class="legend"><span><i style="--c:var(--home)"></i>${t('win1')}</span><span><i style="--c:var(--green)"></i>${t('mk_o25')}</span></div></div>
        ${C.line({ series: [{ pts: series.map((s) => s.H * 100), color: 'var(--home)', area: true, name: t('win1') }, { pts: series.map((s) => s.o25 * 100), color: 'var(--green)', name: t('mk_o25') }], h: 220, min: 0, max: 100, xl: [[0, "0'"], [steps.length - 1, min + "'"]], xn: steps.map((x) => x + "'"), markers: evMarkers, fmt: 'pct', aria: t('inplayProb') })}
      </section>
      <section class="card no-lift"><div class="card-h"><h2>${t('oddsMove')}</h2><span class="num cy" style="font-size:13px">${O(pre[0])} → ${O(pre[pre.length - 1])}</span></div>
        ${C.line({ series: [{ pts: pre, color: 'var(--cyan)', area: true, name: t('mk_h') }], h: 220, min: Math.min(...pre, fairH) * 0.98, max: Math.max(...pre, fairH) * 1.02, xl: [[0, t('open')], [6, '−24' + t('hShort')], [11, t('close')]], xn: pre.map((_, i) => '−' + Math.round(72 - i * 72 / 11) + t('hShort')), markers: [{ i: 8, label: t('lineupRel'), color: 'var(--amber)' }], hline: { v: fairH, label: t('fair') + ' ' + O(fairH), color: 'var(--green)' }, fmt: 'odds', aria: t('oddsMove') })}
      </section>
      <section class="card no-lift"><div class="card-h"><h2>${t('fcShift')}</h2><span class="mute">${t('mk_h')}</span></div>
        <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:end;height:190px;padding:0 4px;background:repeating-linear-gradient(180deg,transparent 0 37px,rgba(255,255,255,.04) 37px 38px)">
          ${fcs.map(([k, p], i) => `<div class="stack" style="gap:6px;align-items:center;height:100%;justify-content:flex-end"><b class="num" style="font-size:13px;color:${k === 'live' ? 'var(--green)' : 'var(--ink)'}">${pc(p)}%</b><i class="vbar ${k === 'live' ? 'g' : 'h'}" style="height:${(p * 130).toFixed(0)}px;animation-delay:${i * 0.08}s"></i><span class="mute" style="font-size:11px;text-align:center">${t('v_' + k)}</span></div>`).join('')}
        </div>
      </section>
      <section class="card no-lift"><div class="card-h"><h2>CLV</h2><span class="mute">${t('clvSub')}</span></div>
        <div class="row" style="gap:18px;flex-wrap:nowrap">${C.semi(Math.max(0, Math.min(1, clvP / 0.12)), { w: 180, big: (clvP >= 0 ? '+' : '−') + Math.abs(clvP * 100).toFixed(1) + '%', small: 'CLV' })}
        <div class="stack" style="gap:8px;font-size:14px"><span><span class="ml">${t('took')}</span><b class="num">${O(pick ? pick.odds : pre[0])}</b></span><span><span class="ml">${t('closed')}</span><b class="num">${O(pick ? pick.close : pre[pre.length - 1])}</b></span><span class="mute" style="font-size:13px">${t('clvWhy')}</span></div></div>
        <div class="row" style="gap:8px;margin-top:12px">${[['nextGoal', ls.nextH, 'var(--home)', ab(m.h)], ['nextGoal', ls.nextA, 'var(--away)', ab(m.a)], ['noMore', ls.none, 'var(--ink-2)', '']].map(([k, p, c, tm]) => `<span class="chip" style="height:32px"><span class="dot" style="color:${c}"></span>${t(k)} ${tm} <b class="num">${pc(p, 0)}%</b></span>`).join('')}</div>
      </section>
    </div></div>`;
  }

  /* ---------------- TRACK RECORD + BANKROLL ---------------- */
  function record() {
    const st = S(), R = D.record;
    const settled = st.paper.filter((p) => p.res !== 'p');
    let bank = 1000; const curve = [bank];
    settled.forEach((p) => { bank += p.res === 'w' ? p.st * (p.odds - 1) : -p.st; curve.push(+bank.toFixed(2)); });
    const staked = settled.reduce((a, p) => a + p.st, 0), pl = bank - 1000, yieldP = staked ? (pl / staked) * 100 : 0;
    const roiMax = Math.max(...R.roi.map((x) => Math.abs(x[1])));
    const tile = (k, v, note, c, pts) => `<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:6px"><span class="mute" style="font-size:13px">${t(k)}</span><b class="num" style="font-size:26px;color:${c}">${v}</b>${C.spark(pts, c)}<span class="dim" style="font-size:12px">${note}</span></div>`;
    const all = enriched();
    return `
    <div class="row between" style="align-items:flex-end"><div class="stack" style="gap:4px"><h1>${t('recTitle')}</h1><span class="mute">${t('recSub')}</span></div>${sample()}</div>
    <div class="grid g4">
      ${tile('predictions', '1 240', t('thisWeek').replace('{n}', 86), 'var(--ink)', [2, 3, 3, 5, 6, 7, 8, 9, 11, 12])}
      ${tile('brier', R.brier.toFixed(3), t('brierNote').replace('{m}', R.market.toFixed(3)), 'var(--cyan)', [5, 4.6, 4.8, 4.2, 4, 3.9, 3.7, 3.8, 3.5, 3.4])}
      ${tile('clvAvg', '+' + R.clv + '%', t('perSignal'), 'var(--green)', R.clvSeries)}
      ${tile('signals', R.signals, t('hits').replace('{n}', R.hits), 'var(--amber)', [1, 2, 2, 3, 3, 4, 5, 5, 6, 7])}
    </div>
    <div class="grid g2">
      <section class="card"><div class="card-h"><h2>${t('calib')}</h2><span class="mute">${t('calibSub')}</span></div><div style="max-width:460px;margin:0 auto">${C.scatterCal(R.calib)}</div></section>
      <section class="card"><div class="card-h"><h2>${t('roiLeague')}</h2><span class="mute">${t('roiSub')}</span></div>
        <div class="stack" style="gap:12px">${R.roi.map(([lg, v, n], i) => `<div style="display:grid;grid-template-columns:110px minmax(0,1fr) minmax(0,1fr) 64px;gap:8px;align-items:center;font-size:13px"><span>${lgName(lg)} <span class="dim">(${n})</span></span>
          <div style="display:flex;justify-content:flex-end">${v < 0 ? `<i class="gbar r rev" style="height:14px;width:${(-v / roiMax) * 100}%;animation-delay:${i * 0.06}s"></i>` : ''}</div>
          <div>${v >= 0 ? `<i class="gbar g" style="height:14px;width:${(v / roiMax) * 100}%;animation-delay:${i * 0.06}s"></i>` : ''}</div>
          <b class="num ${v >= 0 ? 'pos' : 'red'}" style="text-align:right">${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%</b></div>`).join('')}</div>
        <div style="margin-top:16px">${C.line({ series: [{ pts: R.clvSeries, color: 'var(--green)', area: true, name: 'CLV' }], h: 140, min: 0, max: 3.5, xl: [[0, monthAgo(19)], [10, monthAgo(9)], [19, monthAgo(0)]], xn: R.clvSeries.map((_, i) => t('week') + ' ' + (i + 1)), fmt: 'pct1', aria: 'CLV' })}<span class="mute" style="font-size:12px">${t('clvCum')}</span></div>
      </section>
    </div>

    <section class="card" aria-labelledby="bankH">
      <div class="card-h"><h2 id="bankH">${t('vbank')}</h2><span class="chip amb">${t('paperOnly')}</span></div>
      <div class="grid g2" style="align-items:start">
        <div class="stack" style="gap:12px">
          <div class="row" style="gap:24px"><div class="stack" style="gap:0"><span class="mute" style="font-size:12px">${t('balance')}</span><b class="num" style="font-size:30px">${bank.toFixed(2)}</b></div><div class="stack" style="gap:0"><span class="mute" style="font-size:12px">P/L</span><b class="num ${pl >= 0 ? 'pos' : 'red'}" style="font-size:20px">${pl >= 0 ? '+' : '−'}${Math.abs(pl).toFixed(2)}</b></div><div class="stack" style="gap:0"><span class="mute" style="font-size:12px">${t('yield')}</span><b class="num ${yieldP >= 0 ? 'pos' : 'red'}" style="font-size:20px">${yieldP >= 0 ? '+' : '−'}${Math.abs(yieldP).toFixed(1)}%</b></div></div>
          ${curve.length > 1 ? C.line({ series: [{ pts: curve, color: pl >= 0 ? 'var(--green)' : 'var(--red)', area: true, name: t('balance') }], h: 160, hline: { v: 1000, label: t('start') + ' 1000', color: 'var(--dim)' }, xn: curve.map((_, i) => i ? '#' + i : t('start')), fmt: 'units', aria: t('vbank') }) : ''}
          <form class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;align-items:end" data-form="paper">
            <label class="field" for="pMatch">${t('match')}<select id="pMatch">${all.map((m) => `<option value="${m.id}">${nm(m.h)} – ${nm(m.a)}</option>`).join('')}</select></label>
            <label class="field" for="pMk">${t('marketCol')}<select id="pMk">${MK.map((k) => `<option value="${k}">${t('mk_' + k)}</option>`).join('')}</select></label>
            <label class="field" for="pSt">${t('stake')}<input id="pSt" type="number" min="1" max="200" value="20" inputmode="decimal"></label>
            <button class="btn btn-pro" type="submit">${t('addPaper')}</button>
          </form>
        </div>
        <div class="scroll"><table class="tbl" id="paperTbl"><thead><tr><th>${t('date')}</th><th>${t('match')}</th><th>${t('marketCol')}</th><th>${t('odds')}</th><th>${t('stake')}</th><th>${t('result')}</th></tr></thead><tbody>
          ${st.paper.slice().reverse().map((p) => `<tr><td style="font-family:var(--f-num);font-size:13px">${p.d}</td><td>${en() ? p.me : p.m}</td><td style="font-family:var(--f-body)">${t('mk_' + p.mk)}</td><td>${O(p.odds)}</td><td>${p.st}</td><td><span class="chip ${p.res === 'w' ? 'pos' : p.res === 'l' ? 'red' : 'cy'}">${t('r_' + p.res)}</span></td></tr>`).join('')}
        </tbody></table></div>
      </div>
    </section>

    <section class="card" aria-labelledby="alH"><div class="card-h"><h2 id="alH">${t('alerts')}</h2><span class="mute">${t('alertsSub')}</span></div>${alertsList()}</section>
    <section class="card" aria-labelledby="wH"><div class="card-h"><h2 id="wH">${t('watchlist')}</h2><span class="mute">${t('watchSub')}</span></div>
      ${st.watch.length ? `<div class="stack">${st.watch.map((id) => byId(id)).filter(Boolean).map((m) => `<div class="row between" style="padding:10px 12px;border-radius:14px;background:var(--surf);flex-wrap:nowrap"><a href="#match-${m.id}" style="color:var(--ink);text-decoration:none;font-weight:600">${nm(m.h)} – ${nm(m.a)} <span class="mute num" style="font-weight:400;font-size:13px">${m.t}</span></a><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="mute" style="font-size:12px">${t('notifyLineup')}</span><button type="button" class="switch" data-act="notify" data-arg="${m.id}" aria-pressed="${st.notify.includes(m.id)}" aria-label="${t('notifyLineup')}"></button>${star(m.id)}</div></div>`).join('')}</div>` : `<p class="mute" style="margin:0">${t('watchEmpty')}</p>`}
    </section>`;
  }

  /* ---------------- PRICING ---------------- */
  function pricing() {
    const st = S();
    const free = ['f_home', 'f_basic', 'f_picks', 'f_quick', 'f_bank'];
    const pro = ['p_all', 'p_analyst', 'p_1v1', 'p_sim', 'p_live', 'p_clv', 'p_chat', 'p_alerts'];
    const li = (k, on) => `<li class="row" style="flex-wrap:nowrap;gap:10px;font-size:15px"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${on ? 'var(--green)' : 'var(--ink2)'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t(k)}</li>`;
    return `
    <div class="stack" style="gap:6px;align-items:center;text-align:center;padding:10px 0"><h1>${t('priceTitle')}</h1><span class="mute" style="max-width:56ch">${t('priceSub')}</span></div>
    <div class="grid g2" style="max-width:920px;width:100%;margin:0 auto">
      <section class="card" style="display:flex;flex-direction:column;gap:16px"><h2>${t('free')}</h2><div><b class="num" style="font-size:40px">€0</b></div><ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">${free.map((k) => li(k, false)).join('')}</ul><button type="button" class="btn" data-act="proOff" ${st.pro ? '' : 'disabled'}>${st.pro ? t('switchFree') : t('current')}</button></section>
      <section class="card hot glass" style="display:flex;flex-direction:column;gap:16px"><div class="row between"><h2>Pro</h2><span class="chip pos">${t('popular')}</span></div><div class="row" style="align-items:baseline;gap:6px"><b class="num" style="font-size:40px">€14</b><span class="mute">${t('perMonth')}</span></div><ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">${pro.map((k) => li(k, true)).join('')}</ul><button type="button" class="btn btn-pro" data-act="pro">${st.pro ? t('proActive') : t('tryPro')}</button><span class="dim" style="font-size:12px">${t('priceNote')}</span></section>
    </div>`;
  }


  /* ---------------- MULTI-COMPARE (2–3 matches side by side) ---------------- */
  function multi() {
    const ids = S().cmpSet, ms = ids.map(byId).filter(Boolean);
    if (!ms.length) return `<div class="empty">${t('cmpEmpty')}</div>`;
    const best = (vals, hi = true) => { const v = hi ? Math.max(...vals) : Math.min(...vals); return vals.map((x) => x === v && vals.length > 1); };
    const rows = [
      ['mk_h', ms.map((m) => m.r.H), 'pct'], ['draw', ms.map((m) => m.r.D), 'pct'], ['mk_a', ms.map((m) => m.r.A), 'pct'],
      ['xgTotal', ms.map((m) => m.lh + m.la), 'num'], ['mk_o25', ms.map((m) => m.r.o25), 'pct'], ['mk_btts', ms.map((m) => m.r.btts), 'pct'],
      ['confidence', ms.map((m) => Math.min(m.r.conf, 95)), 'int'], ['volatility', ms.map((m) => m.vol), 'int', false], ['bestEv', ms.map((m) => m.best.e), 'ev']
    ];
    const fmt = (v, f) => (f === 'pct' ? pc(v) + '%' : f === 'num' ? v.toFixed(2) : f === 'ev' ? evTxt(v) : String(v));
    const cols = `repeat(${ms.length},minmax(0,1fr))`;
    return `<div class="multi" style="--cols:${cols}">
      <div class="mgrid head"><span></span>${ms.map((m) => `<div class="mcol">
        <div class="row between" style="flex-wrap:nowrap"><span class="mute" style="font-size:12px">${lgName(m.lg)} · <span class="num">${m.t}</span></span><button type="button" class="ibtn" style="width:30px;height:30px" data-act="cmpToggle" data-arg="${m.id}" aria-label="${t('cmpRemove')}">${ico(IC.x, 14)}</button></div>
        <div class="duel sm"><div class="side">${crest(m, 'h', 'md')}<b>${nm(m.h)}</b></div><div class="mid"><span class="dim" style="font-size:12px">vs</span></div><div class="side away">${crest(m, 'a', 'md')}<b>${nm(m.a)}</b></div></div>
        ${tri(m.r)}
        ${C.spark(Charts.hist(m.odds[0], m.drift, 11, 16), 'var(--home)', { h: 40, fair: 1 / m.r.H, xn: xnames(16), name: '1 · ' + nm(m.h) })}
      </div>`).join('')}</div>
      ${rows.map(([k, vals, f, hi = true]) => { const b = best(vals, hi); return `<div class="mgrid"><span class="mlab">${t(k)}</span>${vals.map((v, i) => `<span class="mval ${b[i] ? 'win' : ''}"><b class="num">${fmt(v, f)}</b>${f === 'pct' ? `<i class="meter"><i style="width:${(v * 100).toFixed(1)}%;background:${b[i] ? 'var(--grad-pos)' : 'rgba(255,255,255,.25)'}"></i></i>` : ''}</span>`).join('')}</div>`; }).join('')}
      <div class="mgrid"><span class="mlab">${t('colBest')}</span>${ms.map((m) => `<span class="mval"><span class="row" style="gap:6px;flex-wrap:nowrap">${kindTag(m.best.k)}<b style="font-size:13px">${t('mk_' + m.best.k)}</b></span><span class="mute num" style="font-size:12px">${O(m.best.o)} · ${t('fair')} ${O(1 / m.best.p)}</span></span>`).join('')}</div>
      <div class="mgrid"><span></span>${ms.map((m) => `<span class="row" style="gap:6px"><a class="btn btn-sm" style="flex:1" href="#match-${m.id}" data-act="drawerClose">${t('analysis')}</a><a class="btn btn-sm" href="#compare-${m.id}" data-act="drawerClose">1v1</a></span>`).join('')}</div>
      ${ms.length < 3 ? `<p class="mute" style="margin:6px 0 0;font-size:13px">${t('cmpHint')}</p>` : ''}
    </div>`;
  }

  /* ---------------- ALERTS (threshold) ---------------- */
  function alertForm(mid, mk) {
    const m = byId(mid) || byId('ars-che'), x = m.mk.find((y) => y.k === mk) || m.best, th = S().alertDraft ?? 5;
    return `<form class="stack" style="gap:16px" data-form="alert" data-arg="${m.id}">
      <div class="duel sm"><div class="side">${crest(m, 'h', 'md')}<b>${nm(m.h)}</b></div><div class="mid"><span class="num mute" style="font-size:12px">${m.t}</span></div><div class="side away">${crest(m, 'a', 'md')}<b>${nm(m.a)}</b></div></div>
      <label class="field" for="alMk">${t('marketCol')}<select id="alMk">${m.mk.map((y) => `<option value="${y.k}" ${y.k === x.k ? 'selected' : ''}>${t('mk_' + y.k)} · ${O(y.o)} · EV ${evTxt(y.e)}</option>`).join('')}</select></label>
      <label class="field" for="alTh"><span class="row between"><span>${t('alertWhen')}</span><b class="num" style="color:var(--green);font-size:15px">+${th}%</b></span>
        <input id="alTh" type="range" min="1" max="15" step="1" value="${th}" data-in="alTh" style="--p:${((th - 1) / 14) * 100}%"></label>
      <p class="mute" style="margin:0;font-size:13px">${t('alertNow').replace('{e}', evTxt(x.e))}</p>
      <div class="row" style="gap:8px"><button class="btn btn-pro" type="submit" style="flex:1">${ico(IC.bell, 15)}${t('alertSave')}</button><button type="button" class="btn" data-act="drawerClose">${t('cancel')}</button></div>
      <p class="dim" style="margin:0;font-size:12px">${t('alertNote')}</p>
    </form>`;
  }
  function alertsList() {
    const al = S().alerts;
    if (!al.length) return `<div class="empty" style="padding:24px 8px">${t('alertsEmpty')}</div>`;
    return `<div class="stack" style="gap:8px">${al.slice().reverse().map((a) => { const m = byId(a.mid); if (!m) return ''; const x = m.mk.find((y) => y.k === a.mk), now = x ? x.e * 100 : 0;
      return `<div class="alrow ${a.fired ? 'fired' : ''}"><div class="stack" style="gap:2px;min-width:0"><b style="font-size:13.5px">${nm(m.h)} – ${nm(m.a)}</b><span class="mute" style="font-size:12px">${t('mk_' + a.mk)} · EV ≥ +${a.th}% · ${t('nowWord')} <span class="num">${evTxt(now / 100)}</span></span>
        <span class="meter" style="margin-top:4px"><i style="width:${Math.max(2, Math.min(100, (now / a.th) * 100)).toFixed(0)}%;background:${a.fired ? 'var(--grad-pos)' : 'linear-gradient(90deg,rgba(255,181,71,.35),var(--amber))'}"></i></span></div>
        <span class="chip ${a.fired ? 'pos' : 'amb'}">${a.fired ? t('alFired') : t('alWaiting')}</span>
        <div class="row" style="gap:4px;flex-wrap:nowrap">${a.fired ? '' : `<button type="button" class="ibtn" style="width:32px;height:32px" data-act="alertSim" data-arg="${a.id}" data-tip="${t('alSim')}" aria-label="${t('alSim')}">${ico('M13 2L4 14h7l-1 8 9-12h-7z', 14)}</button>`}<button type="button" class="ibtn" style="width:32px;height:32px" data-act="alertDel" data-arg="${a.id}" aria-label="${t('delete')}">${ico(IC.x, 14)}</button></div></div>`; }).join('')}</div>`;
  }

  /* ---------------- SKELETONS (while the API answers) ---------------- */
  const sk = (w, h, r = 10, extra = '') => `<i class="sk" style="width:${w};height:${h}px;border-radius:${r}px;${extra}"></i>`;
  function skeleton(route) {
    const head = `<div class="stack" style="gap:8px">${sk('180px', 12)}${sk('280px', 30)}</div>`;
    if (route === 'home' || !route) return `<div class="skel" aria-busy="true" aria-label="${t('loading')}">${head}
      <div class="glass card no-lift hero" style="animation:none">${`<div class="stack" style="gap:16px">${sk('140px', 12)}<div class="row between">${sk('64px', 64, 18)}${sk('120px', 40)}${sk('64px', 64, 18)}</div>${sk('100%', 76, 14)}${sk('100%', 52, 14)}</div>`}<div class="stack" style="gap:12px">${sk('60%', 12)}${sk('100%', 170, 14)}${sk('100%', 44, 12)}</div></div>
      <div class="kpis">${Array.from({ length: 4 }, () => `<div class="kpi">${sk('60%', 10)}${sk('40%', 20, 6, 'margin-top:6px')}</div>`).join('')}</div>
      <div class="car">${Array.from({ length: 3 }, () => `<div class="glass card no-lift" style="animation:none;padding:16px;display:flex;flex-direction:column;gap:12px">${sk('40%', 12)}<div class="row between">${sk('42px', 42, 13)}${sk('42px', 42, 13)}</div>${sk('100%', 110, 14)}${sk('100%', 52, 10)}</div>`).join('')}</div>
      <div class="glass" style="padding:14px">${Array.from({ length: 6 }, () => `<div class="row" style="gap:14px;padding:14px 6px;flex-wrap:nowrap">${sk('52px', 26)}${sk('28%', 34)}${sk('20%', 18)}${sk('18%', 30)}${sk('12%', 26)}${sk('70px', 26, 8)}</div>`).join('')}</div></div>`;
    return `<div class="skel" aria-busy="true" aria-label="${t('loading')}">${head}<div class="glass card no-lift" style="animation:none;display:flex;flex-direction:column;gap:16px"><div class="row between">${sk('64px', 64, 18)}${sk('160px', 44)}${sk('64px', 64, 18)}</div>${sk('100%', 12, 6)}</div>
      <div class="grid g2">${Array.from({ length: 4 }, () => `<div class="glass card no-lift" style="animation:none;display:flex;flex-direction:column;gap:12px">${sk('40%', 14)}${sk('100%', 160, 14)}</div>`).join('')}</div></div>`;
  }
  function loadError() {
    return `<div class="glass card no-lift empty" role="alert" style="display:flex;flex-direction:column;align-items:center;gap:12px"><b style="font-family:var(--f-display);font-size:18px;color:var(--ink)">${t('loadErr')}</b><span>${t('loadErrSub')}</span><button type="button" class="btn btn-pro" data-act="reload">${t('retry')}</button></div>`;
  }

  return { multi, alertForm, alertsList, skeleton, loadError, updatedTxt, home, match, compare, live, record, pricing, chatAnswer, byId, liveState };
})();
