import axios from 'axios';
import { Event, CreateEventData } from '../types/event';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('authToken');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

// API methods
export const api = {
    // Auth
    auth: {
        login: (force: boolean = false) => {
            const url = force ? `${API_BASE_URL}/auth/google?prompt=consent` : `${API_BASE_URL}/auth/google`;
            window.location.href = url;
        },
        getStatus: async () => {
            const response = await apiClient.get('/auth/status');
            return response.data;
        },
        logout: async () => {
            await apiClient.post('/auth/logout');
            localStorage.removeItem('authToken');
        }
    },

    // Events
    events: {
        getAll: async (): Promise<Event[]> => {
            const response = await apiClient.get('/api/events');
            return response.data;
        },

        create: async (data: CreateEventData): Promise<Event> => {
            const response = await apiClient.post('/api/events', data);
            return response.data;
        },

        update: async (id: string, data: Partial<CreateEventData>): Promise<Event> => {
            const response = await apiClient.put(`/api/events/${id}`, data);
            return response.data;
        },

        delete: async (id: string): Promise<void> => {
            await apiClient.delete(`/api/events/${id}`);
        }
    }
};

export default apiClient;
