// Live stock as a compact tree for the homepage picker (index.html) (brand -> model -> years -> material -> colours).
// Source: the supplier feed (same one api/stock.js proxies), parsed on the server so the
// browser downloads ~100 KB instead of ~17 MB of XML.
const zlib = require('zlib');
const { parse } = require('./_stock-parse');

const API_URL = 'https://avtopilot-base.ru/bitrix/catalog_export/yandex_cases_1.php?login=gutudenis901@mail.ru&password=GLKIr0W7vn';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'GET') { res.status(405).json({ error: 'Method not allowed' }); return; }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    const r = await fetch(API_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AutoHuse-Vercel/1.0)', Accept: 'application/xml, text/xml, */*' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!r.ok) throw new Error(`Feed responded ${r.status}`);

    const tree = parse(await r.text());
    if (!tree.brands.length) throw new Error('Feed parsed to an empty catalogue');

    const body = zlib.gzipSync(Buffer.from(JSON.stringify(tree), 'utf-8'));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    // CDN keeps it 5 min, then refreshes in the background; visitors never wait on the slow feed
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
    res.status(200).send(body);
  } catch (error) {
    console.error('stock-tree error:', error);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'Nu am putut citi stocul', message: error.message });
  }
};
