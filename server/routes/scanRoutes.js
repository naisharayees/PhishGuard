import { Router } from "express";
import { scan, list, detail } from "../controllers/scanController.js";
export default Router()
  .post("/scan", scan)
  .get("/scans", list)
  .get("/scans/:id", detail)
  .delete("/scans/:id", detail);
