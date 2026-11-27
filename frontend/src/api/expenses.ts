import api from '../lib/axios';
import type { Expense, CreateExpenseDto, UpdateExpenseDto } from '../types';

export const expensesApi = {
  list: async (params?: {
    month?: string;
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ expenses: Expense[]; count: number }> => {
    const { data } = await api.get('/expenses', { params });
    return data;
  },

  create: async (dto: CreateExpenseDto): Promise<Expense> => {
    const { data } = await api.post('/expenses', dto);
    return data;
  },

  update: async (id: number, dto: UpdateExpenseDto): Promise<Expense> => {
    const { data } = await api.patch(`/expenses/${id}`, dto);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/expenses/${id}`);
  },
};
