import { Request, Response, NextFunction } from 'express';
import { processChat } from '../ai/chatService';
import * as conversationService from '../services/conversation.service';
import { sendMessageSchema } from '../schemas/chat.schema';
import { createError } from '../middleware/errorHandler';

export async function sendMessage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { message, conversationId } = sendMessageSchema.parse(req.body);
    const result = await processChat(req.userId, message, conversationId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getConversations(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const convList = await conversationService.listConversations(req.userId);
    res.json({ conversations: convList });
  } catch (err) {
    next(err);
  }
}

export async function getMessages(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid conversation ID', 400));

    const conv = await conversationService.getConversation(req.userId, id);
    if (!conv) return next(createError('Conversation not found', 404));

    const msgs = await conversationService.getMessages(req.userId, id, 200);
    res.json({ conversation: conv, messages: msgs });
  } catch (err) {
    next(err);
  }
}

export async function removeConversation(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid conversation ID', 400));

    const deleted = await conversationService.deleteConversation(req.userId, id);
    if (!deleted) return next(createError('Conversation not found', 404));

    res.json({ message: 'Conversation deleted', id: deleted.id });
  } catch (err) {
    next(err);
  }
}
