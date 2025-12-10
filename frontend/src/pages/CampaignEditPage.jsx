import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useCampaignStore from '../store/useCampaignStore';
import ProductPicker from '../components/campaign/ProductPicker';
import TVPreview, { TEMPLATES } from '../components/campaign/TVPreview';
import { ArrowLeft, Play, Trash2, Clock, MonitorPlay, Plus } from 'lucide-react';
import clsx from 'clsx';

const CampaignEditPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentCampaign, fetchCampaignDetails, addItem, removeItem, isLoading } = useCampaignStore();

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedTemplate, setSelectedTemplate] = useState('DEFAULT');
    const [duration, setDuration] = useState(15);
    const [salePrice, setSalePrice] = useState(''); // NEW
    const [previewItem, setPreviewItem] = useState(null);

    // Fetch campaign on load
    useEffect(() => {
        fetchCampaignDetails(id);
    }, [id]);

    // Update preview when selection changes
    useEffect(() => {
        if (selectedProduct) {
            setPreviewItem({
                ...selectedProduct,
                product_name: selectedProduct.name, // Mapping
                product_image: selectedProduct.image_url,
                template: selectedTemplate,
                price: selectedProduct.price,
                sale_price: salePrice ? Number(salePrice) : null,
                brand: selectedProduct.brand || 'No Brand',
                unit: selectedProduct.unit || 'Cái',
                origin: selectedProduct.origin || 'Việt Nam'
            });
        }
    }, [selectedProduct, selectedTemplate, salePrice]);

    const handleSelectProduct = (product) => {
        setSelectedProduct(product);
        setSalePrice(product.price || ''); // Default to base price
    }

    const handleAddToPlaylist = async () => {
        if (!selectedProduct) return;

        const success = await addItem(id, {
            product_id: selectedProduct.id,
            template: selectedTemplate,
            duration: duration,
            type: 'PRODUCT',
            sale_price: salePrice, // Send sale price
            // Future: start_time, end_time
            productDetail: {
                product_name: selectedProduct.name,
                sku: selectedProduct.sku,
                product_image: selectedProduct.image_url
            }
        });

        if (success) {
            // Toast success?
        }
    };

    if (!currentCampaign) return <div className="p-8">Loading...</div>;

    return (
        <div className="flex h-[calc(100vh-64px)] -m-4 md:-m-8 bg-gray-100">
            {/* Left: Product Picker */}
            <ProductPicker onSelect={handleSelectProduct} />

            {/* Center: Workspace */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Toolbar */}
                <div className="h-14 bg-white border-b flex items-center px-4 justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/campaigns')} className="p-2 hover:bg-gray-100 rounded">
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="font-bold text-gray-800">{currentCampaign.name}</h1>
                            <div className="text-xs text-green-600 flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span> Active
                            </div>
                        </div>
                    </div>

                    {selectedProduct && (
                        <div className="flex items-center gap-4 ml-auto">
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-700">Giá KM:</label>
                                <input
                                    type="number"
                                    className="w-24 border rounded px-2 py-1 text-right text-sm font-bold text-red-600"
                                    placeholder="0"
                                    value={salePrice}
                                    onChange={e => setSalePrice(e.target.value)}
                                />
                            </div>

                            <div className="h-8 w-px bg-gray-300 mx-2"></div>

                            <div className="flex gap-2 items-center text-sm">
                                <span className="text-gray-500">Mẫu:</span>
                                <select
                                    value={selectedTemplate}
                                    onChange={e => setSelectedTemplate(e.target.value)}
                                    className="border rounded p-1 font-medium text-gray-700 outline-none focus:border-blue-500 max-w-[120px]"
                                >
                                    {Object.keys(TEMPLATES).map(k => (
                                        <option key={k} value={k}>{TEMPLATES[k].name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-2 items-center text-sm">
                                <span className="text-gray-500">Giây:</span>
                                <input
                                    type="number"
                                    value={duration}
                                    onChange={e => setDuration(Number(e.target.value))}
                                    className="w-12 border rounded p-1 text-center"
                                    min={5}
                                />
                            </div>

                            <button
                                onClick={handleAddToPlaylist}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg flex items-center gap-2 font-medium shadow-sm ml-2"
                            >
                                <Plus size={18} /> Thêm
                            </button>
                        </div>
                    )}
                </div>

                {/* Design Area */}
                <div className="flex-1 p-8 overflow-y-auto flex flex-col items-center justify-center bg-gray-100">
                    {previewItem ? (
                        <div className="w-full max-w-4xl">
                            <TVPreview item={previewItem} />
                            <p className="text-center mt-4 text-gray-500 text-sm">Mô phỏng hiển thị trên TV 16:9</p>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400">
                            <MonitorPlay size={64} className="mx-auto mb-4 opacity-50" />
                            <p className="text-lg">Chọn một sản phẩm từ danh sách bên trái để bắt đầu thiết kế</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Playlist */}
            <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
                <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                        <Play size={16} className="text-blue-600" /> Playlist
                        <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full ml-auto">
                            {currentCampaign.items?.length || 0} items
                        </span>
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {currentCampaign.items?.map((item, index) => (
                        <div
                            key={item.id}
                            onClick={() => setPreviewItem(item)}
                            className={clsx(
                                "relative group p-3 rounded-lg border cursor-pointer transition-all",
                                previewItem?.id === item.id ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500" : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-gray-400 w-4">{index + 1}</span>
                                <div className="w-10 h-10 bg-gray-200 rounded overflow-hidden shrink-0">
                                    {item.product_image && <img src={item.product_image} className="w-full h-full object-cover" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium text-sm truncate">{item.product_name || 'Item'}</div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                        <Clock size={12} /> {item.custom_duration}s
                                        <span className="bg-gray-200 px-1 rounded text-[10px]">{item.template}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                                className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}

                    {currentCampaign.items?.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm italic">
                            Chưa có nội dung nào.
                        </div>
                    )}
                </div>

                <div className="p-4 border-t bg-gray-50 text-xs text-gray-500 text-center">
                    Tổng thời lượng: {currentCampaign.items?.reduce((acc, i) => acc + (i.custom_duration || 0), 0)}s
                </div>
            </div>
        </div>
    );
};

export default CampaignEditPage;
