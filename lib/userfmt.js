function extractUsers(data) {
  const out = [];
  const keys = ["username", "password", "role", "expiredDate", "key", "uid"];

  function normalize(node) {
    if (typeof node !== "string") return node;
    try {
      return JSON.parse(node);
    } catch {}
    try {
      const dec = Buffer.from(node, "base64").toString("utf8");
      return JSON.parse(dec);
    } catch {}
    return node;
  }

  function walk(node) {
    node = normalize(node);
    if (!node) return;
    if (Array.isArray(node)) {
      for (const item of node) {
        if (item && typeof item === "object" && keys.some((k) => k in item)) {
          const obj = {};
          for (const k of keys) obj[k] = item[k] !== undefined ? item[k] : "";
          out.push(obj);
        } else {
          walk(item);
        }
      }
      return;
    }
    if (typeof node === "object") {
      for (const v of Object.values(node)) walk(v);
    }
  }

  walk(data);
  return out;
}

module.exports = { extractUsers };
