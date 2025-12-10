import { useState, useEffect } from 'react';
import useProductStore from '../../store/useProductStore';
import { Search, Plus } from 'lucide-react';

const ProductPicker = ({ onSelect }) => {
    const { products, fetchProducts, isLoading } = useProductStore();
    const [term, setTerm] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(term.toLowerCase()) ||
        p.sku.toLowerCase().includes(term.toLowerCase())
    );

    return (
        <div className="bg-white border-r border-gray-200 w-80 flex flex-col h-full">
            <div className="p-4 border-b">
                <h3 className="font-bold text-gray-700 mb-2">Chọn Sản Phẩm</h3>
                <div className="relative">
                    <Search className="absolute left-2 top-2.5 text-gray-400" size={16} />
                    <input
                        className="w-full pl-8 pr-2 py-2 border rounded bg-gray-50 text-sm"
                        placeholder="Tìm tên hoặc SKU..."
                        value={term}
                        onChange={e => setTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {filtered.map(p => (
                    <div key={p.id} className="group flex gap-2 p-2 border rounded hover:bg-blue-50 cursor-pointer transition-colors relative">
                        <div className="w-12 h-12 bg-gray-200 rounded shrink-0 overflow-hidden">
                            {p.image_url && <img src={p.image_url} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{p.name}</div>
                            <div className="text-xs text-gray-500 font-mono">{p.sku}</div>
                            <div className="text-xs text-blue-600">{p.brand}</div>
                        </div>
                        <button
                            onClick={() => onSelect(p)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 text-white p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductPicker;
