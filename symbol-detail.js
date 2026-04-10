const { YAHOO_CHART, fetchJSON, parseYahooChart, cors } = require("../_lib/yahoo");

const US_TICKERS = ["AAPL","MSFT","AMZN","NVDA","GOOGL","META","TSLA","BRK-B","JPM","V","UNH","MA","JNJ","HD","PG","XOM","CVX","MRK","ABBV","PFE","KO","PEP","AVGO","COST","TMO","WMT","MCD","DIS","CSCO","ACN","ABT","CRM","AMD","NFLX","INTC","CMCSA","NKE","T","VZ","BA","GS","MS","C","WFC","AXP","PYPL","SQ","SHOP","UBER","ABNB","COIN","PLTR","RIVN","LCID","SOFI","GME","AMC","QS","LLY","CAT","DE","GE","RTX","LMT","F","GM","ENPH","FSLR","NEE","SO","DUK","AEP"];
const MX_TICKERS = ["AMXB.MX","WALMEX.MX","FEMSAUBD.MX","GFNORTEO.MX","GMEXICOB.MX","CEMEXCPO.MX","GAPB.MX","KOFUBL.MX","BIMBOA.MX","AC.MX","OMAB.MX","ASURB.MX","ALSEA.MX","GRUMAB.MX","GENTERA.MX","BOLSAA.MX","MEGACPO.MX","ELEKTRA.MX","TLEVISACPO.MX","ALFAA.MX","VOLARA.MX","LACOMU.MX","RA.MX"];

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const { market } = req.query;
    let tickers;
    if (market === "us") tickers = US_TICKERS;
    else if (market === "mx") tickers = MX_TICKERS;
    else return res.status(400).json({ error: "Market must be 'us' or 'mx'" });
    const batchSize = 15;
    const allQuotes = [];
    for (let i = 0; i < tickers.length; i += batchSize) {
      const batch = tickers.slice(i, i + batchSize);
      const results = await Promise.allSettled(batch.map(async (sym) => {
        const url = `${YAHOO_CHART}${encodeURIComponent(sym)}?range=1d&interval=1d&includePrePost=false`;
        const data = await fetchJSON(url);
        return parseYahooChart(data);
      }));
      for (const r of results) {
        if (r.status === "fulfilled" && r.value && r.value.price !== null) allQuotes.push(r.value);
      }
    }
    const sorted = allQuotes.filter((q) => q.changePercent !== null && !isNaN(q.changePercent)).sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0));
    res.json({ winners: sorted.slice(0, 10), losers: sorted.slice(-10).reverse(), total: sorted.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
