import { MapPin, ShoppingBag, Tag } from 'lucide-react';

const ModernRetailTemplate = ({ data, formatPrice }) => {
    const { product_name, product_image, brand, unit, origin, sku, displayPrice, displaySalePrice } = data;

    const hasDiscount = displayPrice > displaySalePrice;
    const discountPercent = hasDiscount ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100) : 0;

    return (
        <div className="w-full h-full bg-white flex relative font-sans text-gray-800">
            {/* Left: Product Image (45%) */}
            <div className="w-[45%] h-full bg-linear-to-b from-gray-50 to-white flex items-center justify-center p-10 border-r border-gray-100">
                {product_image ? (
                    <img
                        src={product_image}
                        alt={product_name}
                        className="max-w-full max-h-full object-contain mix-blend-multiply drop-shadow-lg hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="text-gray-300 font-bold text-2xl flex flex-col items-center">
                        <ShoppingBag size={48} className="mb-2 opacity-20" />
                        <span>NO IMAGE</span>
                    </div>
                )}
            </div>

            {/* Right: Info (55%) */}
            <div className="w-[55%] h-full p-10 flex flex-col justify-center relative">
                {/* Decorative Background Icon */}
                <ShoppingBag size={120} className="absolute top-4 right-4 text-gray-100 opacity-50" />

                {/* Header: Brand & Origin */}
                <div className="flex items-center gap-3 mb-4 z-10 min-h-6">
                    {brand && (
                        <span className="px-3 py-1 bg-gray-900 text-white font-bold text-[10px] rounded-full uppercase tracking-widest shadow-sm">
                            {brand}
                        </span>
                    )}
                    {origin && (
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                            <MapPin size={10} /> {origin}
                        </span>
                    )}
                </div>

                {/* Product Name */}
                <h1 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight line-clamp-3 z-10">
                    {product_name}
                </h1>

                {/* Pricing Section */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 z-10">
                    <div className="flex items-end flex-wrap gap-3 mb-2">
                        <span className="text-5xl font-black text-red-600 tracking-tighter leading-none">
                            {formatPrice(displaySalePrice)}
                        </span>
                        {unit && (
                            <span className="text-lg text-gray-500 font-bold mb-1">/ {unit}</span>
                        )}
                    </div>

                    {hasDiscount && (
                        <div className="flex items-center gap-3">
                            <span className="text-xl text-gray-400 line-through font-medium">
                                {formatPrice(displayPrice)}
                            </span>
                            <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded">
                                -{discountPercent}%
                            </span>
                        </div>
                    )}
                </div>

                {/* Footer: SKU */}
                {sku && (
                    <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-mono z-10">
                        <div className="flex items-center gap-1">
                            <Tag size={12} /> SKU: {sku}
                        </div>
                        <span>Updated: {new Date().toLocaleDateString('vi-VN')}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ModernRetailTemplate;
