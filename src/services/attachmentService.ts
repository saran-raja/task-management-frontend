import { api } from './api';

export const attachmentService = {
  getTaskAttachments: async (taskId: string) => {
    const response = await api.get(`/api/tasks/${taskId}/attachments`);
    return response.data;
  },
  
  uploadAttachments: async (taskId: string, formData: FormData) => {
    const response = await api.post(
      `/api/tasks/${taskId}/attachments`, 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
  
  deleteAttachment: async (attachmentId: string) => {
    await api.delete(`/api/attachments/${attachmentId}`);
  },
  
  downloadAttachment: async (attachmentId: string) => {
    const response = await api.get(`/api/attachments/${attachmentId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }
};
