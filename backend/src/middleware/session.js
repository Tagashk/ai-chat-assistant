// Every browser sends its own random chat id (a UUID) in the X-Session-Id header.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function requireSession(req, res, next) {
  const sessionId = req.get("X-Session-Id");
  if (!sessionId || !UUID_PATTERN.test(sessionId)) {
    return res.status(400).json({ success: false, message: "Missing or invalid session id." });
  }
  req.sessionId = sessionId.toLowerCase();
  next();
}
