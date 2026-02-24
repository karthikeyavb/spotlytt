import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { LayoutDashboard, Video, Mic, LogOut, TrendingUp } from 'lucide-react';

const AdminLayout = () => {
    const { logoutAdmin } = useAdminAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutAdmin();
        navigate('/admin/login');
    };

    const navItems = [
        { path: '/admin/launch', label: 'Launch Dashboard', icon: LayoutDashboard },
        { path: '/admin/phase2', label: 'Phase II Analytics', icon: TrendingUp },
        { path: '/admin/videos', label: 'Video Review', icon: Video },
        { path: '/admin/audios', label: 'Audio Review', icon: Mic },
    ];

    return (
        <div className="flex h-screen bg-gray-50 flex-col md:flex-row">
            {/* Sidebar */}
            <div className="w-full md:w-64 bg-gray-900 text-white flex flex-col shrink-0">
                <div className="p-6">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
                        Spotlytt Admin
                    </h1>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${isActive ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                }`
                            }
                        >
                            <item.icon size={20} />
                            {item.label}
                        </NavLink>
                    ))}
                </div>

                <div className="p-4 mt-auto border-t border-gray-800">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg text-red-400 hover:bg-red-400/10 transition-colors font-medium"
                    >
                        <LogOut size={20} />
                        Logout Admin
                    </button>
                </div>
            </div>

            {/* Main Content Pane */}
            <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-8">
                <Outlet />
            </div>
        </div>
    );
};

export default AdminLayout;
