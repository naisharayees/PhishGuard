import mongoose from "mongoose";
import connect from "../config/db.js";
import User from "../models/User.js";
import Scan from "../models/Scan.js";
import Quiz from "../models/QuizResult.js";
import { identity, hash } from "../controllers/authController.js";
import { analyze } from "../utils/urlAnalyzer.js";
const env = process.env;
async function account(name, email, password, role) {
  const info = identity({ name, email });
  const passwordHash = await hash(password);
  const existing = await User.findOne({ email: info.email }).select(
    "+passwordHash",
  );
  if (existing) {
    const { default: bcrypt } = await import("bcrypt");
    if (
      existing.role !== role ||
      !(await bcrypt.compare(password, existing.passwordHash))
    )
      throw Error("Existing account does not match seed configuration.");
    return existing;
  }
  return User.create({ ...info, passwordHash, role });
}
try {
  await connect();
  await account(env.ADMIN_NAME, env.ADMIN_EMAIL, env.ADMIN_PASSWORD, "admin");
  const user = await account(
    "Alex Morgan",
    env.DEMO_USER_EMAIL,
    env.DEMO_USER_PASSWORD,
    "user",
  );
  const userId = user.id;
  const examples = [
    "https://example.com/guide",
    "http://verify.example.org/login",
    "http://paypal-urgent.example.com/verify",
    "https://example.org/docs",
    "https://example.com/news",
    "http://example.net/password",
    "https://example.net/",
    "http://google-login.example.org/urgent",
    "https://example.com/help",
  ];
  for (const [i, raw] of examples.entries()) {
    const record = analyze(raw);
    await Scan.updateOne(
      { userId, url: record.url },
      {
        $setOnInsert: {
          ...record,
          userId,
          scannedAt: new Date(
            Date.now() - [0, 0, 0, 1, 2, 2, 4, 5, 6][i] * 86400000 - i * 60000,
          ),
        },
      },
      { upsert: true },
    );
  }
  await Quiz.updateOne(
    { userId },
    { $setOnInsert: { userId, score: 4, totalQuestions: 5 } },
    { upsert: true },
  );
  console.log("Demo and administrator ready.");
} finally {
  await mongoose.disconnect();
}
