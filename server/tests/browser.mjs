import { chromium } from "playwright";
import { randomUUID } from "node:crypto";
import dotenv from "dotenv";
import { mkdirSync } from "node:fs";
mkdirSync(".tools", { recursive: true });
import assert from "node:assert/strict";
dotenv.config({ path: "server/.env" });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1360, height: 950 } });
p.setDefaultTimeout(5500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("dialog", (d) => d.accept());
const origin = "http://localhost:5173",
  visit = (path) => p.goto(origin + path, { waitUntil: "networkidle" }),
  click = (text) => p.getByText(text, { exact: true }).first().click(),
  see = (text) => p.getByText(text, { exact: true }).first().waitFor(),
  fill = (name, v) => p.locator("input[name=" + name + "]").fill(v);
async function inspect(name) {
  await p.waitForTimeout(1000);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    0,
  );
  console.log(
    name,
    p.url(),
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  );
  await p.screenshot({ path: ".tools/" + name + ".png", fullPage: true });
}
const email = "browser-" + randomUUID().slice(0, 9) + "@example.com";
try {
  await visit("/register");
  await fill("name", "Browser Test");
  await fill("email", email);
  await fill("password", randomUUID());
  await click("Create account");
  await p.getByRole("heading", { name: "Overview" }).waitFor();
  await fill("url", "http://paypal-login.example.org/verify?token=x");
  await click("Scan URL");
  await see("Scan report");
  await inspect("report");
  await click("Scan history");
  await see("View report");
  const download = p.waitForEvent("download");
  await click("Export CSV");
  assert.equal((await download).suggestedFilename(), "scans.csv");
  await click("Awareness centre");
  for (const answer of [
    "Call the number on your card",
    "Encrypted transport",
    "attacker.test",
    "Change it from a trusted device",
    "Hang up and contact support independently",
  ])
    await click(answer);
  await see("You scored 5/5");
  await click("Retry quiz");
  await click("My profile");
  await see("5/5");
  await click("Log out");
  for (const role of ["DEMO_USER", "ADMIN"]) {
    await see("Log in to PhishGuard");
    await fill("email", process.env[role + "_EMAIL"]);
    await fill("password", process.env[role + "_PASSWORD"]);
    await p.getByRole("button", { name: "Log in" }).click();
    await see("Scan activity");
    await inspect(role);
    await p.setViewportSize({ width: 375, height: 812 });
    await inspect(role + "mobile");
    for (const path of role === "ADMIN"
      ? ["/admin/users", "/admin/scans", "/admin/profile"]
      : ["/scanner", "/history", "/profile", "/awareness"]) {
      await visit(path);
      await inspect(path.split("/").pop());
    }
    await p.setViewportSize({ width: 1360, height: 950 });
    if (role === "ADMIN") {
      await click("User management");
      await p.getByPlaceholder("Search name or email").fill(email);
      await p.getByText(email, { exact: true }).waitFor();
      await p
        .locator(".entry")
        .filter({ hasText: email })
        .getByRole("button", { name: "Delete user" })
        .click();
      await see("No users found.");
    }
    await click("Log out");
  }
  assert.deepEqual(errors, []);
  console.log("SMOKE PASS");
} catch (e) {
  console.log(
    email,
    e.message,
    (await p.locator("body").innerText()).slice(0, 400),
  );
  process.exitCode = 1;
} finally {
  await b.close();
}
