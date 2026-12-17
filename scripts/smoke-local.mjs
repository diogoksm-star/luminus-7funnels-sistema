// Run only against the isolated build, with no Supabase configuration.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true, channel: process.platform === "win32" ? "msedge" : undefined });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://localhost:3107/entregas");
  assert.equal(new URL(page.url()).pathname, "/login");
  await page.locator("#username").fill("equipe");
  await page.locator("#password").fill("luminus");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL("**/entregas");
  await page.getByRole("button", { name: /Matriz 5W2H/ }).click();
  await page.getByRole("button", { name: /Quadro Kanban/ }).click();
  await page.keyboard.press("n");
  await page.locator('input[type="date"]').waitFor();
  assert.equal(await page.locator('input[type="date"]').count(), 1);
  assert.equal(await page.locator("form select").count() >= 2, true);
  assert.deepEqual(errors, []);
  console.log("Smoke passed: login gate, authenticated Kanban, matrix, new-delivery date field; no mutations sent.");
} finally {
  await browser.close();
}
