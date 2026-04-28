import React from 'react';
import { useLocation } from 'react-router-dom';

const ProfileSidebar = () => {
  const location = useLocation();
  
  // ✅ Xác định active tab dựa trên current path
  const getActiveTab = () => {
    const pathname = location.pathname;
    if (pathname === '/profile' || pathname === '/profile/') return 'profile';
    if (pathname === '/orders' || pathname.startsWith('/orders/')) return 'orders';
    return 'profile'; // default
  };

  const activeTab = getActiveTab();

  const getActiveClass = (tab) => 
    activeTab === tab 
      ? "flex items-center gap-3 text-gray-700 font-medium" 
      : "flex items-center gap-3 text-gray-600 hover:text-black transition-colors";

  const getDotClass = (tab) => 
    activeTab === tab ? "w-2 h-2 bg-black rounded-full" : "w-2 h-2 bg-gray-400 rounded-full";

  return (
    <aside className="w-full md:w-64 shrink-0">
      <h2 className="text-lg font-bold border-b-2 border-black pb-2 mb-6 uppercase tracking-wide">
        Tài khoản
      </h2>
      <nav className="space-y-4">
        <a href="/profile" className={getActiveClass('profile')}>
          <span className={getDotClass('profile')}></span>
          Thông tin tài khoản
        </a>
        
        <a href="/orders" className={getActiveClass('orders')}>
          <span className={getDotClass('orders')}></span>
          Quản lí đơn hàng
        </a>
        
        <a href="/logout" className="flex items-center gap-3 text-gray-600 hover:text-black transition-colors">
          <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
          Đăng xuất
        </a>
      </nav>
    </aside>
  );
};

export default ProfileSidebar;