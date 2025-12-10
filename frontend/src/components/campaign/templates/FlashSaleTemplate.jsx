import { Info } from 'lucide-react';

const FlashSaleTemplate = ({ data, formatPrice }) => {
    const { product_name, product_image, displayPrice, displaySalePrice } = data;

    const discount = displayPrice > 0
        ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100)
        : 0;

    return (
        <div className="w-full h-full relative overflow-hidden font-sans bg-linear-to-r from-red-600 to-orange-500 text-white">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-yellow-300 via-transparent to-transparent animate-pulse" />

            {/* Diagonal Image Panel */}
            <div className="absolute top-0 right-0 w-[60%] h-full bg-white -skew-x-12 translate-x-20 flex items-center justify-center overflow-hidden border-l-8 border-yellow-400">
                {product_image && (
                    <img
                        src={product_image}
                        alt={product_name}
                        className="w-full h-full object-contain skew-x-12 scale-110"
                    />
                )}
            </div>

            {/* Content Left */}
            <div className="absolute top-0 left-0 w-1/2 h-full p-12 flex flex-col justify-center z-10">
                <span className="inline-block bg-yellow-400 text-red-900 font-black text-xl px-4 py-2 -skew-x-12 mb-6 self-start shadow-xl">
                    FLASH SALE
                </span>

                <h1 className="text-6xl font-black uppercase leading-tight mb-4 drop-shadow-md line-clamp-2">
                    {product_name}
                </h1>

                <div className="flex items-center gap-4 mb-2">
                    <span className="bg-white text-red-600 font-extrabold text-3xl px-3 py-1 rounded shadow-lg">
                        -{discount}%
                    </span>
                    <span className="text-red-200 text-xl line-through font-bold">
                        {formatPrice(displayPrice)}
                    </span>
                </div>

                <div className="text-8xl font-black tracking-tighter drop-shadow-xl">
                    {formatPrice(displaySalePrice)}
                </div>

                <div className="mt-8 flex items-center gap-2 text-red-100 font-medium bg-red-800/30 p-4 rounded-lg backdrop-blur-sm border border-white/10 w-fit">
                    <Info size={20} />
                    <span>Số lượng có hạn • Mua ngay kẻo lỡ!</span>
                </div>
            </div>
        </div>
    );
};

export default FlashSaleTemplate;
