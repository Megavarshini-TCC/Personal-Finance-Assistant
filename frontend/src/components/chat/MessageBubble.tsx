import type { UiMessage } from '../../types';

interface Props {
  message: UiMessage;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  );
}

function ToolBadge({ tool }: { tool: string }) {
  const labels: Record<string, string> = {
    add_expense: '💰 Logged expense',
    list_expenses: '📋 Fetched expenses',
    get_spending_summary: '📊 Analyzed spending',
    add_budget: '🎯 Set budget',
    list_budgets: '📋 Listed budgets',
    get_budget_status: '📊 Checked budget',
  };
  return (
    <span
      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
      style={{
        background: 'rgba(99, 102, 241, 0.12)',
        color: '#818cf8',
        border: '1px solid rgba(99, 102, 241, 0.2)',
      }}
    >
      {labels[tool] ?? tool}
    </span>
  );
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  if (message.isTyping) {
    return (
      <div className="flex items-start gap-3 animate-fade-in">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold"
          style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)', color: 'white' }}
        >
          AI
        </div>
        <div
          className="px-4 py-3 rounded-2xl rounded-tl-sm"
          style={{ background: '#16161f', border: '1px solid #1e1e2a' }}
        >
          <TypingIndicator />
        </div>
      </div>
    );
  }

  if (isUser) {
    return (
      <div className="flex items-start gap-3 flex-row-reverse animate-fade-in">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold"
          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white' }}
        >
          U
        </div>
        <div
          className="max-w-[75%] px-4 py-3 rounded-2xl rounded-tr-sm"
          style={{
            background: 'linear-gradient(135deg, #4f52c8, #6366f1)',
            color: 'white',
          }}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold"
        style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)', color: 'white' }}
      >
        AI
      </div>
      <div className="max-w-[75%] flex flex-col gap-2">
        {message.toolsUsed && message.toolsUsed.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {[...new Set(message.toolsUsed)].map((tool) => (
              <ToolBadge key={tool} tool={tool} />
            ))}
          </div>
        )}
        <div
          className="px-4 py-3 rounded-2xl rounded-tl-sm"
          style={{ background: '#16161f', border: '1px solid #1e1e2a', color: '#d1d1e8' }}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
        <p className="text-xs pl-1" style={{ color: '#3a3a5a' }}>
          {message.createdAt.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  );
}
