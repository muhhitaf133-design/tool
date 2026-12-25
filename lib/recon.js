const { fetchMany, client } = require("./http");

const ENDPOINTS = [
  "/api/users", "/api/user", "/api/login", "/api/auth",
  "/api/admin", "/api/v1/users", "/api/v1/user",
  "/users", "/users.json", "/user/list", "/api/user/list",
  "/api/db", "/api/database", "/api/export",
  "/api/v1/export", "/graphql", "/api/graphql",
  "/api/accounts", "/api/members", "/api/customers",
  "/api/profile", "/api/profiles", "/api/list",
  "/api/data", "/api/config", "/api/backup",
  "/backup", "/db.sql", "/dump.sql", "/database.sql",
];

async function probe(baseUrl) {
  const root = baseUrl.replace(/\/$/, "");
  const urls = ENDPOINTS.map((ep) => root + ep);
  const results = await fetchMany(urls);
  return { target: baseUrl, time: new Date().toISOString(), results };
}

async function postProbe(baseUrl, paths, payloads) {
  const root = baseUrl.replace(/\/$/, "");
  const results = [];
  for (const path of paths) {
    for (const p of payloads) {
      try {
        const res = await client.post(root + path, p);
        const body = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
        results.push({
          url: `POST ${path}`,
          payload: p,
          status: res.status,
          ok: res.status < 400,
          body: body ? body.slice(0, 4000) : "",
        });
      } catch (e) {
        results.push({ url: `POST ${path}`, payload: p, status: 0, ok: false, error: e.message });
      }
    }
  }
  return { target: baseUrl, time: new Date().toISOString(), results };
}

module.exports = { ENDPOINTS, probe, postProbe };
