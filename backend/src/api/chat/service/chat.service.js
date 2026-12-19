import db from "../../../../db/db.config.js";
import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_QUESTION_LENGTH = 4000;
const HISTORY_MESSAGES = 10;

const geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Free Gemini keys have daily and per-minute limits; Google answers 429 / RESOURCE_EXHAUSTED when one is used up.
const isQuotaError = (error) =>
  error?.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(error?.message || "");

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export const getRecentConversationsRows = async (sessionId, limit = 20) => {
  const parsed = Number.parseInt(limit, 10);
  const safeLimit = Number.isNaN(parsed) || parsed <= 0 ? 20 : Math.min(parsed, 200);
  const [rows] = await db.execute(
    `SELECT id, role, content, created_at FROM conversations
     WHERE session_id = ? ORDER BY id DESC LIMIT ${safeLimit}`,
    [sessionId],
  );
  return rows.reverse();
};

const generateAssistantAnswer = async ({ historyRows, question }) => {
  // Gemini expects the history to start with a user message.
  const firstUser = historyRows.findIndex((row) => row.role === "user");
  const history = (firstUser === -1 ? [] : historyRows.slice(firstUser)).map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [{ text: row.content }],
  }));

  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {
      maxOutputTokens: 1000,
      systemInstruction: "You are a helpful assistant. Format answers with Markdown when it helps.",
    },
    history,
  });
  let result;
  try {
    result = await chat.sendMessage({ message: question });
  } catch (error) {
    console.error("Gemini request failed:", error.message);
    if (isQuotaError(error)) {
      throw httpError(429, "The AI has reached its free usage limit for now. Please try again later.");
    }
    throw httpError(502, "The AI could not answer right now. Please try again.");
  }

  if (!result.text) {
    throw httpError(502, "The AI did not return an answer. Please try again.");
  }
  return {
    text: result.text,
    totalTokens: result.usageMetadata?.totalTokenCount ?? 0,
  };
};

const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    "SELECT id, role, content, token_count, created_at FROM conversations WHERE id = ? LIMIT 1",
    [messageId],
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: rows[0].token_count,
    createdAt: rows[0].created_at,
  };
};

export async function createConversationService(sessionId, question) {
  if (typeof question !== "string" || !question.trim()) {
    throw httpError(400, "Question is required.");
  }
  const cleanQuestion = question.trim();
  if (cleanQuestion.length > MAX_QUESTION_LENGTH) {
    throw httpError(400, `Question is too long (max ${MAX_QUESTION_LENGTH} characters).`);
  }

  const historyRows = await getRecentConversationsRows(sessionId, HISTORY_MESSAGES);

  // Ask Gemini first, so a failed answer doesn't leave an unanswered question in the database.
  const { text, totalTokens } = await generateAssistantAnswer({ historyRows, question: cleanQuestion });

  const [userResult] = await db.execute(
    "INSERT INTO conversations (session_id, role, content) VALUES (?, 'user', ?)",
    [sessionId, cleanQuestion],
  );
  const [assistantResult] = await db.execute(
    "INSERT INTO conversations (session_id, role, content, token_count) VALUES (?, 'assistant', ?, ?)",
    [sessionId, text, totalTokens],
  );

  return {
    userConversation: await getMessageById(userResult.insertId),
    assistantConversation: await getMessageById(assistantResult.insertId),
  };
}
