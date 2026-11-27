import type { Budget } from '../../types';
import { useDeleteBudget } from '../../hooks/useBudgets';

interface Props {
  budget: Budget;
}

export function BudgetCard({ budget }: Props) {
  const deleteBudget = useDeleteBudget();
  const pct = Math.min(budget.percentUsed, 100);

  const barColor =
    pct >= 100 ? '#ef4444' :
    pct >= 80 ? '#f59e0b' :
    '#10b981';

  const handleDelete = async () => {
    if (!confirm(`Delete ${budget.category} budget?`)) return;
    await deleteBudget.mutateAsync(budget.id);
  };

  return (
    <div
      className="p-5 rounded-2xl transition-all duration-150 group"
      style={{ background: '#16161f', border: '1px solid #1e1e2a' }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#2a2a3a'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1e1e2a'; }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: '#f1f1f8' }}>{budget.category}</h3>
          <p className="text-xs mt-0.5" style={{ color: '#5a5a7a' }}>{budget.month}</p>
        </div>
        <div className="flex items-center gap-2">
          {budget.isOverBudget && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              Over budget
            </span>
          )}
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
            style={{ color: '#5a5a7a' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#5a5a7a'; e.currentTarget.style.background = 'transparent'; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5" style={{ color: '#5a5a7a' }}>
          <span>Spent: {budget.formattedSpent}</span>
          <span>{budget.percentUsed}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1e1e2a' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: barColor }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl p-3" style={{ background: '#111118' }}>
          <p className="text-xs mb-0.5" style={{ color: '#5a5a7a' }}>Budget</p>
          <p className="text-sm font-semibold" style={{ color: '#f1f1f8' }}>{budget.formattedBudget}</p>
        </div>
        <div
          className="rounded-xl p-3"
          style={{
            background: budget.isOverBudget ? 'rgba(239,68,68,0.08)' : '#111118',
          }}
        >
          <p className="text-xs mb-0.5" style={{ color: '#5a5a7a' }}>Remaining</p>
          <p
            className="text-sm font-semibold"
            style={{ color: budget.isOverBudget ? '#f87171' : '#10b981' }}
          >
            {budget.isOverBudget ? `-${budget.formattedRemaining}` : budget.formattedRemaining}
          </p>
        </div>
      </div>
    </div>
  );
}
