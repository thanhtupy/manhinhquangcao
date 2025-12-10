import { create } from 'zustand';
import api from '../lib/api';

const useScreenStore = create((set, get) => ({
    screens: [],
    isLoading: false,
    error: null,

    fetchScreens: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/screens');
            set({ screens: response.data, isLoading: false });
        } catch (err) {
            set({
                isLoading: false,
                error: err.response?.data?.message || 'Failed to fetch screens'
            });
        }
    },

    addScreen: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/screens', data);
            set((state) => ({
                screens: [response.data, ...state.screens],
                isLoading: false
            }));
            return true;
        } catch (err) {
            set({
                isLoading: false,
                error: err.response?.data?.message || 'Failed to add screen'
            });
            return false;
        }
    },

    deleteScreen: async (id) => {
        // Optimistic update
        const previousScreens = get().screens;
        set((state) => ({
            screens: state.screens.filter((s) => s.id !== id)
        }));

        try {
            await api.delete(`/screens/${id}`);
        } catch (err) {
            // Revert if failed
            set({ screens: previousScreens, error: 'Failed to delete screen' });
        }
    },
}));

export default useScreenStore;
