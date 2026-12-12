import { Router } from "express";
import { stats } from "../controllers/dashboardController.js";
export default Router().get("/stats", stats);
