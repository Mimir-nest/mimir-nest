import { test } from "node:test";
import assert from "node:assert/strict";
import { renderInvoice } from "../src/render.ts";

const lastTwo = (text: string) => text.split("\n").slice(-2).map((line) => line.slice(32).trim());

test("tax of exactly half a cent rounds up", () => {
  // $294.00 x 8.25% = $24.255 -> $24.26
  const text = renderInvoice({ lines: [{ sku: "support", quantity: 6 }], taxRatePercent: 8.25 });
  assert.deepEqual(lastTwo(text), ["$24.26", "$318.26"]);
});

test("a discounted seat adds up to the printed total", () => {
  const text = renderInvoice({ lines: [{ sku: "seat", quantity: 1 }], discountPercent: 10, taxRatePercent: 8.25 });
  assert.deepEqual(lastTwo(text), ["$1.48", "$19.47"]);
});

test("a 15% discount with tax adds up to the printed total", () => {
  const text = renderInvoice({ lines: [{ sku: "seat", quantity: 2 }], discountPercent: 15, taxRatePercent: 8.25 });
  assert.deepEqual(lastTwo(text), ["$2.80", "$36.78"]);
});

test("eight seats with discount and tax add up to the printed total", () => {
  const text = renderInvoice({ lines: [{ sku: "seat", quantity: 8 }], discountPercent: 10, taxRatePercent: 7 });
  assert.deepEqual(lastTwo(text), ["$10.08", "$154.01"]);
});
