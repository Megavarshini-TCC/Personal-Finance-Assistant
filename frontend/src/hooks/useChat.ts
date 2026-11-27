import { useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../api/chat';
import { useChatStore } from '../store/chatStore';
import type { UiMessage } from '../types';

export function useChat() {
  const qc = useQueryClient();
  const {
    messages,
    addMessage,
    isLoading,
    setIsLoading,
    conversationId,
    setConversationId,
    inputText,
    setInputText,
  } = useChatStore();

  const sendMessage = async (text?: string) => {
    const content = (text ?? inputText).trim();
    if (!content || isLoading) return;

    setInputText('');
    setIsLoading(true);

    // Optimistic user message
    const userMsg: UiMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date(),
    };
    addMessage(userMsg);

    // Typing indicator
    const typingMsg: UiMessage = {
      id: 'typing',
      role: 'assistant',
      content: '',
      isTyping: true,
      createdAt: new Date(),
    };
    addMessage(typingMsg);

    try {
      const response = await chatApi.sendMessage(content, conversationId);

      // Update conversationId if new conversation was created
      if (!conversationId) {
        setConversationId(response.conversationId);
        qc.invalidateQueries({ queryKey: ['conversations'] });
      }

      // Replace typing indicator with real response
      const { setMessages, messages: currentMessages } = useChatStore.getState();
      const withoutTyping = currentMessages.filter((m) => m.id !== 'typing');
      const assistantMsg: UiMessage = {
        id: `assistant-${response.messageId}`,
        role: 'assistant',
        content: response.reply,
        toolsUsed: response.toolsUsed,
        createdAt: new Date(),
      };
      setMessages([...withoutTyping, assistantMsg]);

      // Invalidate data queries if tools were used
      if (response.toolsUsed.length > 0) {
        qc.invalidateQueries({ queryKey: ['expenses'] });
        qc.invalidateQueries({ queryKey: ['budgets'] });
      }
    } catch (err) {
      // Remove typing indicator and show error
      const { setMessages, messages: currentMessages } = useChatStore.getState();
      const withoutTyping = currentMessages.filter((m) => m.id !== 'typing');
      const errorMsg: UiMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `Sorry, something went wrong: ${err instanceof Error ? err.message : 'Unknown error'}. Please try again.`,
        createdAt: new Date(),
      };
      setMessages([...withoutTyping, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = () => {
    const { clearMessages, setConversationId } = useChatStore.getState();
    clearMessages();
    setConversationId(undefined);
  };

  return {
    messages,
    isLoading,
    inputText,
    setInputText,
    sendMessage,
    startNewConversation,
    conversationId,
  };
}
