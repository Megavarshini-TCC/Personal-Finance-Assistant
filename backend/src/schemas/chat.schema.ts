import { z } from 'zod';

export const sendMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(2000),
  conversationId: z.number().int().positive().optional(),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
