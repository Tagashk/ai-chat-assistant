import express from "express";
import {
  createConversationController,
  getConversationController,
} from "./controller/chat.controller.js";
import { requireSession } from "../../middleware/session.js";
import { chatLimiter } from "../../middleware/rate-limit.js";

const chatRouter = express.Router();

// /api/chat/conversations
chatRouter.post("/conversations", requireSession, chatLimiter, createConversationController);
chatRouter.get("/conversations", requireSession, getConversationController);

export default chatRouter;
