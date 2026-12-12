import mongoose from "mongoose";
const schema = new mongoose.Schema({
  userId: { type: mongoose.ObjectId, ref: "User", required: true },
  url: { type: String, required: true },
  riskScore: { type: Number, min: 0, max: 100, required: true },
  classification: {
    type: String,
    enum: ["Low Risk", "Suspicious", "High Risk"],
    required: true,
  },
  securityChecks: [
    {
      _id: false,
      name: String,
      passed: Boolean,
      weight: Number,
      explanation: String,
    },
  ],
  detectedThreats: [String],
  recommendations: [String],
  scannedAt: { type: Date, default: Date.now, index: true },
});
schema.index({ userId: 1, scannedAt: -1 });
export default mongoose.model("Scan", schema);
