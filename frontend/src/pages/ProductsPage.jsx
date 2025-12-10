import { useState, useEffect } from 'react';
import useProductStore from '../store/useProductStore';
import { Plus, Search, Pencil, Trash2, Package, Image as ImageIcon } from 'lucide-react';

const CATEGORIES = [
    { value: 'FRESH_FOOD', label: 'Thực Phẩm Tươi Sống' },
    { value: 'HOUSEHOLD', label: 'Đồ Dùng' },
    { value: 'PROCESSED_FOOD', label: 'Thực Phẩm Công Nghệ' },
    { value: 'COSMETICS', label: 'Hoá Mỹ Phẩm' },
    { value: 'CLOTHING', label: 'May Mặc' },
];

const ProductModal = ({ isOpen, onClose, productToEdit }) => {
    const [formData, setFormData] = useState({
        sku: '',
        name: '',
        category: 'FRESH_FOOD',
        origin: '',
        brand: '',
        unit: '',
        price: '', // NEW
        image_url: ''
    });

    const { addProduct, updateProduct, isLoading, error } = useProductStore();

    useEffect(() => {
        if (productToEdit) {
            setFormData(productToEdit);
        } else {
            setFormData({ sku: '', name: '', category: 'FRESH_FOOD', origin: '', brand: '', unit: '', price: '', image_url: '' });
        }
    }, [productToEdit, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        let success;
        if (productToEdit) {
            success = await updateProduct(productToEdit.id, formData);
        } else {
            success = await addProduct(formData);
        }

        if (success) onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">{productToEdit ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}</h2>
                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">SKU (Mã SP)</label>
                            <input
                                className="w-full border rounded p-2 bg-gray-50"
                                value={formData.sku}
                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                required
                                disabled={!!productToEdit} // Không cho sửa SKU
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Giá Gốc</label>
                            <input
                                type="number"
                                className="w-full border rounded p-2 text-right"
                                value={formData.price || ''}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Xuất xứ</label>
                            <input
                                className="w-full border rounded p-2"
                                value={formData.origin || ''}
                                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                                placeholder="VN"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Thương Hiệu</label>
                            <input
                                className="w-full border rounded p-2"
                                value={formData.brand || ''}
                                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                placeholder="Vinamilk"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Đơn Vị</label>
                            <input
                                className="w-full border rounded p-2"
                                value={formData.unit || ''}
                                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                placeholder="Hộp"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Tên Sản Phẩm</label>
                        <input
                            className="w-full border rounded p-2"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Ngành Hàng</label>
                        <select
                            className="w-full border rounded p-2"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            {CATEGORIES.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">URL Hình Ảnh</label>
                        <input
                            className="w-full border rounded p-2"
                            value={formData.image_url || ''}
                            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                            placeholder="https://..."
                        />
                        {formData.image_url && (
                            <img src={formData.image_url} alt="Preview" className="h-20 w-20 object-cover mt-2 rounded border" onError={(e) => e.target.style.display = 'none'} />
                        )}
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Hủy</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                            {isLoading ? 'Đang lưu...' : 'Lưu Sản Phẩm'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ProductsPage = () => {
    const { products, fetchProducts, deleteProduct, isLoading } = useProductStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProducts(searchTerm);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setModalOpen(true);
    };

    const handleDelete = (id) => {
        if (confirm('Xóa sản phẩm này?')) deleteProduct(id);
    };

    const openNewModal = () => {
        setEditingProduct(null);
        setModalOpen(true);
    }

    return (
        <div className="p-2">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Danh Mục Sản Phẩm</h1>
                    <p className="text-gray-500">Quản lý kho hàng hóa & hình ảnh</p>
                </div>
                <button onClick={openNewModal} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Plus size={20} /> Thêm Sản Phẩm
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            className="w-full pl-10 pr-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Tìm nhanh theo mã SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="px-6 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700">
                        Tìm kiếm
                    </button>
                </form>
            </div>

            {/* Product Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-medium text-gray-500">Hình ảnh</th>
                            <th className="p-4 font-medium text-gray-500">SKU</th>
                            <th className="p-4 font-medium text-gray-500">Tên Sản Phẩm</th>
                            <th className="p-4 font-medium text-gray-500 text-right">Giá Gốc</th>
                            <th className="p-4 font-medium text-gray-500">Ngành Hàng</th>
                            <th className="p-4 font-medium text-gray-500">Xuất Xứ</th>
                            <th className="p-4 font-medium text-gray-500 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr><td colSpan="7" className="p-8 text-center text-gray-500">Đang tải dữ liệu...</td></tr>
                        ) : products.length === 0 ? (
                            <tr><td colSpan="7" className="p-8 text-center text-gray-400">Không tìm thấy sản phẩm nào.</td></tr>
                        ) : (
                            products.map((p) => {
                                const categoryLabel = CATEGORIES.find(c => c.value === p.category)?.label || p.category;
                                const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
                                return (
                                    <tr key={p.id} className="hover:bg-gray-50">
                                        <td className="p-4">
                                            {p.image_url ? (
                                                <img src={p.image_url} alt={p.sku} className="w-12 h-12 rounded object-cover border" />
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-gray-400">
                                                    <ImageIcon size={20} />
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="font-mono text-sm text-blue-600 font-medium">{p.sku}</div>
                                            <div className="text-xs text-gray-400">{p.brand}</div>
                                        </td>
                                        <td className="p-4 font-medium text-gray-800">
                                            {p.name}
                                            {p.unit && <span className="ml-2 text-xs bg-gray-200 px-2 py-0.5 rounded text-gray-600">{p.unit}</span>}
                                        </td>
                                        <td className="p-4 text-right font-mono font-bold text-gray-700">
                                            {formatPrice(p.price)}
                                        </td>
                                        <td className="p-4 text-sm text-gray-600">{categoryLabel}</td>
                                        <td className="p-4 text-sm text-gray-600">{p.origin}</td>
                                        <td className="p-4 text-right space-x-2">
                                            <button onClick={() => handleEdit(p)} className="p-2 hover:bg-blue-50 text-blue-600 rounded"><Pencil size={18} /></button>
                                            <button onClick={() => handleDelete(p.id)} className="p-2 hover:bg-red-50 text-red-600 rounded"><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <ProductModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                productToEdit={editingProduct}
            />
        </div>
    );
};

export default ProductsPage;
