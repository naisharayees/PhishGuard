import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { check } from "../middleware/errorMiddleware.js";
const cookie = () => ({
  secure: process.env.NODE_ENV === "production",
  httpOnly: true,
  sameSite: "strict",
  path: "/api",
});
export function identity({ name, email }) {
  check(
    typeof name === "string" && name.trim() && name.length <= 80,
    "Enter your name (up to 80 characters).",
  );
  check(
    typeof email === "string" &&
      email.length <= 254 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    "Enter a valid email.",
  );
  return { name: name.trim(), email: email.trim().toLowerCase() };
}
export async function hash(password) {
  check(
    typeof password === "string" &&
      password.trim().length >= 8 &&
      Buffer.byteLength(password) <= 72,
    "Use at least 8 characters and at most 72 bytes.",
  );
  return bcrypt.hash(password, 12);
}
function session(res, user, status = 200) {
  const token = jwt.sign(
    { sub: String(user._id), v: user.version },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );
  res
    .cookie("session", token, { ...cookie(), maxAge: 86400000 })
    .status(status)
    .json(publicUser(user));
}
function publicUser({ _id, name, email, role, createdAt }) {
  return { _id, name, email, role, createdAt };
}
export async function register(req, res) {
  const info = identity(req.body);
  session(
    res,
    await User.create({ ...info, passwordHash: await hash(req.body.password) }),
    201,
  );
}
export async function login(req, res) {
  const { email, password } = req.body;
  check(
    typeof email === "string" &&
      typeof password === "string" &&
      Buffer.byteLength(password) <= 72,
  );
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash +version",
  );
  check(
    user?.isActive && (await bcrypt.compare(password, user.passwordHash)),
    "Invalid credentials or inactive account.",
    401,
  );
  session(res, user);
}
export async function logout(req, res) {
  await User.updateOne({ _id: req.user.id }, { $inc: { version: 1 } });
  res.clearCookie("session", cookie()).json({ message: "Signed out." });
}
export function profile(req, res) {
  res.json(publicUser(req.user));
}
export async function edit(req, res) {
  Object.assign(req.user, identity(req.body));
  await req.user.save();
  profile(req, res);
}
export async function change(req, res) {
  const { currentPassword, password } = req.body;
  const u = await User.findById(req.user.id).select("+passwordHash");
  check(
    typeof currentPassword === "string" &&
      Buffer.byteLength(currentPassword) <= 72 &&
      (await bcrypt.compare(currentPassword, u.passwordHash)),
    "Current password is incorrect.",
  );
  const result = await User.updateOne(
    { _id: u.id, version: req.user.version },
    { $set: { passwordHash: await hash(password) }, $inc: { version: 1 } },
  );
  check(result.modifiedCount, "Sign in again.", 401);
  res
    .clearCookie("session", cookie())
    .json({ message: "Password changed. Sign in again." });
}
