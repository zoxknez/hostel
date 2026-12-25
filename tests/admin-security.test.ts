import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "../app/api/admin/login/route";
import { createAdminSessionToken, isValidAdminSessionToken } from "../lib/admin-session";

const names = ["ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"] as const;
const saved = Object.fromEntries(names.map(name => [name, process.env[name]]));
beforeEach(() => {
  process.env.ADMIN_PASSWORD = "unit-test-admin-password";
  process.env.ADMIN_SESSION_SECRET = "unit-test-session-secret-with-enough-characters";
});
afterEach(() => {
  for (const name of names) {
    if (saved[name] === undefined) delete process.env[name]; else process.env[name] = saved[name];
  }
});

function request(password: string) {
  return new NextRequest("http://localhost/api/admin/login", {
    method: "POST", body: JSON.stringify({password}), headers: {"content-type":"application/json"},
  });
}

test("missing admin password does not accept the legacy fallback", async () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal((await POST(request("hostel2025"))).status,503);
});
test("missing separate signing key cannot issue a token", async () => {
  delete process.env.ADMIN_SESSION_SECRET;
  await assert.rejects(createAdminSessionToken());
  assert.equal((await POST(request("unit-test-admin-password"))).status,503);
});
test("missing signing key invalidates existing tokens without exceptions", async () => {
  const token = await createAdminSessionToken();
  delete process.env.ADMIN_SESSION_SECRET;
  assert.equal(await isValidAdminSessionToken(token),false);
});
test("valid login and session validation still work", async () => {
  const response = await POST(request("unit-test-admin-password"));
  assert.equal(response.status,200);
  assert.equal(await isValidAdminSessionToken(response.cookies.get("admin_token")?.value),true);
  assert.equal(await isValidAdminSessionToken(response.cookies.get("admin_token")?.value + ".extra"),false);
});
test("rate limits repeated wrong admin passwords, with retry metadata", async () => {
  for(let i=0;i<10;i++) assert.equal((await POST(request("wrong"))).status,401);
  const blocked = await POST(request("wrong"));
  assert.equal(blocked.status,429);
  assert.ok(Number(blocked.headers.get("Retry-After")) > 0);
});
