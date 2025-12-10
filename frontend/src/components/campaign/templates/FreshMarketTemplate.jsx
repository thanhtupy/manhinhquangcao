import { Tag } from 'lucide-react';

// Reusable Spec Row
const SpecRow = ({ label, value }) => {
    if (!value) return null;
    return (
        <div className="flex justify-between border-b border-gray-200 pb-1">
            <span>{label}:</span>
            <span className="text-black">{value}</span>
        </div>
    );
};

const FreshMarketTemplate = ({ data, formatPrice }) => {
    const { product_name, product_image, brand, unit, origin, sku, displayPrice, displaySalePrice } = data;

    return (
        <div className="w-full h-full bg-white flex relative overflow-hidden font-sans">
            {/* Left: Hero Image (65%) */}
            <div className="w-[65%] h-full relative bg-gray-50">
                {product_image ? (
                    <img src={product_image} alt={product_name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-green-50 text-green-200 font-bold text-4xl">
                        NO IMAGE
                    </div>
                )}
                <span className="absolute top-6 left-6 bg-red-600 text-white px-4 py-2 font-bold uppercase tracking-wider text-sm rounded shadow-lg">
                    Khuyến Mãi
                </span>
            </div>

            {/* Right: Info (35%) */}
            <div className="w-[35%] h-full flex flex-col bg-[#f8f9fa] border-l border-gray-100 z-10">
                <div className="flex-1 p-8 flex flex-col justify-center">
                    {/* Brand */}
                    {brand && (
                        <div className="text-gray-400 font-bold tracking-widest uppercase mb-2 text-xs flex items-center gap-2">
                            <Tag size={12} /> {brand}
                        </div>
                    )}

                    {/* Product Name */}
                    <h1 className="text-4xl font-extrabold text-[#2e7d32] mb-6 leading-tight">
                        {product_name}
                    </h1>

                    {/* Specs */}
                    <div className="space-y-2 mb-8 text-gray-600 font-medium text-sm">
                        <SpecRow label="Xuất xứ" value={origin} />
                        <SpecRow label="Đơn vị" value={unit} />
                    </div>

                    {/* Price Block */}
                    <div className="mt-auto">
                        <div className="text-gray-400 line-through text-lg font-medium text-right mb-1">
                            Giá gốc: {formatPrice(displayPrice)}
                        </div>
                        <div className="bg-red-600 text-white p-4 rounded-xl text-center shadow-lg scale-105">
                            <div className="text-xs uppercase opacity-80 mb-1">Giá sốc hôm nay</div>
                            <div className="text-4xl font-black tracking-tighter">
                                {formatPrice(displaySalePrice)}
                            </div>
                        </div>
                        {sku && (
                            <div className="text-center mt-3 text-xs text-gray-400 font-mono">
                                SKU: {sku}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-[#2e7d32] text-white py-3 text-center text-sm font-bold uppercase tracking-widest">
                    TƯƠI NGON MỖI NGÀY - FREESHIP TẬN TAY
                </div>
            </div>
        </div>
    );
};

export default FreshMarketTemplate;
