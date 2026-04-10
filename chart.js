const { YAHOO_CHART, fetchJSON, parseYahooChart, cors } = require("../_lib/yahoo");

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const symbols = (req.query.symbols || "").split(",").filter(Boolean);
    if (symbols.length === 0) return res.json([]);
    const results = await Promise.allSettled(
      symbols.map(async (sym) => {
        const url = `${YAHOO_CHART}${encodeURIComponent(sym)}?range=1d&interval=1d&includePrePost=false`;
        const data = await fetchJSON(url);
        return parseYahooChart(data);
      })
    );
    const quotes = results.map((r, i) => {
      if (r.status === "fulfilled" && r.value) return r.value;
      return { symbol: symbols[i], price: null, change: null, changePercent: null, volume: null, high52: null, low52: null, prevClose: null, currency: "USD", marketCap: null, name: symbols[i], exchangeName: "" };
    });
    res.json(quotes);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
