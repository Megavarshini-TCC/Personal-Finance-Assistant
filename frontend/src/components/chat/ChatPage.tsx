import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useChat } from '../../hooks/useChat';

export function ChatPage() {
  const { messages, isLoading, inputText, setInputText, sendMessage } = useChat();

  return (
    <div className="flex flex-col h-screen flex-1 min-w-0">
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b shrink-0"
        style={{ borderColor: '#1e1e2a', background: '#0a0a0f' }}
      >
        <div>
          <h1 className="text-base font-semibold" style={{ color: '#f1f1f8' }}>
            Finance Chat
          </h1>
          <p className="text-xs" style={{ color: '#5a5a7a' }}>
            Ask me anything about your spending
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            color: '#10b981',
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" style={{ animation: 'pulse-soft 2s infinite' }} />
          AI Active
        </div>
      </header>

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Input */}
      <ChatInput
        value={inputText}
        onChange={setInputText}
        onSend={sendMessage}
        isLoading={isLoading}
      />
    </div>
  );
}
