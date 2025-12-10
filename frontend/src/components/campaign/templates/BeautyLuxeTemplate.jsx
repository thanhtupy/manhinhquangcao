const BeautyLuxeTemplate = ({ data, formatPrice }) => {
    const { product_name, product_image, brand, origin, sku, displayPrice, displaySalePrice } = data;

    return (
        <div className="w-full h-full bg-[#fcfcfc] relative overflow-hidden font-serif">
            {/* Background Hero */}
            <div className="absolute inset-0">
                {product_image ? (
                    <img src={product_image} alt={product_name} className="w-full h-full object-cover opacity-90" />
                ) : (
                    <div className="w-full h-full bg-linear-to-br from-[#e0c3fc] to-[#8ec5fc] opacity-30" />
                )}
            </div>

            {/* Floating Info Box */}
            <div className="absolute bottom-12 right-12 w-[450px] bg-white/90 backdrop-blur-md p-8 border-l-4 border-[#d4af37] shadow-xl z-10">
                <div className="flex justify-between items-start mb-4">
                    {brand && (
                        <span className="text-[#d4af37] font-sans font-bold text-xs tracking-[0.2em] uppercase">
                            {brand}
                        </span>
                    )}
                    <span className="bg-black text-white text-[10px] px-2 py-1 uppercase tracking-widest font-sans">
                        Best Seller
                    </span>
                </div>

                <h1 className="text-4xl text-gray-900 mb-2 italic font-medium leading-snug">
                    {product_name}
                </h1>

                <div className="w-16 h-px bg-gray-300 my-4" />

                <div className="flex items-baseline gap-4 mb-4">
                    <span className="text-4xl text-[#d4af37] font-bold font-sans">
                        {formatPrice(displaySalePrice)}
                    </span>
                    <span className="text-gray-400 text-sm line-through font-sans">
                        {formatPrice(displayPrice)}
                    </span>
                </div>

                <div className="flex justify-between text-xs text-gray-500 font-sans uppercase tracking-wide">
                    {origin && <span>Origin: {origin}</span>}
                    {sku && <span>SKU: {sku}</span>}
                </div>
            </div>
        </div>
    );
};

export default BeautyLuxeTemplate;
