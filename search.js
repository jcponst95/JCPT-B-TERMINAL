const { YAHOO_CHART, fetchJSON, parseYahooChart, cors } = require("../_lib/yahoo");

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const { symbol } = req.query;
    const range = req.query.range || "1d";
    const interval = req.query.interval || "1d";
    let quote = null;
    try {
      const url = `${YAHOO_CHART}${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;
      const data = await fetchJSON(url);
      quote = parseYahooChart(data);
    } catch (_e) {}
    if (!quote) {
      const suffixes = [".MX", "-USD", "=F", "=X"];
      for (const suffix of suffixes) {
        try {
          const candidate = symbol + suffix;
          const url = `${YAHOO_CHART}${encodeURIComponent(candidate)}?range=${range}&interval=${interval}&includePrePost=false`;
          const data = await fetchJSON(url);
          const parsed = parseYahooChart(data);
          if (parsed) { quote = parsed; break; }
        } catch (_e) {}
      }
    }
    if (!quote) return res.status(404).json({ error: "Symbol not found" });
    res.json(quote);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
