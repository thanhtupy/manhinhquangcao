import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import {
    LayoutDashboard,
    Monitor,
    Image as ImageIcon,
    Calendar,
    BarChart3,
    LogOut,
    Menu,
    X,
    Package
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

const Sidebar = ({ open, setOpen }) => {
    const { pathname } = useLocation();
    const { logout } = useAuthStore();

    const menuItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Màn hình', path: '/screens', icon: Monitor },
        { name: 'Sản phẩm', path: '/products', icon: Package },
        { name: 'Nội dung', path: '/media', icon: ImageIcon },
        { name: 'Chiến dịch', path: '/campaigns', icon: Calendar },
        { name: 'Báo cáo', path: '/reports', icon: BarChart3 },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <aside className={clsx(
                "fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white transition-transform duration-300 ease-in-out md:translate-x-0 md:static",
                open ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800">
                    <span className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
                        DigiSign
                    </span>
                    <button onClick={() => setOpen(false)} className="md:hidden">
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setOpen(false)} // Close mobile menu on click
                                className={clsx(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                                    isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                )}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-gray-800 hover:text-red-300 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Đăng xuất</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
