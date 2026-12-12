import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookies from "cookie-parser";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import auth from "./middleware/authMiddleware.js";
import { check, errorHandler } from "./middleware/errorMiddleware.js";
import accounts from "./routes/authRoutes.js";
import admin from "./routes/adminRoutes.js";
import scans from "./routes/scanRoutes.js";
import dashboard from "./routes/dashboardRoutes.js";
import quiz from "./routes/quizRoutes.js";
const app = express();
app.use(
  helmet(),
  cors({ origin: process.env.CLIENT_URL, credentials: true }),
  rateLimit({
    windowMs: 60000,
    limit: 180,
    message: { message: "Please slow down." },
  }),
  cookies(),
  express.json({ limit: "12kb" }),
);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!["GET", "HEAD"].includes(req.method)) {
    check(
      req.get("X-PhishGuard") === "1" &&
        (!req.get("origin") || req.get("origin") === process.env.CLIENT_URL),
      "Request origin rejected.",
      403,
    );
    req.body ??= {};
  }
  next();
});
app.get("/api/health", (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.use("/api/auth", accounts);
app.use("/api", auth, scans);
app.use("/api/admin", admin);
app.use("/api/dashboard", dashboard);
app.use("/api/quiz", quiz);
app.use((req, res) => res.status(404).json({ message: "Endpoint not found." }));
app.use(errorHandler);
export default app;
