import { useState } from 'react';
import { useExpenses } from '../../hooks/useExpenses';
import { ExpenseTable } from './ExpenseTable';
import { AddExpenseModal } from './AddExpenseModal';

export function ExpensesPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const { data, isLoading } = useExpenses({ month: selectedMonth });

  const totalPaise = data?.expenses.reduce((sum, e) => sum + e.amountPaise, 0) ?? 0;
  const totalRupees = (totalPaise / 100).toFixed(2);

  return (
    <div className="flex flex-col h-screen flex-1 min-w-0 overflow-hidden">
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b shrink-0"
        style={{ borderColor: '#1e1e2a', background: '#0a0a0f' }}
      >
        <div>
          <h1 className="text-base font-semibold" style={{ color: '#f1f1f8' }}>Expenses</h1>
          <p className="text-xs" style={{ color: '#5a5a7a' }}>Track your spending</p>
        </div>
        <button
          id="add-expense-btn"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
          style={{ background: 'linear-gradient(135deg, #4f52c8, #6366f1)', color: 'white' }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Expense
        </button>
      </header>

      {/* Summary bar */}
      <div
        className="flex items-center gap-6 px-6 py-4 border-b shrink-0"
        style={{ borderColor: '#1e1e2a', background: '#111118' }}
      >
        {/* Month picker */}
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

        {/* Stats */}
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs" style={{ color: '#5a5a7a' }}>Total Spent</p>
            <p className="text-lg font-bold" style={{ color: '#f1f1f8' }}>₹{totalRupees}</p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#5a5a7a' }}>Transactions</p>
            <p className="text-lg font-bold" style={{ color: '#f1f1f8' }}>{data?.count ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <ExpenseTable
          expenses={data?.expenses ?? []}
          isLoading={isLoading}
        />
      </div>

      <AddExpenseModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}
