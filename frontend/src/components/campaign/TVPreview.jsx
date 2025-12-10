import clsx from 'clsx';
import ModernRetailTemplate from './templates/ModernRetailTemplate';
import FreshMarketTemplate from './templates/FreshMarketTemplate';
import BeautyLuxeTemplate from './templates/BeautyLuxeTemplate';
import TechHubTemplate from './templates/TechHubTemplate';
import FlashSaleTemplate from './templates/FlashSaleTemplate';
import ProcessedFoodTemplate from './templates/ProcessedFoodTemplate';

export const TEMPLATES = {
    'MODERN_RETAIL': { name: 'Retail (Chuẩn)', description: 'Cân bằng, sạch sẽ', component: ModernRetailTemplate },
    'FRESH_MARKET': { name: 'Thực Phẩm (Fresh)', description: 'Ảnh lớn 65%, Tươi ngon', component: FreshMarketTemplate },
    'PROCESSED_FOOD': { name: 'Thực Phẩm CN', description: 'Đại tiệc giá sốc, Xanh lá', component: ProcessedFoodTemplate },
    'BEAUTY_LUXE': { name: 'Mỹ Phẩm (Luxe)', description: 'Toàn màn hình, Sang trọng', component: BeautyLuxeTemplate },
    'TECH_HUB': { name: 'Công Nghệ (Tech)', description: 'Dark Mode, Hiệu năng', component: TechHubTemplate },
    'FLASH_SALE': { name: 'Flash Sale', description: 'Giảm giá sốc, Nổi bật', component: FlashSaleTemplate },
};

const TVPreview = ({ item }) => {
    if (!item) return (
        <div className="w-full h-full bg-gray-900 flex items-center justify-center text-gray-500 font-mono">
            NO SIGNAL
        </div>
    );

    const { product_name, product_image, sku, brand, unit, origin, template, price, sale_price, original_price } = item;

    // Normalize Data for Templates
    const displayPrice = price || original_price || 0;
    const displaySalePrice = sale_price || displayPrice;

    // Create a data object to pass to templates
    const templateData = {
        ...item,
        displayPrice,
        displaySalePrice
    };

    const formatPrice = (p) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

    const SelectedTemplate = TEMPLATES[template]?.component || TEMPLATES['MODERN_RETAIL'].component;

    return (
        <div className="aspect-video w-full bg-gray-900 rounded-lg overflow-hidden shadow-2xl relative border-8 border-gray-800 group">
            <SelectedTemplate data={templateData} formatPrice={formatPrice} />

            <div className="absolute top-4 right-4 z-50 bg-black/60 text-white text-[10px] px-2 py-1 rounded backdrop-blur uppercase tracking-wider font-medium font-mono border border-white/20 opacity-50 group-hover:opacity-100 transition-opacity">
                {TEMPLATES[template]?.name || template}
            </div>
        </div>
    );
};

export default TVPreview;
