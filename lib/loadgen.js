const axios = require("axios");

async function run(url, count, concurrency = 25) {
  const client = axios.create({ timeout: 5000, validateStatus: () => true });
  let done = 0, ok = 0, err = 0;
  const worker = async () => {
    while (true) {
      const i = done++;
      if (i >= count) return;
      try {
        const res = await client.get(url);
        if (res.status < 500) ok++; else err++;
      } catch { err++; }
    }
  };
  const n = Math.min(concurrency, count) || 1;
  await Promise.all(Array.from({ length: n }, worker));
  return { ok, err, total: count };
}

module.exports = { run };
