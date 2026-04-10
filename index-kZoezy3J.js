const { YAHOO_CHART, fetchJSON, cors } = require("../_lib/yahoo");

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const { symbol } = req.query;
    const url = `${YAHOO_CHART}${encodeURIComponent(symbol)}?range=5y&interval=1mo&includePrePost=false`;
    const data = await fetchJSON(url);
    const result = data?.chart?.result?.[0];
    if (!result) return res.status(404).json({ error: "Not found" });
    const closes = result.indicators?.quote?.[0]?.close ?? [];
    const timestamps = result.timestamp ?? [];
    const currentPrice = result.meta?.regularMarketPrice;
    if (!currentPrice) return res.status(404).json({ error: "No current price" });
    const now = Date.now() / 1000;
    const periods = { "1M": 30, "3M": 91, "6M": 182, "12M": 365, "24M": 730, "48M": 1461 };
    const returns = {};
    for (const [key, days] of Object.entries(periods)) {
      const targetTs = now - days * 86400;
      let bestIdx = 0, bestDiff = Infinity;
      for (let i = 0; i < timestamps.length; i++) {
        const diff = Math.abs(timestamps[i] - targetTs);
        if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
      }
      const pastPrice = closes[bestIdx];
      returns[key] = pastPrice && pastPrice > 0 ? ((currentPrice - pastPrice) / pastPrice) * 100 : null;
    }
    res.json({ symbol, currentPrice, returns });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
