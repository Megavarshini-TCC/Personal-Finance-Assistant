import { useState } from 'react';
import { useBudgets } from '../../hooks/useBudgets';
import { BudgetCard } from './BudgetCard';
import { AddBudgetModal } from './AddBudgetModal';

export function BudgetsPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const { data, isLoading } = useBudgets(selectedMonth);
  const budgets = data?.budgets ?? [];
  const overBudget = budgets.filter((b) => b.isOverBudget).length;
  const totalBudget = budgets.reduce((s, b) => s + b.amountPaise, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spentPaise, 0);

  return (
    <div className="flex flex-col h-screen flex-1 min-w-0 overflow-hidden">
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b shrink-0"
        style={{ borderColor: '#1e1e2a', background: '#0a0a0f' }}
      >
        <div>
          <h1 className="text-base font-semibold" style={{ color: '#f1f1f8' }}>Budgets</h1>
          <p className="text-xs" style={{ color: '#5a5a7a' }}>Manage your monthly limits</p>
        </div>
        <button
          id="add-budget-btn"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'linear-gradient(135deg, #4f52c8, #6366f1)', color: 'white' }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Set Budget
        </button>
      </header>

      {/* Summary bar */}
      <div
        className="flex items-center gap-6 px-6 py-4 border-b shrink-0"
        style={{ borderColor: '#1e1e2a', background: '#111118' }}
      >
        <div className="flex items-center gap-2">
          <label className="text-xs" style={{ color: '#5a5a7a' }}>Month</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs"
            style={{ background: '#16161f', border: '1px solid #2a2a3a', color: '#d1d1e8', colorScheme: 'dark' }}
          />
        </div>

        <div className="h-5 w-px" style={{ background: '#1e1e2a' }} />

        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs" style={{ color: '#5a5a7a' }}>Total Budget</p>
            <p className="text-lg font-bold" style={{ color: '#f1f1f8' }}>₹{(totalBudget / 100).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#5a5a7a' }}>Total Spent</p>
            <p className="text-lg font-bold" style={{ color: '#f1f1f8' }}>₹{(totalSpent / 100).toFixed(2)}</p>
          </div>
          {overBudget > 0 && (
            <div>
              <p className="text-xs" style={{ color: '#5a5a7a' }}>Over Budget</p>
              <p className="text-lg font-bold" style={{ color: '#f87171' }}>{overBudget}</p>
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl shimmer" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: '#16161f', border: '1px solid #1e1e2a' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#3a3a5a" strokeWidth={1.5} className="w-10 h-10 mb-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-sm" style={{ color: '#5a5a7a' }}>No budgets for {selectedMonth}</p>
            <p className="text-xs mt-1" style={{ color: '#3a3a5a' }}>
              Set budgets here or via chat: "Set my food budget to ₹5000"
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {budgets.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} />
            ))}
          </div>
        )}
      </div>

      <AddBudgetModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        defaultMonth={selectedMonth}
      />
    </div>
  );
}
