{
  const $ = (s) => document.querySelector(s);
  const KEY = 'xpect-proto-v1';
  const DEF = { lang: 'bg', odds: 'dec', pro: false, contrast: false, mode: 'quick', lg: 'all', sort: 'time', qf: 'all', cmpTab: 'tactics', cmpSet: [], alerts: [], unread: 0, watch: ['ars-che'], notify: [], chat: {},
    sim: { ha: 100, aa: 100, pl: { st: 100, cb: 0, pm: 100 } }, live: { min: 64, playing: false }, paper: DATA.paper.map((p) => ({ ...p })) };
  // structuredClone fallback for older mobile browsers
  const clone = (o) => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { saved = {}; }
  const hot = window.claude?.hot?.data || {};
  window.S = { ...clone(DEF), ...saved, ...hot, live: { ...DEF.live, ...(saved.live || {}), playing: false } };
  const S = window.S;
  delete S.scr; // screener state from v1 is no longer used
  if (S.chatV !== 2) { S.chat = {}; S.chatV = 2; } // older versions stored chat as HTML

  const persist = () => {
    const chat = Object.fromEntries(Object.entries(S.chat || {}).map(([k, v]) => [k, v.filter((c) => !c.typing).slice(-30)]));
    const keep = { cmpSet: S.cmpSet, alerts: S.alerts, unread: S.unread, chat, chatV: S.chatV, lastMatch: S.lastMatch, lang: S.lang, odds: S.odds, pro: S.pro, contrast: S.contrast, mode: S.mode, watch: S.watch, notify: S.notify, paper: S.paper, sim: S.sim, lg: S.lg, sort: S.sort, qf: S.qf, cmpTab: S.cmpTab };
    try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) { /* storage unavailable */ }
  };
  window.claude?.hot?.snapshot?.(() => ({ ...S, live: { ...S.live, playing: false } }));

  const ROUTES = [
    ['home', 'navHome', 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z'],
    ['match-ars-che', 'navMatch', 'M3 17l5-5 4 3 8-8M15 7h5v5'],
    ['compare', 'navCompare', 'M7 4v16M17 4v16M3 8h8M13 16h8'],
    ['live', 'navLive', 'M12 12m-2 0a2 2 0 104 0 2 2 0 10-4 0M6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4'],
    ['record', 'navRecord', 'M4 20V10M10 20V4M16 20v-7M22 20H2'],
    ['pricing', 'navPricing', 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z']
  ];
  const PRO = ['compare', 'live'];
  // mobile dock: 5 tabs; track record stays reachable from the home "Details" card and the rail
  const TAB = ['home', 'match-ars-che', 'compare', 'live', 'pricing'];
  const tabHref = (id) => (id === 'match-ars-che' ? 'match-' + (S.lastMatch || 'ars-che') : id);
  const icon = (d) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const route = () => (location.hash.slice(1) || 'home');
  const matchIdFromRoute = () => { const r = route(); return r.startsWith('match-') ? (r.slice('match-'.length) || 'ars-che') : 'ars-che'; };

  // data health: sample / fresh / stale (>15 min) / offline — ready for the live adapter
  function dataBadge() {
    const age = (Date.now() - new Date(DATA.snapshot.updatedAt).getTime()) / 60000;
    const st = !navigator.onLine ? 'offline' : DATA.snapshot.source === 'sample' ? 'sample' : age > 15 ? 'stale' : 'fresh';
    return `<span class="status dh ${st}" role="status"><i></i>${t('ds_' + st)}</span>`;
  }
  const matchTitle = () => { const m = Views.byId(S.lastMatch || 'ars-che'); return m ? t('navMatch') + ': ' + m.h[S.lang === 'en' ? 1 : 0] + ' – ' + m.a[S.lang === 'en' ? 1 : 0] : t('navMatch'); };
  addEventListener('online', () => chrome()); addEventListener('offline', () => chrome());
  /* ---------- drawer (multi-compare, alert form, alerts list) ---------- */
  let drawer = null, lastFocus = null;
  function openDrawer(d) { lastFocus = drawer ? lastFocus : document.activeElement; drawer = d; paintDrawer(); $('#drawer').hidden = false; requestAnimationFrame(() => $('#drawer').classList.add('on')); setTimeout(() => ($('#drawer .panel input,#drawer .panel select,#drawer .panel button:not([data-act=drawerClose])') || $('#drawer .panel')).focus(), 60); }
  function closeDrawer() { if (!drawer) return; drawer = null; $('#drawer').classList.remove('on'); setTimeout(() => { if (!drawer) $('#drawer').hidden = true; }, 260); lastFocus?.focus?.(); lastFocus = null; }
  function paintDrawer() {
    if (!drawer) return;
    const title = { multi: t('cmpTitleN').replace('{n}', S.cmpSet.length), alert: t('alertNewT'), alerts: t('alerts') }[drawer.type];
    $('#drawerH').textContent = title;
    $('#drawer .panel').classList.toggle('wide', drawer.type === 'multi');
    const html = drawer.type === 'multi' ? Views.multi() : drawer.type === 'alert' ? Views.alertForm(drawer.mid, drawer.mk) : Views.alertsList() + `<p class="dim" style="font-size:12px;margin:12px 0 0">${t('alertNote')}</p>`;
    const body = $('#drawerBody'), tmp = document.createElement('div'); tmp.innerHTML = html;
    if (body.firstChild && drawer.keep) kids(body, tmp); else body.innerHTML = html;
    drawer.keep = true;
  }
  function tray() {
    const n = S.cmpSet.length, el = $('#tray');
    el.hidden = !n || !!drawer;
    if (!n) return;
    el.innerHTML = `<span class="row" style="gap:6px;flex-wrap:nowrap">${S.cmpSet.map((id) => { const m = Views.byId(id); return m ? `<span class="chip">${m.h[S.lang === 'en' ? 3 : 2]}–${m.a[S.lang === 'en' ? 3 : 2]}</span>` : ''; }).join('')}</span>
      <span class="mute" style="font-size:12px;white-space:nowrap">${n}/3</span>
      <button type="button" class="btn btn-pro btn-sm" data-act="cmpOpen" ${n < 2 ? 'disabled' : ''}>${n < 2 ? t('cmpNeed2') : t('cmpGo')}</button>
      <button type="button" class="ibtn" style="width:32px;height:32px" data-act="cmpClear" aria-label="${t('cmpClear')}"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  }

  /* ---------- threshold alerts: in-app now, push in phase 3 ---------- */
  function notify(msg) {
    toast(msg);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('xPect', { body: msg, icon: 'icon-192.png' }); } catch (e) { /* not allowed in this frame */ }
  }
  function checkAlerts() {
    let hit = 0;
    S.alerts.forEach((a) => {
      if (a.fired) return;
      const m = Views.byId(a.mid), x = m?.mk.find((y) => y.k === a.mk);
      if (x && x.e * 100 >= a.th) { a.fired = true; a.firedAt = new Date().toISOString(); hit++; notify(t('alertHit').replace('{m}', m.h[S.lang === 'en' ? 1 : 0] + ' – ' + m.a[S.lang === 'en' ? 1 : 0]).replace('{k}', t('mk_' + a.mk)).replace('{e}', '+' + (x.e * 100).toFixed(1) + '%')); }
    });
    if (hit) { S.unread += hit; persist(); }
    return hit;
  }

  function chrome() {
    const r = route(), cur = (id) => (r === id || r.split('-')[0] === id.split('-')[0] ? 'page' : 'false');
    $('#nav').innerHTML = `<span class="nav-h">${t('navSection')}</span>` + ROUTES.map(([id, k, d]) => `<a href="#${id}" aria-current="${cur(id)}" title="${t(k)}">${icon(d)}<span>${t(k)}</span>${PRO.includes(id) && !S.pro ? '<span class="lock">PRO</span>' : ''}</a>`).join('');
    $('#tabbar').innerHTML = ROUTES.filter(([id]) => TAB.includes(id)).map(([id, k, d]) => `<a href="#${tabHref(id)}" aria-current="${cur(id)}" title="${id.startsWith('match') ? matchTitle() : t(k)}">${icon(d)}<span>${t(k + 'S')}</span></a>`).join('');
    const ball = 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7l4 3-1.5 5h-5L8 10z';
    $('#sports').innerHTML = DATA.sports.map((sp) => `<button type="button" class="tab" role="tab" aria-selected="${sp.id === 'football'}" ${sp.on ? '' : 'disabled'}>${sp.on ? icon(ball) : ''}${sp[S.lang === 'en' ? 'en' : 'bg']}${sp.on ? '' : `<span class="soon">${t('soon')}</span>`}</button>`).join('');
    const sub = $('#subbar');
    if (r === 'home') {
      const cnt = (id) => DATA.matches.filter((m) => id === 'all' || m.lg === id).length;
            sub.innerHTML = `<div class="lgbar" role="group" aria-label="${t('league')}">${['all', ...Object.keys(DATA.leagues)].map((id) => `<button type="button" class="lg" data-act="lg" data-arg="${id}" aria-pressed="${S.lg === id}" style="--c:${DATA.lgColor[id] || 'var(--ink-2)'}"><i></i>${id === 'all' ? t('all') : DATA.leagues[id][S.lang === 'en' ? 'en' : 'bg']}<span class="n">${cnt(id)}</span></button>`).join('')}</div>
        ${dataBadge()}`;
    } else { sub.innerHTML = `<span style="margin-left:auto"></span>${dataBadge()}`; }
    const b = $('#alertsBadge'); b.hidden = !S.unread; b.textContent = S.unread;
    $('#alertsBtn').setAttribute('aria-label', t('alerts') + (S.unread ? ` (${S.unread})` : '')); $('#alertsBtn').dataset.tip = t('alerts');
    tray(); paintDrawer();
    document.documentElement.lang = S.lang;
    document.documentElement.dataset.contrast = S.contrast ? 'high' : 'normal';
    $('#langBg').setAttribute('aria-pressed', S.lang === 'bg'); $('#langEn').setAttribute('aria-pressed', S.lang === 'en');
    $('#contrastBtn').setAttribute('aria-pressed', S.contrast); $('#proBtn').setAttribute('aria-pressed', S.pro);
    $('#contrastBtn').setAttribute('aria-label', t('contrast')); $('#contrastBtn').dataset.tip = t('contrast'); $('#proBtn').setAttribute('aria-label', t('proPreview'));
    document.querySelectorAll('#oddsSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.odds === S.odds));
    $('#q').placeholder = t('searchPh');
    document.querySelectorAll('[data-i]').forEach((el) => { el.textContent = t(el.dataset.i); });
  }

  // search: teams, leagues, matches
  function searchPop() {
    const q = $('#q').value.trim().toLowerCase(), pop = $('#qpop');
    const ms = Views.byId ? DATA.matches : [];
    const L = S.lang === 'en' ? 1 : 0;
    const hits = q ? ms.filter((m) => [m.h[0], m.h[1], m.a[0], m.a[1], DATA.leagues[m.lg].bg, DATA.leagues[m.lg].en].some((x) => x.toLowerCase().includes(q))) : ms.slice(0, 4);
    const lgs = q ? Object.entries(DATA.leagues).filter(([, v]) => (v.bg + ' ' + v.en).toLowerCase().includes(q)) : [];
    pop.innerHTML = (!q ? `<div class="pop-h">${t('sQuick')}</div><div class="chips">${['Арсенал', 'Ла Лига', 'Байерн', 'Интер'].map((x) => `<button type="button" class="chip" data-act="qfill" data-arg="${x}" style="cursor:pointer">${x}</button>`).join('')}</div>` : '')
      + (hits.length ? `<div class="pop-h">${t('sMatches')}</div>` + hits.map((m) => `<a href="#match-${m.id}" role="option"><span class="num mute" style="width:42px">${m.t}</span><b style="font-weight:600">${m.h[L]} – ${m.a[L]}</b><span class="mute" style="margin-left:auto;font-size:12px">${DATA.leagues[m.lg][L ? 'en' : 'bg']}</span></a>`).join('') : '')
      + lgs.map(([id, v]) => `<a href="#home" data-act="lg" data-arg="${id}"><span class="dot" style="color:${DATA.lgColor[id]}"></span>${v[L ? 'en' : 'bg']}</a>`).join('')
      + (q && !hits.length && !lgs.length ? `<div class="pop-h">${t('sNone')}</div>` : '');
  }
  $('#q').addEventListener('focus', () => { searchPop(); $('#search').classList.add('open'); });
  $('#q').addEventListener('input', searchPop);
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#q').blur(); } if (e.key === 'Enter') { const a = $('#qpop a'); if (a) { location.hash = a.getAttribute('href'); $('#q').blur(); } } });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#search')) $('#search').classList.remove('open'); });
  $('#q').addEventListener('blur', () => setTimeout(() => { if (!document.activeElement?.closest?.('#search')) $('#search').classList.remove('open'); }, 150));
  addEventListener('keydown', (e) => { if (document.activeElement?.id === 'car' && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); ACT.car(e.key === 'ArrowLeft' ? -1 : 1); } if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } });
  document.querySelectorAll('#oddsSeg button').forEach((b) => b.addEventListener('click', () => { S.odds = b.dataset.odds; rerender(); }));

  function build() {
    const r = route();
    const [view, ...rest] = r.split('-'), id = rest.join('-') || undefined;
    if (view === 'match') return Views.match(id || 'ars-che');
    if (view === 'compare' || view === 'live') return Views[view](id || 'ars-che');
    return (Views[r] || Views.home)();
  }
  // full render: replays entrance animations (navigation, language, Pro switch)
  function render() {
    $('#view').innerHTML = build();
    after();
  }
  // in-place update: morphs the DOM so sliders keep dragging and bars animate to new widths
  function rerender() {
    const tmp = document.createElement('div');
    tmp.innerHTML = build();
    kids($('#view'), tmp);
    after();
  }
  function after() {
    chrome();
    const log = $('#chatLog'); if (log) log.scrollTop = log.scrollHeight;
    persist();
  }
  function kids(a, b) {
    const x = [...a.childNodes], y = [...b.childNodes];
    y.forEach((n, i) => {
      const o = x[i];
      if (!o) a.appendChild(n);
      else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && (o.dataset.key || n.dataset.key) && o.dataset.key !== n.dataset.key)) a.replaceChild(n, o);
      else if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; }
      else if (o.nodeType === 1) morph(o, n);
    });
    for (let i = y.length; i < x.length; i++) x[i].remove();
  }
  function morph(o, n) {
    const ov = o.dataset?.v, nv = n.dataset?.v;
    if (ov != null && nv != null && ov !== nv && !document.documentElement.matches('[data-contrast=high]')) {
      const up = +nv > +ov; o.classList.remove('fl-up', 'fl-dn'); void o.offsetWidth; o.classList.add(up ? 'fl-up' : 'fl-dn');
      setTimeout(() => o.classList.remove('fl-up', 'fl-dn'), 650);
      n.classList.add(up ? 'fl-up' : 'fl-dn');
    }
    for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
    for (const at of n.attributes) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
    if ((o.nodeName === 'INPUT' || o.nodeName === 'SELECT') && o !== document.activeElement && o.value !== n.value) o.value = n.value;
    if (o.nodeName === 'INPUT' && o.type === 'range' && o.value !== n.getAttribute('value') && o !== document.activeElement) o.value = n.getAttribute('value');
    kids(o, n);
  }

  let toastT;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

  // live replay
  let timer = null;
  function setPlaying(on) {
    S.live.playing = on; clearInterval(timer); document.getElementById('liveMin')?.classList.toggle('playing', on);
    if (on) timer = setInterval(() => { if (S.live.min >= 90) { setPlaying(false); rerender(); return; } S.live.min += 1; rerender(); }, 450);
  }

  const ACT = {
    watch: (id) => { const i = S.watch.indexOf(id); i >= 0 ? S.watch.splice(i, 1) : S.watch.push(id); toast(t(i >= 0 ? 'unwatched' : 'watched')); rerender(); },
    notify: (id) => { const i = S.notify.indexOf(id); i >= 0 ? S.notify.splice(i, 1) : (S.notify.push(id), toast(t('notifyOn'))); rerender(); },
    lg: (id) => { S.lg = id; $('#search').classList.remove('open'); if (route() !== 'home') location.hash = 'home'; else rerender(); },
    sort: (k) => { S.sort = k; rerender(); },
    qf: (k) => { S.qf = k; rerender(); },
    cmpToggle: (id) => { const i = S.cmpSet.indexOf(id); if (i >= 0) S.cmpSet.splice(i, 1); else if (S.cmpSet.length >= 3) { toast(t('cmpMax')); return; } else S.cmpSet.push(id); if (drawer?.type === 'multi' && S.cmpSet.length < 1) closeDrawer(); rerender(); },
    cmpOpen: () => openDrawer({ type: 'multi' }),
    cmpClear: () => { S.cmpSet = []; closeDrawer(); rerender(); },
    drawerClose: () => closeDrawer(),
    alertNew: (arg) => { const [mid, mk] = arg.split('|'); S.alertDraft = 5; openDrawer({ type: 'alert', mid, mk }); },
    alertsOpen: () => { S.unread = 0; openDrawer({ type: 'alerts' }); persist(); chrome(); },
    alertDel: (id) => { S.alerts = S.alerts.filter((a) => a.id !== id); rerender(); },
    alertSim: (id) => { const a = S.alerts.find((x) => x.id === id); if (!a) return; const idx = ['h', 'd', 'a', 'o25', 'u25', 'btts', 'nobtts'].indexOf(a.mk); for (let i = 0; i < 12 && !a.fired; i++) { DATA.bump(a.mid, idx, 1.025); checkAlerts(); } if (!a.fired) toast(t('alSimDone')); rerender(); },
    reload: () => boot(),
    cmpTab: (k) => { S.cmpTab = k; rerender(); },
    car: (d) => { const c = $('#car'); if (!c?.firstElementChild) return; c.scrollBy({ left: +d * (c.firstElementChild.offsetWidth + 14), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
    qfill: (x) => { $('#q').value = x; searchPop(); $('#q').focus(); },
    mode: (m) => { if (m === 'pro' && !S.pro) toast(t('proHint')); S.mode = m; render(); },
    pro: () => { S.pro = true; toast(t('proOn')); render(); },
    proOff: () => { S.pro = false; render(); },
    simReset: () => { S.sim = clone(DEF.sim); rerender(); },
    plToggle: (id) => { S.sim.pl[id] = S.sim.pl[id] > 0 ? 0 : 100; rerender(); },
    aiRerun: () => toast(t('aiRerunToast')),
    livePlay: () => { if (S.live.min >= 90) S.live.min = 0; setPlaying(!S.live.playing); rerender(); },
    ask: (q) => chat(matchIdFromRoute(), t(q))
  };
  function chat(id, text) {
    const m = Views.byId(id); if (!m || !text.trim()) return;
    const log = S.chat[id] || (S.chat[id] = [{ who: 'ai', txt: t('chatHello') }]);
    log.push({ who: 'me', txt: text.slice(0, 300) }); // plain text; escaped when rendered
    log.push({ who: 'ai', typing: true, txt: '' });
    rerender();
    setTimeout(() => { log[log.length - 1] = { who: 'ai', txt: Views.chatAnswer(m, text) }; rerender(); }, 700);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const f = ACT[b.dataset.act]; if (f) { if (b.tagName !== 'A') e.preventDefault(); f(b.dataset.arg); }
  });
  document.addEventListener('change', (e) => {
    const nav = e.target.dataset?.nav; if (!nav) return;
    if (nav === 'compare') S.sim = clone(DEF.sim);
    if (nav === 'live') { setPlaying(false); S.live.min = 64; }
    location.hash = nav + '-' + e.target.value;
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset?.in; if (!k) return;
    const v = +e.target.value;
    if (k === 'alTh') { S.alertDraft = v; paintDrawer(); return; }
    if (k === 'sim_ha') S.sim.ha = v; else if (k === 'sim_aa') S.sim.aa = v;
    else if (k.startsWith('fit_')) S.sim.pl[k.slice(4)] = v;
    else if (k === 'liveMin') { S.live.min = v; setPlaying(false); }
    rerender();
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
    if (f.dataset.form === 'alert') {
      const mk = $('#alMk').value, th = +$('#alTh').value || 5, mid = f.dataset.arg;
      S.alerts.push({ id: 'a' + Date.now().toString(36), mid, mk, th, created: new Date().toISOString(), fired: false });
      try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch (err) { /* frame may block */ }
      closeDrawer();
      if (!checkAlerts()) toast(t('alertSaved').replace('{e}', '+' + th + '%'));
      rerender(); return;
    }
    if (f.dataset.form === 'chat') { const inp = $('#chatIn'); const v = inp.value; inp.value = ''; chat(f.dataset.arg, v); }
    if (f.dataset.form === 'paper') {
      const m = Views.byId($('#pMatch').value), mk = $('#pMk').value, stv = Math.max(1, Math.min(200, +$('#pSt').value || 0));
      if (!m || !['h', 'd', 'a', 'o25', 'u25', 'btts', 'nobtts'].includes(mk)) { toast(t('paperBad')); return; }
      const idx = ['h', 'd', 'a', 'o25', 'u25', 'btts', 'nobtts'].indexOf(mk);
      const now = new Date(), d = String(now.getDate()).padStart(2, '0') + '.' + String(now.getMonth() + 1).padStart(2, '0');
      S.paper.push({ d, m: m.h[0] + ' – ' + m.a[0], me: m.h[1] + ' – ' + m.a[1], mk, odds: m.odds[idx], st: stv, res: 'p' });
      toast(t('paperAdded')); render();
    }
  });
  $('#alertsBtn').addEventListener('click', () => ACT.alertsOpen());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer) closeDrawer(); if (e.key === 'Tab' && drawer) { const f = [...document.querySelectorAll('#drawer .panel button,#drawer .panel a,#drawer .panel input,#drawer .panel select')].filter((x) => !x.disabled); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } });
  $('#langBg').addEventListener('click', () => { S.lang = 'bg'; render(); });
  $('#langEn').addEventListener('click', () => { S.lang = 'en'; render(); });
  $('#contrastBtn').addEventListener('click', () => { S.contrast = !S.contrast; render(); });
  $('#proBtn').addEventListener('click', () => { S.pro = !S.pro; toast(t(S.pro ? 'proOn' : 'proOffT')); render(); });
  addEventListener('hashchange', () => { setPlaying(false); closeDrawer(); if (!ready) return; render(); $('#view').focus({ preventScroll: true }); scrollTo(0, 0); });

  // keep the "updated" line honest without re-rendering the page
  setInterval(() => { const u = $('#upd'); if (u) u.textContent = Views.updatedTxt(); }, 30000);
  // remember the last analysed match for the mobile "Analysis" tab
  addEventListener('hashchange', () => { const r = route(); if (r.startsWith('match-')) S.lastMatch = r.slice('match-'.length); });
  { const r = route(); if (r.startsWith('match-')) S.lastMatch = r.slice('match-'.length); }

  // desktop-only light: cursor spotlight on glass + gentle 3D tilt on the hero
  const fine = matchMedia('(hover: hover) and (pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  addEventListener('pointermove', (e) => {
    if (!fine.matches || S.contrast) return;
    const g = e.target.closest?.('.glass,.card'); if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    const h = e.target.closest?.('.hero');
    document.querySelectorAll('.hero.tilt').forEach((x) => { if (x !== h) { x.classList.remove('tilt'); x.style.transform = ''; } });
    if (h && !calm.matches) { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; h.classList.add('tilt'); h.style.transform = `perspective(900px) rotateX(${(-y * 2.5).toFixed(2)}deg) rotateY(${(x * 2.5).toFixed(2)}deg)`; }
  }, { passive: true });

  // boot: skeleton while the (mock) API answers, then the real screen; error state with retry
  let ready = false;
  function boot() {
    ready = false;
    const r = route();
    $('#view').innerHTML = Views.skeleton(r.split('-')[0]);
    chrome();
    DATA.load().then(() => { ready = true; render(); checkAlerts(); chrome(); }).catch(() => { $('#view').innerHTML = Views.loadError(); });
  }
  const start = () => boot();
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
}
