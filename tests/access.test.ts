import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../src/worker/api";

const api = createApi();
const mockEnv = {
  DB: {} as D1Database,
  SITE_STAGE: "dev",
  WINDSEED_ACCOUNT_ORIGIN: "https://windseed.app",
};

test("health endpoint reports catalog stats", async () => {
  const res = await api.fetch(new Request("https://callshearwater.windseed.app/api/health"), mockEnv);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(body.ok, true);
  assert.equal(body.productId, "call-shearwater-dir");
  assert.ok(body.count >= 170);
  assert.ok(body.priced >= 70);
});

test("empty browser logout succeeds while cross-origin POST is rejected", async () => {
  const cross = await api.fetch(
    new Request("https://callshearwater.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example" },
    }),
    mockEnv,
  );
  assert.equal(cross.status, 403);

  const same = await api.fetch(
    new Request("https://callshearwater.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://callshearwater.windseed.app" },
    }),
    mockEnv,
  );
  assert.notEqual(same.status, 403);
  assert.notEqual(same.status, 415);
});

test("pro workbook export requires session", async () => {
  const res = await api.fetch(
    new Request("https://callshearwater.windseed.app/api/export/workbook?mode=pro"),
    mockEnv,
  );
  assert.equal(res.status, 401);
});

test("sample workbook export succeeds without login", async () => {
  const res = await api.fetch(
    new Request("https://callshearwater.windseed.app/api/export/workbook?mode=sample&seats=5&numbers=3&sms=2500"),
    mockEnv,
  );
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /spreadsheetml\.sheet/);
  const buf = new Uint8Array(await res.arrayBuffer());
  assert.ok(buf.length > 3000);
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
});
