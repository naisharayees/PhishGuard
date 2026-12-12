import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { check } from "./errorMiddleware.js";
export default async function auth(req, res, next) {
  let token;
  try {
    token = jwt.verify(req.cookies.session, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {}
  check(token, "Sign in to continue.", 401);
  req.user = await User.findById(token.sub).select("+version");
  check(
    req.user?.isActive && token.v === req.user.version,
    "Session expired or account inactive.",
    401,
  );
  next();
}
