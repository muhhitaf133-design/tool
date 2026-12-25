function scanKeys(buffer) {
  const text = buffer.toString("latin1");
  const keys = new Set();

  const patterns = [
    /\b[a-f0-9]{16}\b/gi,
    /\b[a-f0-9]{32}\b/gi,
    /\b[A-Za-z0-9_-]{20,64}\b/g,
  ];

  for (const re of patterns) {
    let m;
    while ((m = re.exec(text)) !== null) {
      const k = m[0];
      if (!/^[a-z]+$/i.test(k) && !k.startsWith("http")) keys.add(k);
    }
  }

  const keyCtx = /[?&]key=([A-Za-z0-9_-]{6,64})/gi;
  let m;
  while ((m = keyCtx.exec(text)) !== null) keys.add(m[1]);

  const b64Re = /[A-Za-z0-9+/]{24,}={0,2}/g;
  while ((m = b64Re.exec(text)) !== null) {
    try {
      const dec = Buffer.from(m[0], "base64").toString("utf8");
      const kRe = /\b[a-f0-9]{16}\b/gi;
      let m2;
      while ((m2 = kRe.exec(dec)) !== null) keys.add(m2[0]);
    } catch {}
  }

  return [...keys].filter((k) => k.length >= 6).slice(0, 500);
}

module.exports = { scanKeys };
