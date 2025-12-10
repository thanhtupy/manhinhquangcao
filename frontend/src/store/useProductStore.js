import { create } from 'zustand';
import api from '../lib/api';

const useProductStore = create((set, get) => ({
    products: [],
    isLoading: false,
    error: null,

    fetchProducts: async (sku = '') => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get(`/products${sku ? `?sku=${sku}` : ''}`);
            set({ products: response.data, isLoading: false });
        } catch (err) {
            set({
                isLoading: false,
                error: err.response?.data?.message || 'Failed to fetch products'
            });
        }
    },

    addProduct: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/products', data);
            set((state) => ({
                products: [response.data, ...state.products],
                isLoading: false
            }));
            return true;
        } catch (err) {
            set({
                isLoading: false,
                error: err.response?.data?.message || 'Failed to add product'
            });
            return false;
        }
    },

    updateProduct: async (id, data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.put(`/products/${id}`, data);
            set((state) => ({
                products: state.products.map((p) => (p.id === id ? response.data : p)),
                isLoading: false
            }));
            return true;
        } catch (err) {
            set({ isLoading: false, error: 'Failed to update product' });
            return false;
        }
    },

    deleteProduct: async (id) => {
        const previousProducts = get().products;
        set((state) => ({
            products: state.products.filter((p) => p.id !== id)
        }));

        try {
            await api.delete(`/products/${id}`);
        } catch (err) {
            set({ products: previousProducts, error: 'Failed to delete product' });
        }
    },
}));

export default useProductStore;
