// Lets the site use a PostgreSQL server on this computer: npm run db:local
// The site talks to Neon over HTTP, so this answers in the same format.
// Set DATABASE_URL=postgresql://user:password@localhost:5432/name in .env.local first.
import fs from "node:fs";
import http from "node:http";
import pg from "pg";

if (!process.env.DATABASE_URL && fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, types: { getTypeParser: () => (v) => v } });
const port = Number(process.env.LOCAL_DB_PROXY_PORT ?? 4444);

http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d)).on("end", async () => {
    res.setHeader("content-type", "application/json");
    try {
      const { query, params } = JSON.parse(body);
      const r = await pool.query({ text: query, values: params, rowMode: "array" });
      res.end(JSON.stringify({ command: r.command, rowCount: r.rowCount, rows: r.rows, fields: r.fields.map((f) => ({ name: f.name, dataTypeID: f.dataTypeID })) }));
    } catch (e) {
      res.statusCode = 400;
      res.end(JSON.stringify({ message: e.message, code: e.code }));
    }
  });
}).listen(port, "127.0.0.1", () => console.log(`Local database ready on port ${port}`));
