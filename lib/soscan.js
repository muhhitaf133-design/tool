function scanSo(buffer) {
  const text = buffer.toString("latin1");
  const urlRe = /https?:\/\/[a-zA-Z0-9._~:\/?#\[\]@!$&'()*+,;=%-]+/g;
  const domainRe = /\b([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b/gi;
  const urls = new Set();
  const domains = new Set();
  const skip = /^(www\.)?(google|gstatic|facebook|github|android|w3|schema|xml|json|apache|example|w3\.org|schemas|play|googletagmanager|doubleclick)\./i;

  let m;
  while ((m = urlRe.exec(text)) !== null) {
    const u = m[0].replace(/[.,;:!?)}\]]+$/, "");
    urls.add(u);
    try {
      const h = new URL(u).hostname;
      if (!skip.test(h)) domains.add(h);
    } catch {}
  }

  while ((m = domainRe.exec(text)) !== null) {
    const d = m[0].toLowerCase();
    if (!skip.test(d) && !domains.has(d)) domains.add(d);
  }

  // coba base64 string chunks (sering dipakai buat hide url)
  const b64Re = /[A-Za-z0-9+/]{24,}={0,2}/g;
  while ((m = b64Re.exec(text)) !== null) {
    try {
      const dec = Buffer.from(m[0], "base64").toString("utf8");
      let m2;
      while ((m2 = urlRe.exec(dec)) !== null) {
        const u = m2[0].replace(/[.,;:!?)}\]]+$/, "");
        urls.add(u);
        try {
          const h = new URL(u).hostname;
          if (!skip.test(h)) domains.add(h);
        } catch {}
      }
      let m3;
      const dRe = /\b([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b/gi;
      while ((m3 = dRe.exec(dec)) !== null) {
        const d = m3[0].toLowerCase();
        if (!skip.test(d)) domains.add(d);
      }
    } catch {}
  }

  return { size: buffer.length, urls: [...urls], domains: [...domains] };
}

module.exports = { scanSo };
