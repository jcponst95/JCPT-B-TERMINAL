// Shared Yahoo Finance utility for all serverless functions
const YAHOO_CHART = "https://query1.finance.yahoo.com/v8/finance/chart/";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";

async function fetchJSON(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function parseYahooChart(data) {
  const result = data?.chart?.result?.[0];
  if (!result) return null;
  const meta = result.meta;
  const price = meta.regularMarketPrice ?? null;
  const prev = meta.chartPreviousClose ?? meta.previousClose ?? null;
  const chgAbs = price && prev ? price - prev : null;
  const chgPct = price && prev && prev !== 0 ? ((price - prev) / prev) * 100 : null;
  return {
    symbol: meta.symbol,
    price,
    change: chgAbs,
    changePercent: chgPct,
    volume: meta.regularMarketVolume ?? null,
    high52: meta.fiftyTwoWeekHigh ?? null,
    low52: meta.fiftyTwoWeekLow ?? null,
    prevClose: prev,
    currency: meta.currency ?? "USD",
    marketCap: null,
    name: meta.shortName ?? meta.longName ?? meta.symbol,
    exchangeName: meta.exchangeName ?? "",
  };
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

module.exports = { YAHOO_CHART, fetchJSON, parseYahooChart, cors, UA };
