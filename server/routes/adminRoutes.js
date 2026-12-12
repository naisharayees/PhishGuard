import { Router } from "express";
import admin from "../middleware/adminMiddleware.js";
import { users, manage } from "../controllers/adminController.js";
import { list, detail } from "../controllers/scanController.js";
import { stats } from "../controllers/dashboardController.js";
export default Router()
  .use(admin, (req, res, next) => {
    req.platform = true;
    next();
  })
  .get("/stats", stats)
  .get("/users", users)
  .get("/users/:id", users)
  .patch("/users/:id/status", manage)
  .delete("/users/:id", manage)
  .get("/scans", list)
  .get("/scans/:id", detail)
  .delete("/scans/:id", detail);
