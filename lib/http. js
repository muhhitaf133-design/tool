const axios = require("axios");
const config = require("../config");

const client = axios.create({
  timeout: config.TIMEOUT,
  validateStatus: () => true,
  headers: { "User-Agent": "Mozilla/5.0 (compatible; tool/1.0)" },
});

async function fetchMany(urls, concurrency = config.CONCURRENCY, timeoutMs = config.TIMEOUT) {
  const results = [];
  let idx = 0;
  const worker = async () => {
    while (true) {
      const i = idx++;
      if (i >= urls.length) return;
      const url = urls[i];
      try {
        const res = await client.get(url, { timeout: timeoutMs });
        const body = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
        results.push({
          url,
          status: res.status,
          size: body ? body.length : 0,
          ok: res.status >= 200 && res.status < 300,
          body: body ? body.slice(0, 8000) : "",
        });
      } catch (e) {
        results.push({ url, status: 0, ok: false, error: e.message });
      }
    }
  };
  const n = Math.min(concurrency, urls.length) || 1;
  await Promise.all(Array.from({ length: n }, worker));
  return results;
}

async function fetchBuffer(url) {
  const res = await client.get(url, { responseType: "arraybuffer" });
  return Buffer.from(res.data);
}

module.exports = { client, fetchMany, fetchBuffer };
