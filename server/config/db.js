import "dotenv/config";
import mongoose from "mongoose";
export default async function connect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch {
    throw Error(
      "Cannot connect to MongoDB. Check MONGODB_URI and database availability.",
    );
  }
}
