/* Math layer (client preview). In production the same code runs server-side
   (services/engine) and the client only previews What-If changes locally. */
window.Model = (() => {
  const RHO = -0.08, N = 11;
  const fact = [1]; for (let i = 1; i < N; i++) fact[i] = fact[i - 1] * i;
  const pois = (k, l) => Math.exp(-l) * l ** k / fact[k];

  // Dixon–Coles: Poisson for each team + correction of low scores
  function predict(lh, la) {
    const tau = (x, y) => x === 0 && y === 0 ? 1 - lh * la * RHO : x === 0 && y === 1 ? 1 + lh * RHO : x === 1 && y === 0 ? 1 + la * RHO : x === 1 && y === 1 ? 1 - RHO : 1;
    const M = []; let s = 0;
    for (let i = 0; i < N; i++) { M[i] = []; for (let j = 0; j < N; j++) { M[i][j] = pois(i, lh) * pois(j, la) * tau(i, j); s += M[i][j]; } }
    const r = { lh, la, M, H: 0, D: 0, A: 0, o15: 0, o25: 0, o35: 0, btts: 0, csH: 0, csA: 0, top: [] };
    const all = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const v = M[i][j] / s; M[i][j] = v;
      if (i > j) r.H += v; else if (i === j) r.D += v; else r.A += v;
      if (i + j > 1) r.o15 += v; if (i + j > 2) r.o25 += v; if (i + j > 3) r.o35 += v;
      if (i && j) r.btts += v; if (!j) r.csH += v; if (!i) r.csA += v;
      all.push([v, i + ':' + j]);
    }
    r.top = all.sort((a, b) => b[0] - a[0]).slice(0, 3);
    // confidence: how decisive the 1X2 distribution is (1 - normalised entropy)
    const ent = -[r.H, r.D, r.A].reduce((a, p) => a + p * Math.log(p), 0) / Math.log(3);
    r.conf = Math.round((1 - ent) * 100 * 2.2 + 30);
    return r;
  }

  const ev = (p, odds) => p * odds - 1;
  const fair = (p) => (p > 0 ? 1 / p : 0);

  // goal timing: share of goals per 15' bucket (league-typical shape, scaled by λ)
  const TIMING = [0.13, 0.15, 0.17, 0.16, 0.18, 0.21];
  const timing = (l) => TIMING.map((s) => s * l);

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function fmtOdds(d, f) {
    if (!(d > 1) || !Number.isFinite(d)) return '—'; // invalid / missing price from a feed
    if (f === 'us') return d >= 2 ? '+' + Math.round((d - 1) * 100) : '−' + Math.round(100 / (d - 1));
    if (f === 'frac') { const n = Math.round((d - 1) * 100), g = gcd(n, 100); return n / g + '/' + 100 / g; }
    return d.toFixed(2);
  }
  return { predict, ev, fair, timing, fmtOdds };
})();
