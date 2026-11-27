import api from '../lib/axios';
import type { Budget, CreateBudgetDto } from '../types';

export const budgetsApi = {
  list: async (params?: { month?: string }): Promise<{ budgets: Budget[]; count: number }> => {
    const { data } = await api.get('/budgets', { params });
    return data;
  },

  create: async (dto: CreateBudgetDto): Promise<Budget> => {
    const { data } = await api.post('/budgets', dto);
    return data;
  },

  update: async (id: number, dto: { amountRupees: number }): Promise<Budget> => {
    const { data } = await api.patch(`/budgets/${id}`, dto);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/budgets/${id}`);
  },
};
