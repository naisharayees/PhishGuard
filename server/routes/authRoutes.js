import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import auth from "../middleware/authMiddleware.js";
import * as c from "../controllers/authController.js";
const limit = rateLimit({
  windowMs: 900000,
  limit: 25,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});
export default Router()
  .post("/register", limit, c.register)
  .post("/login", limit, c.login)
  .post("/logout", auth, c.logout)
  .get("/profile", auth, c.profile)
  .put("/profile", auth, c.edit)
  .put("/change-password", limit, auth, c.change);
