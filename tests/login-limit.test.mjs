import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_LOGIN_ATTEMPTS, allowLoginAttempt, clientIp } from "../src/lib/auth/login-limit.ts";

test("allows attempts up to the limit and refuses the next one", async () => {
  let attempts = 0;
  const runQuery = async () => [{ attempts: ++attempts }];
  for (let i = 0; i < MAX_LOGIN_ATTEMPTS; i++) {
    assert.equal(await allowLoginAttempt(runQuery, "192.0.2.1"), true);
  }
  assert.equal(await allowLoginAttempt(runQuery, "192.0.2.1"), false);
});

test("creates the table on first use", async () => {
  const seen = [];
  const runQuery = async (sql) => {
    seen.push(sql.split(" ")[0]);
    if (seen.length === 1) throw Object.assign(new Error("missing"), { code: "42P01" });
    return [{ attempts: 1 }];
  };
  assert.equal(await allowLoginAttempt(runQuery, "192.0.2.1"), true);
  assert.deepEqual(seen, ["INSERT", "CREATE", "INSERT"]);
});

test("a counting failure does not lock the owner out", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const runQuery = async () => {
    throw new Error("unavailable");
  };
  assert.equal(await allowLoginAttempt(runQuery, "192.0.2.1"), true);
  assert.equal(log.mock.callCount(), 1);
});

test("reads the client address from the platform headers", () => {
  assert.equal(clientIp(new Headers({ "x-real-ip": "192.0.2.7" })), "192.0.2.7");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "192.0.2.8, 10.0.0.1" })), "192.0.2.8");
  assert.equal(clientIp(new Headers()), "unknown");
});
