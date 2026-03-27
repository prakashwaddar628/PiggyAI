import apiClient from './client';

export interface Goal {
  id: number;
  title: string;
  description: string;
  emoji: string;
  target_amount: string;
  saved_amount: string;
  daily_target: string;
  saving_mode: 'roundoff' | 'percentage' | 'fixed';
  saving_value: string;
  status: 'active' | 'completed' | 'paused';
  deadline: string | null;
  progress_percentage: number;
  remaining_amount: number;
  created_at: string;
}

export interface CreateGoalPayload {
  title: string;
  description?: string;
  emoji?: string;
  target_amount: number;
  saving_mode: string;
  saving_value: number;
  deadline?: string;
}

export const goalService = {
  async list(): Promise<Goal[]> {
    const res = await apiClient.get('/goals/');
    return res.data;
  },

  async create(payload: CreateGoalPayload): Promise<Goal> {
    const res = await apiClient.post('/goals/', payload);
    return res.data;
  },

  async get(id: number): Promise<Goal> {
    const res = await apiClient.get(`/goals/${id}/`);
    return res.data;
  },

  async save(id: number, amount: number): Promise<Goal> {
    const res = await apiClient.post(`/goals/${id}/save/`, { amount });
    return res.data;
  },

  async update(id: number, payload: Partial<CreateGoalPayload>): Promise<Goal> {
    const res = await apiClient.patch(`/goals/${id}/`, payload);
    return res.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/goals/${id}/`);
  },
};
