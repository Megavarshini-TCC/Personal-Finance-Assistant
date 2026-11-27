import { useState } from 'react';
import { useCreateBudget } from '../../hooks/useBudgets';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultMonth: string;
}

const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Health & Fitness', 'Utilities', 'Education', 'Travel',
  'Personal Care', 'Snacks', 'Groceries', 'Other',
];

export function AddBudgetModal({ isOpen, onClose, defaultMonth }: Props) {
  const [form, setForm] = useState({
    month: defaultMonth,
    category: 'Food & Dining',
    amountRupees: '',
  });
  const [error, setError] = useState('');
  const createBudget = useCreateBudget();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amount = parseFloat(form.amountRupees);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    try {
      await createBudget.mutateAsync({
        month: form.month,
        category: form.category,
        amountRupees: amount,
      });
      setForm({ month: defaultMonth, category: 'Food & Dining', amountRupees: '' });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set budget');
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
          <h2 className="text-base font-semibold" style={{ color: '#f1f1f8' }}>Set Budget</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: '#5a5a7a' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#1e1e2a'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Month</label>
            <input
              id="budget-month"
              type="month"
              value={form.month}
              onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8', colorScheme: 'dark' }}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Category</label>
            <select
              id="budget-category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8' }}
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#9898b3' }}>Budget Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: '#6b6b8a' }}>₹</span>
              <input
                id="budget-amount"
                type="number"
                step="0.01"
                min="1"
                placeholder="5000.00"
                value={form.amountRupees}
                onChange={(e) => setForm((f) => ({ ...f, amountRupees: e.target.value }))}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm"
                style={{ background: '#111118', border: '1px solid #2a2a3a', color: '#f1f1f8' }}
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium"
              style={{ background: '#1e1e2a', color: '#9898b3', border: '1px solid #2a2a3a' }}>
              Cancel
            </button>
            <button
              id="add-budget-submit"
              type="submit"
              disabled={createBudget.isPending}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium"
              style={{
                background: createBudget.isPending ? '#3a3a5a' : 'linear-gradient(135deg, #4f52c8, #6366f1)',
                color: 'white',
              }}
            >
              {createBudget.isPending ? 'Setting...' : 'Set Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
