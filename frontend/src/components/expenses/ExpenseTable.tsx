import { useState } from 'react';
import type { Expense } from '../../types';
import { useDeleteExpense } from '../../hooks/useExpenses';

interface Props {
  expenses: Expense[];
  isLoading: boolean;
}

const CATEGORIES = [
  'All', 'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Health & Fitness', 'Utilities', 'Education', 'Travel', 'Snacks', 'Groceries', 'Other',
];

const categoryColors: Record<string, string> = {
  'Food & Dining': '#10b981',
  'Transportation': '#6366f1',
  'Shopping': '#f59e0b',
  'Entertainment': '#ec4899',
  'Health & Fitness': '#14b8a6',
  'Utilities': '#8b5cf6',
  'Education': '#3b82f6',
  'Travel': '#f97316',
  'Snacks': '#a3e635',
  'Groceries': '#06b6d4',
  'Other': '#9898b3',
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ExpenseTable({ expenses, isLoading }: Props) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const deleteExpense = useDeleteExpense();

  const filtered = filterCategory === 'All'
    ? expenses
    : expenses.filter((e) => e.category === filterCategory);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this expense?')) return;
    setDeletingId(id);
    try {
      await deleteExpense.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 rounded-xl shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
            style={{
              background: filterCategory === cat ? 'rgba(99,102,241,0.2)' : '#16161f',
              color: filterCategory === cat ? '#818cf8' : '#6b6b8a',
              border: filterCategory === cat ? '1px solid rgba(99,102,241,0.3)' : '1px solid #1e1e2a',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 rounded-2xl"
          style={{ background: '#16161f', border: '1px solid #1e1e2a' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="#3a3a5a" strokeWidth={1.5} className="w-10 h-10 mb-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
          </svg>
          <p className="text-sm" style={{ color: '#5a5a7a' }}>No expenses found</p>
          <p className="text-xs mt-1" style={{ color: '#3a3a5a' }}>Add expenses via chat or the button above</p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid #1e1e2a' }}>
          {/* Header */}
          <div
            className="grid grid-cols-12 px-4 py-3 text-xs font-medium"
            style={{ background: '#111118', color: '#5a5a7a', borderBottom: '1px solid #1e1e2a' }}
          >
            <div className="col-span-4">Description</div>
            <div className="col-span-3">Category</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-1" />
          </div>

          {/* Rows */}
          {filtered.map((expense) => (
            <div
              key={expense.id}
              className="grid grid-cols-12 px-4 py-3.5 items-center transition-colors duration-100"
              style={{
                borderBottom: '1px solid #1a1a24',
                background: '#16161f',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#1a1a26'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#16161f'; }}
            >
              <div className="col-span-4 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: '#d1d1e8' }}>
                  {expense.note || expense.category}
                </p>
              </div>

              <div className="col-span-3">
                <span
                  className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg"
                  style={{
                    background: `${categoryColors[expense.category] ?? '#9898b3'}18`,
                    color: categoryColors[expense.category] ?? '#9898b3',
                  }}
                >
                  {expense.category}
                </span>
              </div>

              <div className="col-span-2 text-xs" style={{ color: '#6b6b8a' }}>
                {formatDate(expense.spentOn)}
              </div>

              <div className="col-span-2 text-right">
                <span className="text-sm font-semibold" style={{ color: '#f1f1f8' }}>
                  {expense.formattedAmount}
                </span>
              </div>

              <div className="col-span-1 flex justify-end">
                <button
                  onClick={() => handleDelete(expense.id)}
                  disabled={deletingId === expense.id}
                  className="p-1.5 rounded-lg transition-all duration-150 opacity-0 group-hover:opacity-100"
                  style={{ color: '#5a5a7a' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#5a5a7a'; e.currentTarget.style.background = 'transparent'; }}
                  title="Delete expense"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
