import apiClient from './client';

export const rewardsService = {
  async getCoinSummary() {
    const res = await apiClient.get('/rewards/coins/');
    return res.data;
  },

  async getMyRewards() {
    const res = await apiClient.get('/rewards/my/');
    return res.data;
  },

  async getChallenges() {
    const res = await apiClient.get('/rewards/challenges/');
    return res.data;
  },
};
