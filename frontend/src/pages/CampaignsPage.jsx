import { useState, useEffect } from 'react';
import useCampaignStore from '../store/useCampaignStore';
import { Plus, Calendar, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CampaignsPage = () => {
    const { campaigns, fetchCampaigns, createCampaign, isLoading } = useCampaignStore();
    const [isModalOpen, setModalOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        const result = await createCampaign(newName);
        if (result) {
            setModalOpen(false);
            setNewName('');
            navigate(`/campaigns/${result.id}`); // Go to editor
        }
    };

    return (
        <div className="p-2">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Chiến Dịch Phát Sóng</h1>
                    <p className="text-gray-500">Quản lý các playlist nội dung</p>
                </div>
                <button onClick={() => setModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Plus size={20} /> Tạo Chiến Dịch Mới
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map(c => (
                    <div key={c.id}
                        onClick={() => navigate(`/campaigns/${c.id}`)}
                        className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
                                <Calendar size={24} />
                            </div>
                            <span className="text-xs font-bold px-2 py-1 bg-green-100 text-green-700 rounded-full">Active</span>
                        </div>

                        <h3 className="font-bold text-lg text-gray-800 mb-2 group-hover:text-blue-600">{c.name}</h3>
                        <p className="text-sm text-gray-500 mb-4">Ngày tạo: {new Date(c.created_at).toLocaleDateString()}</p>

                        <div className="flex items-center text-blue-500 text-sm font-medium">
                            Thiết kế nội dung <ChevronRight size={16} />
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-96">
                        <h2 className="text-xl font-bold mb-4">Tên Chiến Dịch Mới</h2>
                        <form onSubmit={handleCreate}>
                            <input
                                className="w-full border p-2 rounded mb-4"
                                autoFocus
                                placeholder="Ví dụ: Khuyến Mãi Tháng 12..."
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600">Hủy</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Tạo</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CampaignsPage;
