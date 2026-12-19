import { rateLimit } from "express-rate-limit";

// Protects the Gemini API key from abuse: each visitor can send a limited number of messages.
export const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: Number(process.env.CHAT_RATE_LIMIT) || 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please wait a few minutes and try again." },
});
