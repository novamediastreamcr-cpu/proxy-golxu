let cacheData = null;
let cacheTime = 0;
const CACHE_MS = 30000;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const now = Date.now();
  if (cacheData && now - cacheTime < CACHE_MS) {
    return res.status(200).send(cacheData);
  }

  const targetUrl = `https://golxu.st/agenda.json?nocache=${now}`;

  try {
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Referer": "https://golxu.st/",
        "Accept": "application/json, text/plain, */*"
      }
    });

    const bodyText = await response.text();

    if (response.ok) {
      cacheData = bodyText;
      cacheTime = now;
    }

    return res.status(response.status).send(bodyText);
  } catch (err) {
    if (cacheData) {
      return res.status(200).send(cacheData);
    }
    return res.status(500).json({ error: err.message });
  }
}