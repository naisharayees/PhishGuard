export function check(ok, message = "Invalid request", status = 400) {
  if (!ok) throw Object.assign(Error(message), { status });
}
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000)
    return res.status(409).json({ message: "Email already registered." });
  if (
    error.name === "CastError" ||
    error.name === "ValidationError" ||
    error.type === "entity.parse.failed"
  )
    return res.status(400).json({ message: "Invalid data." });
  if (error.status === 413)
    return res.status(413).json({ message: "Request too large." });
  res
    .status(error.status || 500)
    .json({
      message:
        error.status < 500 ? error.message : "Unable to complete request.",
    });
}
