import { test } from "node:test";
import assert from "node:assert/strict";
import { DashboardDb } from "../src/db.ts";
import { DashboardService } from "../src/dashboard.ts";
import { renderDashboard } from "../src/render.ts";

const revenue = { id: "w1", kind: "revenue", title: "Acme MRR" } as const;
const churn = { id: "w9", kind: "churn", title: "Globex churn" } as const;

test("two tenants with the same user id get their own dashboards", async () => {
  const db = new DashboardDb();
  await db.saveWidgets("ten_acme", "u_1", [revenue]);
  await db.saveWidgets("ten_globex", "u_1", [churn]);
  const service = new DashboardService(db);
  await service.get("ten_acme", "u_1");
  assert.deepEqual((await service.get("ten_globex", "u_1")).widgets, [churn]);
});

test("saving widgets is visible on the next read", async () => {
  const db = new DashboardDb();
  await db.saveWidgets("ten_acme", "u_1", [revenue]);
  const service = new DashboardService(db);
  await service.get("ten_acme", "u_1");
  await service.updateWidgets("ten_acme", "u_1", []);
  assert.deepEqual((await service.get("ten_acme", "u_1")).widgets, []);
});

test("the announcement banner appears once, however many times the page loads", async () => {
  const db = new DashboardDb();
  await db.saveWidgets("ten_acme", "u_1", [revenue]);
  const service = new DashboardService(db);
  await renderDashboard(service, "ten_acme", "u_1", "Maintenance Sunday");
  const widgets = await renderDashboard(service, "ten_acme", "u_1", "Maintenance Sunday");
  assert.equal(widgets.filter((w) => w.kind === "banner").length, 1);
});

test("the cache saves reads for one tenant but never across tenants", async () => {
  const db = new DashboardDb();
  const service = new DashboardService(db);
  await service.get("ten_acme", "u_1");
  await service.get("ten_acme", "u_1");
  await service.get("ten_globex", "u_1");
  assert.equal(db.reads, 2);
});
