import { create } from 'zustand';
import type { UiMessage } from '../types';

interface ChatStore {
  // Input
  inputText: string;
  setInputText: (text: string) => void;

  // Messages (local UI state — optimistic + AI replies)
  messages: UiMessage[];
  addMessage: (msg: UiMessage) => void;
  setMessages: (msgs: UiMessage[]) => void;
  clearMessages: () => void;

  // Loading
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Current conversation
  conversationId: number | undefined;
  setConversationId: (id: number | undefined) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  inputText: '',
  setInputText: (text) => set({ inputText: text }),

  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setMessages: (msgs) => set({ messages: msgs }),
  clearMessages: () => set({ messages: [] }),

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  conversationId: undefined,
  setConversationId: (id) => set({ conversationId: id }),
}));
