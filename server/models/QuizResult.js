import mongoose from "mongoose";
const schema = new mongoose.Schema({
  userId: { type: mongoose.ObjectId, ref: "User", required: true },
  score: { type: Number, required: true, min: 0 },
  totalQuestions: { type: Number, required: true, min: 1 },
  completedAt: { type: Date, default: Date.now },
});
schema.index({ userId: 1, completedAt: -1 });
export default mongoose.model("QuizResult", schema);
