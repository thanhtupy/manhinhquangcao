import { create } from 'zustand';
import api from '../lib/api';

const useCampaignStore = create((set) => ({
    campaigns: [],
    currentCampaign: null,
    isLoading: false,
    error: null,

    fetchCampaigns: async () => {
        set({ isLoading: true });
        try {
            const res = await api.get('/campaigns');
            set({ campaigns: res.data, isLoading: false });
        } catch (err) {
            set({ isLoading: false, error: 'Failed' });
        }
    },

    createCampaign: async (name) => {
        try {
            const res = await api.post('/campaigns', { name });
            set(state => ({ campaigns: [res.data, ...state.campaigns] }));
            return res.data;
        } catch (err) {
            return null;
        }
    },

    fetchCampaignDetails: async (id) => {
        set({ isLoading: true });
        try {
            const res = await api.get(`/campaigns/${id}`);
            set({ currentCampaign: res.data, isLoading: false });
        } catch (err) {
            set({ isLoading: false, error: 'Failed' });
        }
    },

    addItem: async (campaignId, data) => {
        try {
            const res = await api.post(`/campaigns/${campaignId}/items`, data);
            set(state => {
                if (!state.currentCampaign) return state;
                return {
                    currentCampaign: {
                        ...state.currentCampaign,
                        items: [...state.currentCampaign.items, { ...res.data, ...data.productDetail }] // Optimistic or weak merge
                    }
                };
            });
            return true;
        } catch (err) { return false; }
    },

    removeItem: async (itemId) => {
        // Optimistic remove
        set(state => {
            if (!state.currentCampaign) return state;
            return {
                currentCampaign: {
                    ...state.currentCampaign,
                    items: state.currentCampaign.items.filter(i => i.id !== itemId)
                }
            }
        });
        await api.delete(`/campaigns/items/${itemId}`);
    }
}));

export default useCampaignStore;
