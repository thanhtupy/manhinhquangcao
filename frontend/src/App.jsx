import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
import LoginPage from './pages/LoginPage';
import ScreensPage from './pages/ScreensPage'; // Import
import ProductsPage from './pages/ProductsPage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignEditPage from './pages/CampaignEditPage';
import MainLayout from './components/layout/MainLayout';
import { useEffect } from 'react';
import axios from 'axios';

// Component Placeholder cho các trang chưa làm
const Placeholder = ({ title }) => (
  <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg h-96 flex items-center justify-center">
    <h2 className="text-2xl text-gray-400 font-semibold">{title} Coming Soon</h2>
  </div>
);

function App() {
  const token = useAuthStore(state => state.token);

  // Init Axios Header if token exists on reload
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Placeholder title="Dashboard" />} />
          <Route path="screens" element={<ScreensPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="campaigns/:id" element={<CampaignEditPage />} />
          <Route path="media" element={<Placeholder title="Kho Nội dung" />} />
          <Route path="reports" element={<Placeholder title="Báo cáo" />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
