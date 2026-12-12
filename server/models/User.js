import mongoose from "mongoose";
export default mongoose.model(
  "User",
  new mongoose.Schema(
    {
      name: { type: String, required: true, maxLength: 80 },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },
      passwordHash: { type: String, required: true, select: false },
      role: { type: String, enum: ["user", "admin"], default: "user" },
      isActive: { type: Boolean, default: true },
      version: { type: Number, default: 0, select: false },
    },
    { timestamps: true },
  ),
);
