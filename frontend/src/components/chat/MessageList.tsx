import { useEffect, useRef } from 'react';
import type { UiMessage } from '../../types';
import { MessageBubble } from './MessageBubble';

interface Props {
  messages: UiMessage[];
}

export function MessageList({ messages }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-12">
        {/* Hero icon */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2))', border: '1px solid rgba(99,102,241,0.3)' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth={1.5} className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold" style={{ color: '#f1f1f8' }}>
            Your Finance Assistant
          </h2>
          <p className="text-sm max-w-sm" style={{ color: '#6b6b8a' }}>
            Chat naturally to track expenses, manage budgets, and get spending insights.
          </p>
        </div>

        {/* Example prompts */}
        <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
          {[
            '💸 "I spent ₹150 on snacks today"',
            '📊 "How much did I spend this month?"',
            '🎯 "Set my food budget to ₹5000"',
            '📋 "Show my expenses from this week"',
          ].map((prompt) => (
            <div
              key={prompt}
              className="px-4 py-2.5 rounded-xl text-sm text-left"
              style={{
                background: '#16161f',
                border: '1px solid #1e1e2a',
                color: '#6b6b8a',
              }}
            >
              {prompt}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
