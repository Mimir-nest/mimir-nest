import { test } from "node:test";
import assert from "node:assert/strict";
import { TokenBucketLimiter } from "../src/limiter.ts";
import { MemoryStore, type BucketStore } from "../src/store.ts";

const quiet = { error() {}, warn() {}, info() {} };
const opts = { capacity: 5, refillPerSec: 1, clock: () => 0, logger: quiet };
const downStore: BucketStore = {
  get: () => Promise.reject(new Error("ETIMEDOUT")),
  set: () => Promise.reject(new Error("ETIMEDOUT")),
  transact: () => Promise.reject(new Error("ETIMEDOUT")),
};

test("a concurrent burst never exceeds capacity", async () => {
  const limiter = new TokenBucketLimiter(new MemoryStore(), opts);
  const decisions = await Promise.all(Array.from({ length: 20 }, () => limiter.take("cus_acme")));
  assert.equal(decisions.filter((d) => d.allowed).length, 5);
});

test("a burst after a refill only gets the refilled tokens", async () => {
  let now = 0;
  const limiter = new TokenBucketLimiter(new MemoryStore(), { capacity: 3, refillPerSec: 1, clock: () => now, logger: quiet });
  for (let i = 0; i < 3; i++) await limiter.take("cus_acme");
  now = 2_000;
  const decisions = await Promise.all(Array.from({ length: 6 }, () => limiter.take("cus_acme")));
  assert.equal(decisions.filter((d) => d.allowed).length, 2);
});

test("rejects traffic when the bucket store is unreachable", async () => {
  const decision = await new TokenBucketLimiter(downStore, opts).take("cus_acme");
  assert.equal(decision.allowed, false);
});

test("reports store failures to the logger", async () => {
  const errors: unknown[][] = [];
  const logger = { ...quiet, error: (...args: unknown[]) => void errors.push(args) };
  await new TokenBucketLimiter(downStore, { ...opts, logger }).take("cus_acme");
  assert.equal(errors.length, 1);
});
