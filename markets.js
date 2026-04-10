const { YAHOO_CHART, fetchJSON, cors } = require("../_lib/yahoo");

const RANGE_MAP = {
  "1D": { range: "1d", interval: "5m" },
  "5D": { range: "5d", interval: "15m" },
  "1M": { range: "1mo", interval: "1d" },
  "3M": { range: "3mo", interval: "1d" },
  "6M": { range: "6mo", interval: "1d" },
  "1Y": { range: "1y", interval: "1d" },
  "2Y": { range: "2y", interval: "1wk" },
  "5Y": { range: "5y", interval: "1mo" },
  "YTD": { range: "ytd", interval: "1d" },
};

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const { symbol } = req.query;
    const period = (req.query.period || "1M").toUpperCase();
    const config = RANGE_MAP[period] || RANGE_MAP["1M"];
    const url = `${YAHOO_CHART}${encodeURIComponent(symbol)}?range=${config.range}&interval=${config.interval}&includePrePost=false`;
    const data = await fetchJSON(url);
    const result = data?.chart?.result?.[0];
    if (!result) return res.status(404).json({ error: "Symbol not found" });
    const meta = result.meta;
    const timestamps = result.timestamp ?? [];
    const quote = result.indicators?.quote?.[0] ?? {};
    const points = [];
    for (let i = 0; i < timestamps.length; i++) {
      const c = quote.close?.[i];
      if (c == null) continue;
      points.push({ t: timestamps[i] * 1000, o: quote.open?.[i] ?? c, h: quote.high?.[i] ?? c, l: quote.low?.[i] ?? c, c, v: quote.volume?.[i] ?? 0 });
    }
    res.json({ symbol: meta.symbol, name: meta.shortName ?? meta.longName ?? meta.symbol, currency: meta.currency ?? "USD", currentPrice: meta.regularMarketPrice ?? null, previousClose: meta.chartPreviousClose ?? meta.previousClose ?? null, period, points });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
