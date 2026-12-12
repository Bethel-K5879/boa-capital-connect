/** Indicateurs d'analyse technique et ratios fondamentaux, calculés à partir des données importées. */

/** Moyenne mobile simple : null tant que la fenêtre n'est pas complète. */
export function sma(values, n) {
  const out = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= n) sum -= values[i - n];
    if (i >= n - 1) out[i] = sum / n;
  }
  return out;
}

/** RSI de Wilder (14 séances par défaut) : null tant que la série est trop courte. */
export function rsi(values, n = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= n) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= n; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d; else loss -= d;
  }
  gain /= n;
  loss /= n;
  const toRsi = () => (loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));
  out[n] = toRsi();
  for (let i = n + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    gain = (gain * (n - 1) + Math.max(d, 0)) / n;
    loss = (loss * (n - 1) + Math.max(-d, 0)) / n;
    out[i] = toRsi();
  }
  return out;
}

/** Lecture indicative du RSI (information, pas un conseil d'investissement). */
export function rsiReading(value) {
  if (value == null) return "—";
  if (value >= 70) return "Zone de surachat (≥ 70)";
  if (value <= 30) return "Zone de survente (≤ 30)";
  return "Zone neutre (30 – 70)";
}

const daysBefore = (isoDate, days) => {
  const d = new Date(isoDate);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
};

/** Séries prêtes pour le graphique + synthèse technique. `prices` est trié par date croissante. */
export function technicalSeries(prices) {
  const closes = prices.map((p) => p.close);
  const m20 = sma(closes, 20);
  const m50 = sma(closes, 50);
  const m200 = sma(closes, 200);
  const r = rsi(closes, 14);
  const points = prices.map((p, i) => ({ date: p.date, close: p.close, volume: p.volume ?? null, ma20: m20[i], ma50: m50[i], ma200: m200[i], rsi: r[i] }));
  const last = points[points.length - 1];
  let summary = null;
  if (last) {
    const yearAgo = daysBefore(last.date, 365);
    const past = [...points].reverse().find((p) => p.date <= yearAgo);
    const window52 = points.filter((p) => p.date > yearAgo);
    summary = {
      last,
      first: points[0],
      high52: window52.length ? Math.max(...window52.map((p) => p.close)) : null,
      low52: window52.length ? Math.min(...window52.map((p) => p.close)) : null,
      perf1y: past ? ((last.close - past.close) / past.close) * 100 : null,
      perfSinceStart: ((last.close - points[0].close) / points[0].close) * 100,
    };
  }
  return { points, summary };
}

/** Réduit le nombre de points tracés (graphique fluide) sans toucher aux calculs. */
export function downsample(points, max = 700) {
  if (points.length <= max) return points;
  const step = Math.ceil(points.length / max);
  const out = points.filter((_, i) => i % step === 0);
  if (out[out.length - 1] !== points[points.length - 1]) out.push(points[points.length - 1]);
  return out;
}

/**
 * Ratios fondamentaux sur le dernier exercice disponible. Montants financiers en millions de XOF,
 * dividende et cours en XOF par action. Un ratio est null dès qu'une donnée nécessaire manque.
 */
export function fundamentalRatios({ price, financial, dividend }) {
  const f = financial || {};
  const shares = f.shares_outstanding > 0 ? f.shares_outstanding : null;
  const eps = shares && f.net_income != null ? (f.net_income * 1e6) / shares : null;
  const bookValue = shares && f.equity != null ? (f.equity * 1e6) / shares : null;
  return {
    marketCap: price && shares ? (price * shares) / 1e6 : null, // millions de XOF
    eps,
    per: price && eps > 0 ? price / eps : null,
    pbr: price && bookValue > 0 ? price / bookValue : null,
    roe: f.equity > 0 && f.net_income != null ? (f.net_income / f.equity) * 100 : null,
    roa: f.total_assets > 0 && f.net_income != null ? (f.net_income / f.total_assets) * 100 : null,
    netMargin: f.revenue > 0 && f.net_income != null ? (f.net_income / f.revenue) * 100 : null,
    debtToEquity: f.equity > 0 && f.net_debt != null ? f.net_debt / f.equity : null,
    yield: price && dividend?.net_amount != null ? (dividend.net_amount / price) * 100 : null,
    payout: eps > 0 && dividend?.net_amount != null ? (dividend.net_amount / eps) * 100 : null,
  };
}
