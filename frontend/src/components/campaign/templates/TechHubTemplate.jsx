const TechHubTemplate = ({ data, formatPrice }) => {
    const { product_name, product_image, brand, sku, displayPrice, displaySalePrice } = data;

    return (
        <div className="w-full h-full bg-[#050505] text-white relative overflow-hidden font-sans">
            {/* Top Left: Brand & Product Name */}
            <div className="absolute top-10 left-10 z-20 max-w-[40%]">
                {brand && (
                    <div className="text-blue-500 font-bold tracking-widest uppercase mb-4 text-xl flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                        {brand}
                    </div>
                )}
                <h1 className="text-6xl font-black uppercase leading-[0.9] text-gray-100 mb-8 tracking-tighter">
                    {product_name}
                </h1>
            </div>

            {/* Center/Right: Product Image */}
            <div className="absolute inset-0 flex items-center justify-end pr-20 z-10">
                {/* Glow Effect */}
                <div className="absolute top-1/2 right-1/5 w-[500px] h-[500px] bg-blue-900/40 rounded-full blur-[100px] -translate-y-1/2" />

                {product_image ? (
                    <img
                        src={product_image}
                        alt={product_name}
                        className="relative z-10 max-h-[85%] max-w-[65%] object-contain drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                    />
                ) : (
                    <div className="w-[600px] h-[400px] border border-blue-500/30 flex items-center justify-center text-blue-500 font-mono">
                        TECH CUT-OUT IMAGE
                    </div>
                )}
            </div>

            {/* Bottom Left: Price & Specs */}
            <div className="absolute bottom-10 left-10 z-20 flex gap-8 items-end">
                <div className="bg-[#111] border border-gray-800 p-6 rounded-sm">
                    <div className="text-yellow-500 font-bold text-5xl mb-1">
                        {formatPrice(displaySalePrice)}
                    </div>
                    <div className="text-gray-500 line-through text-sm">
                        Giá niêm yết: {formatPrice(displayPrice)}
                    </div>
                </div>

                <div className="text-gray-400 text-sm font-mono space-y-1 pb-2">
                    <div>&gt; PROCESSOR: 4K X1 ULTIMATE</div>
                    <div>&gt; CONNECTIVITY: WIFI 6 / BT 5.0</div>
                    {sku && <div>&gt; SKU: {sku}</div>}
                </div>
            </div>

            {/* Decorative Lines */}
            <div className="absolute top-0 right-1/3 w-px h-full bg-linear-to-b from-transparent via-blue-900 to-transparent opacity-50" />
            <div className="absolute bottom-0 right-0 w-full h-px bg-linear-to-r from-transparent via-blue-500 to-transparent opacity-50" />
        </div>
    );
};

export default TechHubTemplate;
