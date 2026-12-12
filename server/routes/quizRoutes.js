import { Router } from "express";
import { questions, submit, history } from "../controllers/quizController.js";
export default Router()
  .get("/questions", questions)
  .post("/results", submit)
  .get("/results", history);
