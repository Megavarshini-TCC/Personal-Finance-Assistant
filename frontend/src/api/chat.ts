import api from '../lib/axios';
import type { ChatMessage, Conversation, SendMessageResponse } from '../types';

export const chatApi = {
  sendMessage: async (
    message: string,
    conversationId?: number
  ): Promise<SendMessageResponse> => {
    const { data } = await api.post('/chat', { message, conversationId });
    return data;
  },

  getConversations: async (): Promise<{ conversations: Conversation[] }> => {
    const { data } = await api.get('/chat/conversations');
    return data;
  },

  getMessages: async (
    conversationId: number
  ): Promise<{ conversation: Conversation; messages: ChatMessage[] }> => {
    const { data } = await api.get(`/chat/conversations/${conversationId}/messages`);
    return data;
  },

  deleteConversation: async (conversationId: number): Promise<void> => {
    await api.delete(`/chat/conversations/${conversationId}`);
  },
};
