import { useState, useEffect } from 'react';
import useScreenStore from '../store/useScreenStore';
import { Plus, Monitor, RefreshCw, Trash2, Wifi, WifiOff } from 'lucide-react';
import clsx from 'clsx';

const AddScreenModal = ({ isOpen, onClose }) => {
    const [name, setName] = useState('');
    const [pairingCode, setPairingCode] = useState('');
    const [location, setLocation] = useState('');
    const { addScreen, isLoading, error } = useScreenStore();

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await addScreen({ name, pairing_code: pairingCode, location });
        if (success) {
            setName('');
            setPairingCode('');
            setLocation('');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Kết nối Màn hình mới</h2>

                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Tên Màn hình</label>
                        <input
                            className="w-full border rounded p-2"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ví dụ: TV Sảnh Chính"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Mã Pairing (Trên TV)</label>
                        <input
                            className="w-full border rounded p-2 font-mono text-center tracking-widest text-lg"
                            value={pairingCode}
                            onChange={(e) => setPairingCode(e.target.value)}
                            placeholder="123456"
                            maxLength={6}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Vị trí (Mô tả)</label>
                        <input
                            className="w-full border rounded p-2"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Tầng 1, Quầy Cafe..."
                        />
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isLoading ? 'Đang kết nối...' : 'Xác nhận'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ScreenCard = ({ screen, onDelete }) => {
    const isOnline = screen.status === 'online'; // Logic này sẽ cần cải tiến bằng cách so sánh last_heartbeat

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
                <div className={clsx(
                    "p-2 rounded-lg",
                    isOnline ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"
                )}>
                    <Monitor size={24} />
                </div>
                <div className="flex gap-2">
                    <span className={clsx(
                        "text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1",
                        isOnline ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                    )}>
                        {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                        {isOnline ? 'Online' : 'Offline'}
                    </span>
                </div>
            </div>

            <h3 className="font-semibold text-lg text-gray-800">{screen.name}</h3>
            <p className="text-sm text-gray-500 mb-4 truncate">
                {screen.settings?.location || 'Chưa cập nhật vị trí'}
            </p>

            <div className="flex items-center justify-between text-sm text-gray-400 border-t pt-3 mt-1">
                <span>Code: <span className="font-mono text-gray-600">{screen.pairing_code}</span></span>
                <button
                    onClick={() => onDelete(screen.id)}
                    className="text-red-400 hover:text-red-600 p-1"
                    title="Xóa màn hình"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
};

const ScreensPage = () => {
    const { screens, fetchScreens, deleteScreen, isLoading } = useScreenStore();
    const [isModalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        fetchScreens();
    }, []);

    const handleDelete = (id) => {
        if (confirm('Bạn có chắc muốn xóa màn hình này không?')) {
            deleteScreen(id);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý Màn hình</h1>
                    <p className="text-gray-500">Danh sách các thiết bị hiển thị đang kết nối</p>
                </div>
                <button
                    onClick={() => setModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
                >
                    <Plus size={20} /> Thêm Màn hình
                </button>
            </div>

            {isLoading && screens.length === 0 ? (
                <div className="flex justify-center py-12">
                    <RefreshCw className="animate-spin text-blue-500" size={32} />
                </div>
            ) : screens.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                    <Monitor className="mx-auto text-gray-300 mb-3" size={48} />
                    <h3 className="text-lg font-medium text-gray-900">Chưa có màn hình nào</h3>
                    <p className="text-gray-500">Hãy nhấn nút "Thêm Màn hình" để bắt đầu.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {screens.map((screen) => (
                        <ScreenCard
                            key={screen.id}
                            screen={screen}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            <AddScreenModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
            />
        </div>
    );
};

export default ScreensPage;
