import {
  createConversationService,
  getRecentConversationsRows,
} from "../service/chat.service.js";

// Express 5 forwards errors from async handlers to the error handler automatically.
export async function createConversationController(req, res) {
  const result = await createConversationService(req.sessionId, req.body?.question);
  res.status(201).json({
    success: true,
    message: "Conversation posted successfully.",
    data: result,
  });
}

export async function getConversationController(req, res) {
  const result = await getRecentConversationsRows(req.sessionId, 100);
  res.status(200).json({
    success: true,
    message: "Conversation fetched successfully.",
    data: result,
  });
}
