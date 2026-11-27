import { db } from '../config/db';
import { conversations, messages } from '../db/schema';
import { and, eq, desc } from 'drizzle-orm';
import type { Message } from '../db/schema';

export async function createConversation(userId: number, title?: string) {
  const [conv] = await db
    .insert(conversations)
    .values({ userId, title: title ?? 'New Conversation' })
    .returning();
  return conv;
}

export async function listConversations(userId: number) {
  return db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt));
}

export async function getConversation(userId: number, conversationId: number) {
  const [conv] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      )
    );
  return conv ?? null;
}

export async function getMessages(
  userId: number,
  conversationId: number,
  limit = 50
) {
  return db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversationId),
        eq(messages.userId, userId)
      )
    )
    .orderBy(messages.createdAt)
    .limit(limit);
}

export async function addMessage(input: {
  conversationId: number;
  userId: number;
  role: string;
  content: string;
  requestId?: string;
}) {
  const [msg] = await db.insert(messages).values(input).returning();
  return msg;
}

export async function updateConversationTitle(
  userId: number,
  conversationId: number,
  title: string
) {
  const [updated] = await db
    .update(conversations)
    .set({ title, updatedAt: new Date() })
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      )
    )
    .returning();
  return updated ?? null;
}

export async function touchConversation(conversationId: number) {
  await db
    .update(conversations)
    .set({ updatedAt: new Date() })
    .where(eq(conversations.id, conversationId));
}

export async function deleteConversation(userId: number, conversationId: number) {
  const [deleted] = await db
    .delete(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      )
    )
    .returning();
  return deleted ?? null;
}

/** Build the message array for the LLM context from DB rows.
 *  Excludes 'tool' role messages — those are part of the internal loop only. */
export function buildLlmHistory(dbMessages: Message[]) {
  return dbMessages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
}
