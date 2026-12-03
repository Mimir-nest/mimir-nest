import { test } from "node:test";
import assert from "node:assert/strict";
import { handleWebhook, type Deps } from "../src/handler.ts";
import { buildHeader, sign } from "../src/signing.ts";

const NOW = 1_762_400_000;
const SECRET = "whsec_live_7Hk2";
const OLD_SECRET = "whsec_live_retired";
const body = JSON.stringify({ type: "invoice.paid", data: { id: "in_123" } });

const deps: Deps = { secrets: [SECRET], nowSec: () => NOW, apply() {} };
const send = (header: string) => handleWebhook({ headers: { "mimir-signature": header }, rawBody: body }, deps).status;

test("rejects a webhook with a timestamp but no signature", () => {
  assert.equal(send(`t=${NOW}`), 401);
});

test("rejects a header with an empty signature", () => {
  assert.equal(send(`t=${NOW},v1=`), 401);
});

test("rejects a replayed webhook older than five minutes", () => {
  const t = NOW - 6 * 60;
  assert.equal(send(buildHeader(t, [sign(SECRET, t, body)])), 401);
});

test("during key rotation, one matching signature is enough", () => {
  const header = buildHeader(NOW, [sign(OLD_SECRET, NOW, body), sign(SECRET, NOW, body)]);
  assert.equal(send(header), 200);
});
