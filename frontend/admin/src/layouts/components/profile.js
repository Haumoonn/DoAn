import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function MyAccount() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="relative group inline-block">
            {/* Main Trigger Button */}
            <button className="flex items-center gap-3 px-3 py-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-all focus:outline-none">
                <div className="w-8 h-8 rounded-full bg-[#4880FF] flex items-center justify-center text-white font-bold text-sm">
                    T
                </div>
                <span className="text-sm font-medium text-gray-700">Mỹ Thiên</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:rotate-180 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 hidden group-hover:block pt-2 w-56 z-50">
                <div className="bg-white border border-gray-100 rounded-xl shadow-xl py-2 overflow-hidden">
                    
                    <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                        <p className="text-xs text-gray-400 uppercase tracking-wider">Tài khoản</p>
                        <p className="text-sm font-semibold text-gray-800 truncate">mark.otto@example.com</p>
                    </div>

                    <div className="p-1 space-y-1">
                        {/* Hồ sơ cá nhân button */}
                        <button 
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#4880FF] rounded-lg transition-colors focus:outline-none"
                            onClick={() => navigate("/profile")}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Hồ sơ cá nhân
                        </button>

                        {/* Cài đặt button */}
                        <button 
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#4880FF] rounded-lg transition-colors focus:outline-none"
                            onClick={() => navigate("/settings")}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Cài đặt 
                        </button>

                        <div className="h-px bg-gray-100 my-1 mx-2"></div>

                        {/* Đăng xuất button */}
                        <button 
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium focus:outline-none"
                            onClick={handleLogout} 
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}