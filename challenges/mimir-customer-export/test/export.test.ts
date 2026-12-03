import { test } from "node:test";
import assert from "node:assert/strict";
import { exportCustomers } from "../src/export.ts";
import { MemoryCustomerRepo } from "../src/repo.ts";
import { makeCustomers } from "../src/seed.ts";

const idsIn = (csv: string) => csv.split("\n").slice(1).map((line) => Number(line.split(",")[0]));
const exportN = (n: number, pageSize: number) => exportCustomers(new MemoryCustomerRepo(makeCustomers(n)), pageSize);

test("exports every customer when there are several pages", async () => {
  assert.equal(idsIn(await exportN(25, 10)).length, 25);
});

test("exports every customer when the count is an exact multiple of the page size", async () => {
  assert.equal(idsIn(await exportN(20, 10)).length, 20);
});

test("a single short page is still exported", async () => {
  assert.deepEqual(idsIn(await exportN(3, 100)), [1, 2, 3]);
});

test("one customer produces a header and a plain row", async () => {
  assert.deepEqual((await exportN(1, 100)).split("\n"), [
    "id,email,company,plan,createdAt",
    "1,user1@example.com,Company 1,free,2025-01-01T00:00:00.000Z",
  ]);
});
