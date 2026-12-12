import User from "../models/User.js";
import Scan from "../models/Scan.js";
import { scope } from "./scanController.js";
const day = 86400000;
function series(model, field, filter = {}) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 6);
  return model
    .aggregate([
      { $match: { ...filter, [field]: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { date: "$" + field, format: "%Y-%m-%d" } },
          count: { $sum: 1 },
        },
      },
    ])
    .then((rows) =>
      Array.from({ length: 7 }, (_, i) => {
        const date = new Date(+start + i * day).toISOString().slice(0, 10);
        return {
          date: date.slice(5),
          count: rows.find((r) => r._id === date)?.count || 0,
        };
      }),
    );
}
export async function stats(req, res) {
  const filter = scope(req);
  const [distribution, recent, activity] = await Promise.all([
    Scan.aggregate([
      { $match: filter },
      { $group: { _id: "$classification", count: { $sum: 1 } } },
    ]),
    Scan.find(filter)
      .sort({ scannedAt: -1 })
      .limit(5)
      .select("url riskScore classification scannedAt"),
    series(Scan, "scannedAt", filter),
  ]);
  const data = { distribution, recent, activity };
  if (req.platform) {
    const normal = { role: "user" };
    data.users = await User.countDocuments(normal);
    data.active = await User.countDocuments({ ...normal, isActive: true });
    data.latest = await User.find(normal).sort({ createdAt: -1 }).limit(5);
    data.registrations = await series(User, "createdAt", normal);
  }
  res.json(data);
}
