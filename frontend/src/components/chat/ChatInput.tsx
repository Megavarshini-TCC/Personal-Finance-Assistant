import { useRef, type KeyboardEvent } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
}

export function ChatInput({ value, onChange, onSend, isLoading }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    // Auto-resize
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div
      className="border-t px-4 py-4"
      style={{ borderColor: '#1e1e2a', background: '#0a0a0f' }}
    >
      <div
        className="flex items-end gap-3 px-4 py-3 rounded-2xl transition-all duration-150"
        style={{
          background: '#16161f',
          border: '1px solid #2a2a3a',
        }}
        onFocus={(e) => {
          if (e.currentTarget === e.target.closest('div')) return;
          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)';
        }}
      >
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={(e) => {
            e.currentTarget.closest('div')!.style.borderColor = 'rgba(99,102,241,0.5)';
          }}
          onBlur={(e) => {
            e.currentTarget.closest('div')!.style.borderColor = '#2a2a3a';
          }}
          placeholder="Ask about your finances... (Enter to send, Shift+Enter for newline)"
          rows={1}
          disabled={isLoading}
          className="flex-1 bg-transparent resize-none text-sm leading-relaxed focus:outline-none"
          style={{
            color: '#f1f1f8',
            minHeight: '24px',
            maxHeight: '160px',
          }}
        />

        <button
          id="send-message-btn"
          onClick={onSend}
          disabled={!canSend}
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150"
          style={{
            background: canSend
              ? 'linear-gradient(135deg, #4f52c8, #6366f1)'
              : '#1e1e2a',
            color: canSend ? 'white' : '#3a3a5a',
            cursor: canSend ? 'pointer' : 'not-allowed',
          }}
          title="Send message (Enter)"
        >
          {isLoading ? (
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>

      <p className="text-center text-xs mt-2" style={{ color: '#3a3a5a' }}>
        AI can make mistakes. Verify important financial data.
      </p>
    </div>
  );
}
