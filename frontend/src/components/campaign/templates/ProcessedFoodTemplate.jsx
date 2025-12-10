import { Utensils, Zap } from 'lucide-react';

// Reusable Spec Row Component
const SpecRow = ({ label, value, highlight = false }) => {
    if (!value) return null;
    return (
        <div className="flex items-center gap-3">
            <span className="text-white/60 text-xs uppercase tracking-wider w-20 shrink-0 text-right">
                {label}:
            </span>
            <span className={`truncate ${highlight ? 'font-bold text-yellow-300 text-lg leading-tight line-clamp-2' : ''}`}>
                {value}
            </span>
        </div>
    );
};

const ProcessedFoodTemplate = ({ data, formatPrice }) => {
    const {
        product_name,
        product_image,
        brand,
        origin,
        displayPrice,
        displaySalePrice,
        category
    } = data;

    return (
        <div className="w-full h-full bg-[#3FB95D] relative overflow-hidden font-sans text-white">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
                <Utensils className="absolute top-10 left-10" size={64} />
                <Utensils className="absolute bottom-10 right-20" size={96} />
            </div>

            <div className="flex w-full h-full relative z-10 p-6">
                {/* LEFT COLUMN (55%) */}
                <div className="w-[55%] h-full flex flex-col pr-2">
                    {/* Image Area */}
                    <div className="flex-1 flex items-center justify-center relative min-h-0 mb-2">
                        <div className="absolute w-72 h-72 bg-white/25 rounded-full blur-2xl" />
                        <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
                            {product_image ? (
                                <img
                                    src={product_image}
                                    alt={product_name}
                                    className="max-w-full max-h-full object-contain drop-shadow-2xl"
                                />
                            ) : (
                                <div className="w-48 h-48 bg-white/10 rounded-full flex items-center justify-center border-2 border-dashed border-white/30 text-white/50 text-xs">
                                    NO IMAGE
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Specs Area */}
                    <div className="bg-black/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 space-y-1.5 text-sm font-medium text-white/90">
                        <SpecRow label="Tên SP" value={product_name} highlight />
                        <SpecRow label="Ngành hàng" value={category || 'Thực phẩm'} />
                        <SpecRow label="Thương hiệu" value={brand} />
                        <SpecRow label="Xuất xứ" value={origin} />
                    </div>
                </div>

                {/* RIGHT COLUMN (45%) */}
                <div className="w-[45%] h-full flex flex-col items-center justify-center pl-4">
                    <h2 className="text-3xl font-black uppercase mb-6 tracking-wide drop-shadow-sm text-center">
                        Đại tiệc giá sốc
                    </h2>

                    {/* Price Box */}
                    <div className="relative -skew-x-6 mb-4 hover:scale-105 transition-transform duration-300">
                        <div className="bg-[#FFDE00] border-4 border-[#DA251D] px-8 py-5 rounded-xl shadow-xl text-center min-w-60">
                            <div className="skew-x-6 text-black">
                                <div className="font-bold text-xs uppercase mb-1 tracking-wider opacity-80">
                                    Giá khuyến mãi
                                </div>
                                <div className="text-[#DA251D] font-black text-6xl tracking-tighter leading-none">
                                    {formatPrice(displaySalePrice)}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-white/80 text-xl font-bold line-through mb-8 decoration-white/60 decoration-2">
                        Giá gốc: {formatPrice(displayPrice)}
                    </div>

                    <div className="bg-[#FFCD00] text-[#DA251D] px-5 py-2 rounded-full font-bold text-xs shadow-lg flex items-center gap-2 mb-6 animate-pulse">
                        <Zap size={16} fill="#DA251D" />
                        GIẢM THÊM 10% VỚI QR
                    </div>

                    <div className="text-[10px] font-medium opacity-70 uppercase tracking-widest mt-auto">
                        01/06 - 30/06/2024
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProcessedFoodTemplate;
