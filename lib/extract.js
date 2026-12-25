const AdmZip = require("adm-zip");

function scanZip(buffer) {
  const zip = new AdmZip(buffer);
  const entries = zip.getEntries();
  const urlRe = /https?:\/\/[^\s"'<>\\)\]\}]+/g;
  const urls = new Set();
  const domains = new Set();
  let scanned = 0;
  for (const e of entries) {
    if (e.isDirectory) continue;
    try {
      const data = e.getData();
      const text = data.toString("latin1");
      scanned++;
      let m;
      while ((m = urlRe.exec(text)) !== null) {
        const u = m[0].replace(/[.,;:!?)}\]]+$/, "");
        urls.add(u);
        try { domains.add(new URL(u).hostname); } catch {}
      }
    } catch {}
  }
  return { entries: scanned, urls: [...urls], domains: [...domains] };
}

function deobf(text, xorKey) {
  let t = text;
  if (xorKey) {
    const k = Buffer.from(xorKey, "utf8");
    const buf = Buffer.from(t, "latin1");
    for (let i = 0; i < buf.length; i++) buf[i] ^= k[i % k.length];
    t = buf.toString("utf8");
  }
  t = t.replace(/atob\(\s*["'`]([A-Za-z0-9+/=]+)["'`]\s*\)/g, (_, b) => {
    try { return JSON.stringify(Buffer.from(b, "base64").toString("utf8")); }
    catch { return b; }
  });
  t = t.replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  t = t.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  t = t.replace(/eval\(\s*(['"`])([\s\S]*?)\1\s*\)/g, (_, q, body) => body);
  const compact = t.replace(/\s+/g, "");
  if (/^[A-Za-z0-9+/=]+$/.test(compact) && compact.length > 20) {
    try { t = Buffer.from(compact, "base64").toString("utf8"); } catch {}
  }
  return t;
}

module.exports = { scanZip, deobf };
