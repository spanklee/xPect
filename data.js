/* Mock data — shape mirrors future API contracts (Match, TeamMetrics, OddsPoint, PredictionSnapshot).
   Replace with adapters/live.ts in Phase 2. All values are sample data. */
window.DATA = (() => {
  const sports = [
    { id: 'football', bg: 'Футбол', en: 'Football', on: true },
    { id: 'nba', bg: 'НБА', en: 'NBA', on: false },
    { id: 'nfl', bg: 'НФЛ', en: 'NFL', on: false },
    { id: 'tennis', bg: 'Тенис', en: 'Tennis', on: false }
  ];
  const leagues = {
    epl: { bg: 'Висша лига', en: 'Premier League', s: 'АНГ', se: 'ENG' },
    laliga: { bg: 'Ла Лига', en: 'La Liga', s: 'ИСП', se: 'ESP' },
    seriea: { bg: 'Серия А', en: 'Serie A', s: 'ИТА', se: 'ITA' },
    bundes: { bg: 'Бундеслига', en: 'Bundesliga', s: 'ГЕР', se: 'GER' },
    ligue1: { bg: 'Лига 1', en: 'Ligue 1', s: 'ФРА', se: 'FRA' },
    ucl: { bg: 'Шампионска лига', en: 'Champions League', s: 'ШЛ', se: 'UCL' }
  };
  const lgColor = { epl: '#8C8FFF', laliga: '#FF8A5B', seriea: '#3BC9F5', bundes: '#FF5D6C', ligue1: '#34F5B0', ucl: '#FFB547' };
  // odds: [1, X, 2, over2.5, under2.5, btts yes, btts no]
  const matches = [
    { id: 'ars-che', derby: true, lg: 'epl', t: '19:30', h: ['Арсенал', 'Arsenal', 'АРС', 'ARS'], a: ['Челси', 'Chelsea', 'ЧЕЛ', 'CHE'], lh: 1.68, la: 1.12, odds: [2.05, 3.6, 3.7, 1.95, 2.05, 1.75, 2.05], vol: 58, col: ['#E0303B', '#2D5BD7'], st: 'upcoming', drift: 0.07, flags: ['abs', 'rot'] },
    { id: 'liv-avl', lg: 'epl', t: '17:00', h: ['Ливърпул', 'Liverpool', 'ЛИВ', 'LIV'], a: ['Астън Вила', 'Aston Villa', 'АСТ', 'AVL'], lh: 1.95, la: 1.05, odds: [1.85, 4.0, 4.6, 1.72, 2.15, 1.72, 2.1], vol: 34, col: ['#D7263D', '#7A2048'], st: 'lineup', drift: 0.08, flags: [] },
    { id: 'rma-sev', lg: 'laliga', t: '19:15', h: ['Реал Мадрид', 'Real Madrid', 'РМА', 'RMA'], a: ['Севиля', 'Sevilla', 'СЕВ', 'SEV'], lh: 2.1, la: 0.8, odds: [1.48, 4.6, 7.0, 1.78, 2.4, 1.95, 1.85], vol: 28, col: ['#C9A227', '#D5121F'], st: 'upcoming', drift: -0.06, flags: [] },
    { id: 'bay-b04', lg: 'bundes', t: '16:30', h: ['Байерн', 'Bayern', 'БАЙ', 'BAY'], a: ['Леверкузен', 'Leverkusen', 'ЛЕВ', 'B04'], lh: 2.0, la: 1.4, odds: [1.85, 4.2, 3.9, 1.62, 2.3, 1.55, 2.45], vol: 71, col: ['#DC052D', '#3A3A3A'], st: 'live', drift: -0.05, flags: ['lineup'] },
    { id: 'int-mil', derby: true, lg: 'seriea', t: '21:45', h: ['Интер', 'Inter', 'ИНТ', 'INT'], a: ['Милан', 'Milan', 'МИЛ', 'MIL'], lh: 1.35, la: 1.0, odds: [2.25, 3.3, 3.5, 2.3, 1.62, 2.0, 1.8], vol: 46, col: ['#1E62D0', '#C8102E'], st: 'upcoming', drift: 0.03, flags: [] },
    { id: 'psg-om', lg: 'ligue1', t: '22:00', h: ['ПСЖ', 'PSG', 'ПСЖ', 'PSG'], a: ['Марсилия', 'Marseille', 'МАР', 'OM'], lh: 1.9, la: 0.95, odds: [1.65, 4.1, 5.4, 1.8, 2.05, 1.85, 1.95], vol: 39, col: ['#1A2B9B', '#2FA4DD'], st: 'upcoming', drift: 0.04, flags: [] },
    { id: 'nap-rom', derby: true, lg: 'seriea', t: '19:00', h: ['Наполи', 'Napoli', 'НАП', 'NAP'], a: ['Рома', 'Roma', 'РОМ', 'ROM'], lh: 1.3, la: 1.1, odds: [2.45, 3.25, 3.1, 2.25, 1.68, 1.95, 1.85], vol: 42, col: ['#12A0D7', '#8E1F2F'], st: 'upcoming', drift: -0.03, flags: [] },
    { id: 'bar-atm', lg: 'laliga', t: '21:00', h: ['Барселона', 'Barcelona', 'БАР', 'BAR'], a: ['Атлетико', 'Atlético', 'АТМ', 'ATM'], lh: 1.7, la: 1.05, odds: [1.8, 3.7, 4.6, 1.95, 1.95, 1.9, 1.9], vol: 49, col: ['#A50044', '#CB3524'], st: 'upcoming', drift: 0.05, flags: [] }
  ];
  // live state for the in-play match (sample)
  const liveNow = { 'bay-b04': { min: 58, score: [1, 1] } };

  // Deep data for the featured match (Arsenal – Chelsea)
  const deep = {
    'ars-che': {
      form: [['W', 'W', 'D', 'W', 'L'], ['D', 'W', 'L', 'W', 'D']],
      radar: { axes: ['attack', 'defense', 'form', 'xg', 'setp'], a: [0.86, 0.82, 0.8, 0.84, 0.78], b: [0.72, 0.6, 0.62, 0.7, 0.55] },
      xg: [[1.55, 1.62, 1.7, 1.66, 1.78, 1.85, 1.8, 1.92, 1.88, 1.95], [1.45, 1.4, 1.5, 1.38, 1.42, 1.35, 1.44, 1.39, 1.36, 1.4]],
      zones: { a: [34, 28, 38], b: [41, 30, 29] }, // left, centre, right attack share %
      cmp: [
        ['ppda', 8.4, 11.2, 'low'], ['tilt', 58, 42, 'high'], ['spxg', 0.62, 0.38, 'high'], ['spxga', 0.21, 0.44, 'low'],
        ['xgshot', 0.14, 0.11, 'high'], ['shots', 15.8, 12.1, 'high'], ['rest', 6, 3, 'high'], ['travel', 0, 18, 'low']
      ],
      players: [
        { id: 'st', team: 'a', role: 'keyFwd', imp: 0.11, side: 'h', st: 1 },
        { id: 'cb', team: 'b', role: 'keyCb', imp: 0.077, side: 'h', st: 0 },
        { id: 'pm', team: 'b', role: 'keyMid', imp: 0.08, side: 'a', st: 1 }
      ],
      versions: [['t24', 1.6, 1.15], ['t2', 1.62, 1.14], ['lock', 1.68, 1.12]],
      pick: { mk: 0, odds: 2.2, at: 't24', close: 2.05 }
    }
  };

  // Live replay script for Arsenal – Chelsea (minute, type, team)
  const live = {
    events: [[23, 'goal', 'h'], [41, 'goal', 'a'], [58, 'red', 'a'], [71, 'goal', 'h']],
    pressure: [52, 55, 61, 58, 47, 44, 50, 57, 49, 46, 53, 62, 66, 70, 64, 68, 72, 69]
  };


  // 1v1 benchmark (last 10 matches). [key, teamA, teamB, better: 'high'|'low', unit]
  const STATS = {
    'ars-che': {
      tactics: [['ppda', 8.4, 11.2, 'low'], ['tilt', 58, 42, 'high', '%'], ['hto', 9.1, 6.8, 'high'], ['f3', 62, 48, 'high']],
      shots: [['xgpm', 1.92, 1.41, 'high'], ['xgapm', 0.98, 1.36, 'low'], ['xgshot', 0.14, 0.11, 'high'], ['conv', 12.8, 10.9, 'high', '%'], ['spxg', 0.62, 0.38, 'high']],
      context: [['rest', 6, 3, 'high'], ['travel', 0, 18, 'low'], ['cards', 1.6, 2.3, 'low']],
      form: [['W', 'W', 'D', 'W', 'L'], ['D', 'W', 'L', 'W', 'D']]
    }
  };
  // deterministic sample stats for other fixtures, shaped by the model's expected goals
  function statsFor(m) {
    if (STATS[m.id]) return STATS[m.id];
    const k = m.lh / (m.lh + m.la), r = (n) => +n.toFixed(n < 3 ? 2 : 1);
    const seed = [...m.id].reduce((a, c) => a + c.charCodeAt(0), 0), j = (x) => ((seed * (x + 3)) % 17) / 17;
    const fm = (x) => Array.from({ length: 5 }, (_, i) => ['W', 'D', 'L'][(seed * (i + x)) % 3]);
    return {
      tactics: [['ppda', r(13 - 6 * k + j(1)), r(7 + 6 * k + j(2)), 'low'], ['tilt', Math.round(35 + 30 * k), Math.round(65 - 30 * k), 'high', '%'], ['hto', r(5 + 6 * k), r(11 - 6 * k), 'high'], ['f3', Math.round(38 + 36 * k), Math.round(74 - 36 * k), 'high']],
      shots: [['xgpm', r(m.lh * 1.08), r(m.la * 1.12), 'high'], ['xgapm', r(m.la * 0.92), r(m.lh * 0.88), 'low'], ['xgshot', r(0.09 + 0.06 * k), r(0.15 - 0.06 * k), 'high'], ['conv', r(9 + 6 * k + j(3)), r(15 - 6 * k + j(4)), 'high', '%'], ['spxg', r(0.25 + 0.3 * k), r(0.55 - 0.3 * k), 'high']],
      context: [['rest', 3 + (seed % 4), 3 + ((seed >> 2) % 4), 'high'], ['travel', 0, 180 + (seed % 7) * 110, 'low'], ['cards', r(1.4 + j(5)), r(1.6 + j(6)), 'low']],
      form: [fm(1), fm(2)]
    };
  }
  // live replay script; ars-che is hand-written, others follow the model's goal expectation
  function liveFor(m) {
    if (m.id === 'ars-che') return live;
    const seed = [...m.id].reduce((a, c) => a + c.charCodeAt(0), 0), ev = [];
    const nh = Math.round(m.lh * 0.85), na = Math.round(m.la * 0.8);
    for (let g = 0; g < nh; g++) ev.push([12 + ((seed * (g + 2) * 7) % 74), 'goal', 'h']);
    for (let g = 0; g < na; g++) ev.push([15 + ((seed * (g + 5) * 11) % 70), 'goal', 'a']);
    const k = m.lh / (m.lh + m.la);
    return { events: ev.sort((x, y) => x[0] - y[0]), pressure: Array.from({ length: 18 }, (_, i) => Math.round(35 + 30 * k + Math.sin(i + seed) * 8)) };
  }

  // Track record (sample)
  const record = {
    brier: 0.196, market: 0.195, clv: 1.8, signals: 86, hits: 41,
    calib: [[0.15, 0.13, 60], [0.25, 0.27, 140], [0.35, 0.33, 220], [0.45, 0.47, 260], [0.55, 0.53, 240], [0.65, 0.62, 160], [0.75, 0.77, 80]],
    roi: [['epl', 4.2, 31], ['laliga', 2.1, 18], ['seriea', -1.4, 16], ['bundes', 3.3, 12], ['ligue1', 0.8, 9]],
    clvSeries: [0, 0.3, 0.1, 0.6, 0.9, 0.7, 1.1, 1.0, 1.4, 1.3, 1.6, 1.5, 1.9, 2.1, 1.9, 2.4, 2.6, 2.5, 2.9, 3.2]
  };
  // snapshot timestamp — in Phase 2 this is PredictionSnapshot.createdAt from the API
  const snapshot = { updatedAt: new Date().toISOString(), source: 'sample' };
  const dayAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0'); };
  const paper = [
    { d: dayAgo(6), m: 'Тотнъм – Нюкасъл', me: 'Tottenham – Newcastle', mk: 'o25', odds: 1.9, st: 20, res: 'w' },
    { d: dayAgo(6), m: 'Валенсия – Бетис', me: 'Valencia – Betis', mk: 'h', odds: 2.4, st: 20, res: 'l' },
    { d: dayAgo(5), m: 'Лацио – Торино', me: 'Lazio – Torino', mk: 'u25', odds: 2.05, st: 15, res: 'w' },
    { d: dayAgo(3), m: 'Дортмунд – Фрайбург', me: 'Dortmund – Freiburg', mk: 'btts', odds: 1.8, st: 20, res: 'l' },
    { d: dayAgo(2), m: 'Лион – Ница', me: 'Lyon – Nice', mk: 'h', odds: 2.1, st: 25, res: 'w' }
  ];
  // mock API: resolves like a network call so the UI can show skeletons; ?fail in the URL simulates an error
  function load() {
    return new Promise((res, rej) => setTimeout(() => (/[?&]fail\b/.test(location.search) ? rej(new Error('mock')) : res(true)), 700));
  }
  // demo helper for alerts: nudge a market price (index into odds[])
  function bump(id, idx, f) { const m = matches.find((x) => x.id === id); if (m) m.odds[idx] = +(m.odds[idx] * f).toFixed(2); }
  return { load, bump, snapshot, sports, leagues, lgColor, liveNow, statsFor, liveFor, matches, deep, live, record, paper };
})();
