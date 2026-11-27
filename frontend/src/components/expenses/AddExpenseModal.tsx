import { useState } from 'react';
import { useCreateExpense } from '../../hooks/useExpenses';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Health & Fitness', 'Utilities', 'Education', 'Travel',
  'Personal Care', 'Snacks', 'Groceries', 'Other',
];

export function AddExpenseModal({ isOpen, onClose }: Props) {
  const [form, setForm] = useState({
    category: 'Food & Dining',
    amountRupees: '',
    spentOn: new Date().toISOString().split('T')[0],
    note: '',
  });
  const [error, setError] = useState('');
  const createExpense = useCreateExpense();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const amount = parseFloat(form.amountRupees);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      await createExpense.mutateAsync({
        category: form.category,
        amountRupees: amount,
        spentOn: form.spentOn,
        note: form.note || undefined,
      });
      setForm({ category: 'Food & Dining', amountRupees: '', spentOn: new Date().toISOString().split('T')[0], note: '' });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add expense');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 animate-fade-in"
        style={{ background: '#16161f', border: '1px solid #2a2a3a' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold" style={{ color: '#f1f1f8' }}>Add Expense</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: '#5a5a7a' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#1e1e2a'; e.currentTarget.style.color = '#9898b3'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#5a5a7a'; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>
              Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: '#6b6b8a' }}>₹</span>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="150.00"
                value={form.amountRupees}
                onChange={(e) => setForm((f) => ({ ...f, amountRupees: e.target.value }))}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm"
                style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8' }}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Category</label>
            <select
              id="expense-category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8' }}
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Date</label>
            <input
              id="expense-date"
              type="date"
              value={form.spentOn}
              onChange={(e) => setForm((f) => ({ ...f, spentOn: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8', colorScheme: 'dark' }}
              required
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Note (optional)</label>
            <input
              id="expense-note"
              type="text"
              placeholder="e.g. Lunch at Saravana Bhavan"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8' }}
            />
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{ background: '#1e1e2a', color: '#9898b3', border: '1px solid #2a2a3a' }}
            >
              Cancel
            </button>
            <button
              id="add-expense-submit"
              type="submit"
              disabled={createExpense.isPending}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: createExpense.isPending ? '#3a3a5a' : 'linear-gradient(135deg, #4f52c8, #6366f1)',
                color: 'white',
                cursor: createExpense.isPending ? 'not-allowed' : 'pointer',
              }}
            >
              {createExpense.isPending ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
