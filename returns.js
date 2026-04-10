const { cors, UA } = require("../_lib/yahoo");

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ results: [] });
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=10&newsCount=0&enableFuzzyQuery=true&quotesQueryId=tss_match_phrase_query`;
    const resp = await fetch(url, { headers: { "User-Agent": UA } });
    if (!resp.ok) return res.json({ results: [] });
    const data = await resp.json();
    const quotes = data?.quotes ?? [];
    const results = quotes.filter((q) => q.symbol && q.quoteType !== "OPTION").slice(0, 10).map((q) => ({ symbol: q.symbol, name: q.shortname || q.longname || q.symbol, exchange: q.exchDisp || q.exchange || "", type: q.quoteType || q.typeDisp || "", score: q.score ?? 0 }));
    res.json({ results });
  } catch (e) {
    res.status(500).json({ error: e.message, results: [] });
  }
};
