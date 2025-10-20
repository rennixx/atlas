import { apiClient } from './client';

export interface CreateStoryData {
  title: string;
  body: string;
  language: string;
  latitude: number;
  longitude: number;
  locationName: string;
  locationPrecision?: string;
  storyDate?: Date;
  isMemory?: boolean;
  primaryMedia?: string;
  emotionTags: string[];
  experienceTags?: string[];
  culturalTags?: string[];
  visibility?: string;
  contentWarning?: boolean;
}

export interface StoryFilters {
  latitude?: number;
  longitude?: number;
  radius?: number;
  emotionTags?: string[];
  experienceTags?: string[];
  language?: string;
  hasMedia?: boolean;
  page?: number;
  limit?: number;
}

export const storyApi = {
  getStories: async (filters: StoryFilters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const response = await apiClient.get(`/stories?${params.toString()}`);
    return response.data;
  },

  getStoryById: async (id: string) => {
    const response = await apiClient.get(`/stories/${id}`);
    return response.data.data;
  },

  getNearbyStories: async (latitude: number, longitude: number, radius: number = 50) => {
    const response = await apiClient.get('/stories/nearby', {
      params: { latitude, longitude, radius },
    });
    return response.data;
  },

  getUserStories: async (userId: string, page: number = 1, limit: number = 20) => {
    const response = await apiClient.get(`/stories/user/${userId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  createStory: async (data: CreateStoryData) => {
    const response = await apiClient.post('/stories', data);
    return response.data.data;
  },

  updateStory: async (id: string, data: Partial<CreateStoryData>) => {
    const response = await apiClient.put(`/stories/${id}`, data);
    return response.data.data;
  },

  deleteStory: async (id: string) => {
    const response = await apiClient.delete(`/stories/${id}`);
    return response.data.data;
  },

  addReaction: async (storyId: string, type: string) => {
    const response = await apiClient.post(`/stories/${storyId}/reactions`, { type });
    return response.data.data;
  },

  removeReaction: async (storyId: string) => {
    const response = await apiClient.delete(`/stories/${storyId}/reactions`);
    return response.data.data;
  },

  addComment: async (storyId: string, content: string, language: string = 'en', parentCommentId?: string) => {
    const response = await apiClient.post(`/stories/${storyId}/comments`, {
      content,
      language,
      parentCommentId,
    });
    return response.data.data;
  },
};
