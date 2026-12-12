import { check } from "./errorMiddleware.js";
export default function admin(req, res, next) {
  check(req.user.role === "admin", "Administrator access required.", 403);
  next();
}
