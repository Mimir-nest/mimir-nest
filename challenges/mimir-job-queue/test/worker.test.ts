import { test } from "node:test";
import assert from "node:assert/strict";
import { makeHandlers } from "../src/handlers.ts";
import { JobStore } from "../src/store.ts";
import { Worker } from "../src/worker.ts";

const quiet = { info() {}, warn() {}, error() {} };
const tick = () => new Promise((resolve) => setTimeout(resolve, 2));

test("a failing handler leaves the job pending for a retry", async () => {
  const store = new JobStore();
  const job = await store.enqueue("payout", {});
  const handlers = { payout: async () => { await tick(); throw new Error("processor timeout"); } };
  await new Worker(store, handlers, { id: "w1", clock: () => 0, logger: quiet }).tick();
  assert.equal((await store.get(job.id))?.status, "pending");
});

test("a rejected payout transfer is retried after one second", async () => {
  const store = new JobStore();
  const handlers = makeHandlers({ transfer: async () => { await tick(); throw new Error("503"); } });
  const job = await store.enqueue("payout.send", { payoutId: "po_1", accountId: "acct_9", amountCents: 1250 });
  await new Worker(store, handlers, { id: "w1", clock: () => 10_000, logger: quiet }).tick();
  const after = await store.get(job.id);
  assert.equal(after?.status, "pending");
  assert.equal(after?.runAt, 11_000);
});

test("a job with no handler is dead-lettered", async () => {
  const store = new JobStore();
  const job = await store.enqueue("payout.sned", {});
  await new Worker(store, {}, { id: "w1", clock: () => 0, logger: quiet }).tick();
  assert.equal((await store.get(job.id))?.status, "dead");
});

test("two workers never run the same job", async () => {
  const store = new JobStore();
  const runs = new Map<number, number>();
  const handlers = { payout: async (n: number) => { runs.set(n, (runs.get(n) ?? 0) + 1); await tick(); } };
  for (let i = 0; i < 4; i++) await store.enqueue("payout", i);
  const a = new Worker(store, handlers, { id: "a", clock: () => 0, logger: quiet });
  const b = new Worker(store, handlers, { id: "b", clock: () => 0, logger: quiet });
  await Promise.all([a.drain(), b.drain()]);
  assert.deepEqual([...runs.values()].filter((count) => count > 1), []);
});
