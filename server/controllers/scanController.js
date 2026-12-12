import { once } from "node:events";
import Scan from "../models/Scan.js";
import { analyze } from "../utils/urlAnalyzer.js";
import { check } from "../middleware/errorMiddleware.js";
export function search(q = "") {
  check(typeof q === "string" && q.length <= 256);
  return new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}
export async function scan(req, res) {
  res
    .status(201)
    .json(await Scan.create({ ...analyze(req.body.url), userId: req.user.id }));
}
export function scope(req) {
  return req.platform ? {} : { userId: req.user._id };
}
export async function list(req, res) {
  const { q, risk, sort = "date", page = "1", export: csv } = req.query;
  const filter = scope(req);
  if (q) filter.url = search(q);
  if (risk) {
    check(["Low Risk", "High Risk", "Suspicious"].includes(risk));
    filter.classification = risk;
  }
  check(
    ["score", "date"].includes(sort) &&
      typeof page === "string" &&
      /^[1-9]\d{0,5}$/.test(page),
  );
  const query = Scan.find(filter)
    .select("url classification scannedAt riskScore userId")
    .sort(
      sort === "score"
        ? { riskScore: -1, _id: -1 }
        : { scannedAt: -1, _id: -1 },
    );
  if (req.platform) query.populate("userId", "email");
  if (csv === "csv") {
    res.attachment("scans.csv").type("text/csv");
    res.write("URL,Score,Risk,Date" + (req.platform ? ",User" : "") + "\r\n");
    for await (const s of query.cursor()) {
      const fields = [
        s.url,
        s.riskScore,
        s.classification,
        s.scannedAt.toISOString(),
      ];
      if (req.platform) fields.push(s.userId?.email || "");
      if (res.destroyed) break;
      if (
        !res.write(
          fields
            .map(
              (field) =>
                '"' +
                String(field)
                  .replace(/^[\s\x00-\x1f]*[=+@\-\t\r]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(",") + "\r\n",
        )
      )
        await once(res, "drain", { signal: AbortSignal.timeout(15000) });
    }
    return res.end();
  }
  const [items, total] = await Promise.all([
    query.skip((page - 1) * 10).limit(10),
    Scan.countDocuments(filter),
  ]);
  res.json({ items, total });
}
export async function detail(req, res) {
  const filter = { ...scope(req), _id: req.params.id };
  const record =
    req.method === "DELETE"
      ? await Scan.findOneAndDelete(filter)
      : await Scan.findOne(filter);
  check(record, "Scan not found.", 404);
  res.json(record);
}
