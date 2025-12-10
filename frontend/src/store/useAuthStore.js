import { create } from 'zustand';
import axios from 'axios';

// Configure axios base URL (optional, or rely on proxy)
// axios.defaults.baseURL = import.meta.env.VITE_API_URL || '/api';

const useAuthStore = create((set, get) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isLoading: false,
    error: null,

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axios.post('/api/auth/login', { email, password });
            const { token, ...user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Set default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            set({ user, token, isLoading: false });
            return true;
        } catch (err) {
            set({
                isLoading: false,
                error: err.response?.data?.message || 'Login failed'
            });
            return false;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        set({ user: null, token: null });
    },
}));

export default useAuthStore;
