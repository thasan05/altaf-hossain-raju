import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { SignJWT } from "jose";
import {
  SessionSecretError,
  getSessionSecret,
  signAdminToken,
  verifyAdminToken,
} from "../src/lib/auth/token.ts";

const user = { id: "u1", email: "owner@example.test", name: "Owner", role: "superadmin" };
const secret = "a".repeat(32);

afterEach(() => {
  delete process.env.CMS_JWT_SECRET;
});

test("signs and verifies with a configured secret", async () => {
  process.env.CMS_JWT_SECRET = secret;
  const { issuedAt, ...rest } = await verifyAdminToken(await signAdminToken(user));
  assert.deepEqual(rest, user);
  assert.ok(Math.abs(issuedAt - Date.now() / 1000) < 5);
});

test("refuses to sign when the secret is missing, blank or short", async () => {
  for (const value of [undefined, "", " ".repeat(40), "a".repeat(31)]) {
    if (value === undefined) delete process.env.CMS_JWT_SECRET;
    else process.env.CMS_JWT_SECRET = value;
    assert.throws(() => getSessionSecret(), SessionSecretError);
    await assert.rejects(signAdminToken(user), SessionSecretError);
  }
});

test("an existing session counts as signed out once the secret is gone or changed", async () => {
  process.env.CMS_JWT_SECRET = secret;
  const token = await signAdminToken(user);
  delete process.env.CMS_JWT_SECRET;
  assert.equal(await verifyAdminToken(token), null);
  process.env.CMS_JWT_SECRET = "b".repeat(32);
  assert.equal(await verifyAdminToken(token), null);
});

test("rejects missing, malformed, expired and incomplete tokens", async () => {
  process.env.CMS_JWT_SECRET = secret;
  const sign = (claims, exp) =>
    new SignJWT(claims)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(exp)
      .sign(new TextEncoder().encode(secret));
  assert.equal(await verifyAdminToken(undefined), null);
  assert.equal(await verifyAdminToken("not.a.token"), null);
  assert.equal(await verifyAdminToken(await sign(user, Math.floor(Date.now() / 1000) - 60)), null);
  assert.equal(await verifyAdminToken(await sign({ id: "u1" }, "1h")), null);
});
