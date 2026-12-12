import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import app from "../app.js";
import User from "../models/User.js";
import Scan from "../models/Scan.js";
import Quiz from "../models/QuizResult.js";
test("End-to-end account, scan, quiz and management lifecycle", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  process.env.NODE_ENV = "test";
  const binary = resolve("../.tools/bin/mongod");
  const db = await MongoMemoryServer.create({
    binary: existsSync(binary)
      ? { systemBinary: binary, version: "8.0.12" }
      : { version: "8.0.12" },
  });
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await mongoose.connect(db.getUri());
  const a = request.agent(app),
    b = request.agent(app),
    admin = request.agent(app);
  const send = (agent, path, body = {}, method = "post") =>
    agent[method]("/api/" + path)
      .set("X-PhishGuard", "1")
      .send(body);
  const account = {
    name: "Tester",
    email: "=tester@example.org",
    password: randomUUID(),
    role: "admin",
  };
  await a.get("/api/scans").expect(401);
  await a.post("/api/auth/register").send(account).expect(403);
  const { body: u } = await send(a, "auth/register", account).expect(201);
  assert.equal(u.role, "user");
  await a.get("/api/admin/users").expect(403);
  await send(b, "auth/register", {
    ...account,
    email: "other@example.org",
  }).expect(201);
  const { body: s } = await send(a, "scan", {
    url: "http://example.com/login?token=secret#secret",
  }).expect(201);
  assert.ok(!JSON.stringify(s).includes("secret"));
  assert.equal((await Scan.findById(s._id)).riskScore, 30);
  await b.get("/api/scans/" + s._id).expect(404);
  await send(b, "scans/" + s._id, {}, "delete").expect(404);
  assert.equal(
    (await a.get("/api/dashboard/stats")).body.distribution[0].count,
    1,
  );
  assert.equal(
    (await a.get("/api/scans?q=login&risk=Suspicious")).body.total,
    1,
  );
  assert.equal((await a.get("/api/scans?q=other")).body.total, 0);
  await send(a, "quiz/results", { score: 5 }).expect(400);
  assert.equal(
    (await send(a, "quiz/results", { answers: [1, 0, 2, 1, 2] }).expect(201))
      .body.score,
    5,
  );
  await send(a, "auth/profile", { ...account, name: "Edited" }, "put").expect(
    200,
  );
  assert.equal((await a.get("/api/auth/profile")).body.name, "Edited");
  await send(a, "auth/logout").expect(200);
  await a.get("/api/scans").expect(401);
  await send(a, "auth/login", account).expect(200);
  const old = (await send(request(app), "auth/login", account)).headers[
    "set-cookie"
  ][0].split(";")[0];
  const password = randomUUID();
  await send(
    a,
    "auth/change-password",
    { currentPassword: account.password, password },
    "put",
  ).expect(200);
  await request(app).get("/api/scans").set("Cookie", old).expect(401);
  await send(a, "auth/login", { ...account, password }).expect(200);
  const root = await User.findOneAndUpdate(
    { email: "other@example.org" },
    { role: "admin" },
  );
  await send(admin, "auth/login", { ...account, email: root.email }).expect(
    200,
  );
  await send(admin, "admin/users/" + root.id, {}, "delete").expect(404);
  const csv = (await admin.get("/api/admin/scans?export=csv").expect(200)).text;
  assert.ok(csv.includes("'=tester") && !csv.includes("secret"));
  assert.equal((await admin.get("/api/admin/users")).body[0].scans, 1);
  await admin.get("/api/admin/stats").expect(200);
  await admin.get("/api/admin/scans/" + s._id).expect(200);
  await send(admin, "admin/scans/" + s._id, {}, "delete").expect(200);
  await send(a, "scan", { url: "https://example.org" }).expect(201);
  for (let n = 0; n < 10; n++)
    await send(a, "scan", { url: "http://example.com/verify/" + n }).expect(
      201,
    );
  const first = (await a.get("/api/scans?sort=score")).body;
  assert.equal(first.items.length, 10);
  assert.equal(first.items[0].riskScore, 30);
  assert.equal(
    (await a.get("/api/scans?page=2&sort=score")).body.items[0].riskScore,
    0,
  );
  await send(a, "scans/" + first.items[0]._id, {}, "delete").expect(200);
  await send(
    admin,
    "admin/users/" + root.id + "/status",
    { isActive: false },
    "patch",
  ).expect(404);
  for (const isActive of [false, true]) {
    await send(
      admin,
      "admin/users/" + u._id + "/status",
      { isActive },
      "patch",
    ).expect(200);
    await a.get("/api/scans").expect(401);
  }
  await send(admin, "admin/users/" + u._id, {}, "delete").expect(200);
  assert.equal(
    (await Scan.countDocuments()) + (await Quiz.countDocuments()),
    0,
  );
});
