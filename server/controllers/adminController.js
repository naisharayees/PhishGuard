import User from "../models/User.js";
import Scan from "../models/Scan.js";
import Quiz from "../models/QuizResult.js";
import { search } from "./scanController.js";
import { check } from "../middleware/errorMiddleware.js";
export async function users(req, res) {
  const { q, status } = req.query;
  const filter = { role: "user" };
  if (req.params.id) filter._id = req.params.id;
  if (q) filter.$or = [{ email: search(q) }, { name: search(q) }];
  if (status) {
    check(["active", "inactive"].includes(status));
    filter.isActive = status === "active";
  }
  const items = await User.find(filter).sort({ createdAt: -1 }).lean();
  const counts = await Scan.aggregate([
    { $group: { _id: "$userId", count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  for (const u of items) u.scans = map.get(String(u._id)) || 0;
  if (req.params.id) check(items.length, "User not found.", 404);
  res.json(req.params.id ? items[0] : items);
}
export async function manage(req, res) {
  const filter = { _id: req.params.id, role: "user" };
  const remove = req.method === "DELETE";
  const isActive = remove ? false : req.body.isActive;
  check(typeof isActive === "boolean");
  const u = await User.findOneAndUpdate(
    filter,
    { $set: { isActive }, $inc: { version: 1 } },
    { returnDocument: "after" },
  );
  check(u, "Normal user not found.", 404);
  if (remove) {
    await Promise.all([
      Scan.deleteMany({ userId: u.id }),
      Quiz.deleteMany({ userId: u.id }),
    ]);
    await User.deleteOne(filter);
  }
  res.json({ message: remove ? "User deleted." : "Status updated." });
}
