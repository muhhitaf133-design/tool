const fs = require("fs");
const path = require("path");
const config = require("../config");

function ts() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function saveResult(tag, data) {
  if (!fs.existsSync(config.DB_DIR)) fs.mkdirSync(config.DB_DIR, { recursive: true });
  const base = path.join(config.DB_DIR, `${tag}_${ts()}`);
  const jsonPath = base + ".json";
  const txtPath = base + ".txt";
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
  const lines = [];
  const arr = Array.isArray(data && data.results) ? data.results : [];
  if (arr.length) {
    for (const r of arr) {
      if (r && r.ok) {
        lines.push(`[+] ${r.url} -> ${r.status} (${r.size}B)`);
        if (r.body) lines.push(String(r.body).slice(0, 4000));
      } else if (r) {
        lines.push(`[-] ${r.url} -> ${r.status || "ERR"} ${r.error || ""}`);
      }
    }
  } else {
    lines.push(JSON.stringify(data));
  }
  fs.writeFileSync(txtPath, lines.join("\n"));
  return { jsonPath, txtPath };
}

module.exports = { saveResult };
