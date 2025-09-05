import { api } from './api';

export const commentService = {
  getTaskComments: async (taskId: string) => {
    const response = await api.get(`/tasks/${taskId}/comments`);
    return response.data;
  },
  
  addComment: async (taskId: string, data: { content: string }) => {
    const response = await api.post(`/tasks/${taskId}/comments`, data);
    return response.data;
  },
  
  deleteComment: async (commentId: string) => {
    await api.delete(`/comments/${commentId}`);
  },
  
  updateComment: async (commentId: string, data: { content: string }) => {
    const response = await api.put(`/comments/${commentId}`, data);
    return response.data;
  }
};
