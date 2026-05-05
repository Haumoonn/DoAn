import React, {useEffect, useState, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../../assets/Logo.png';
import { useCart } from '../../context/CartContext';
import { useSearch } from '../../hooks/useSearch';
const Header = () => {
  const navigate = useNavigate();
  const { cart } = useCart();

  const { searchState, handleSearch, updateSearchParams  } = useSearch();
  useEffect(() => {
      if (window.location.pathname === '/search') {
        const input = document.querySelector('input[name="keyword"]');
        input?.focus();
      }
    }, []);


  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false); // ✅ false ban đầu

  // ✅ 1. Get user từ localStorage
  const getUserFromStorage = useCallback(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Lỗi đọc user:', error);
      setUser(null);
    }
  }, []);
  
  


  // ✅ 3. Fetch categories - CÓ FALLBACK
  const fetchCategories = useCallback(async () => {
    const fallbackCategories = [
      { id: 0, name: "Tất cả sản phẩm", icon: "📦", status: 1 },
      { id: 1, name: "Mắm", icon: "🥫", status: 1 },
      { id: 2, name: "Hải sản rim", icon: "🔥", status: 1 },
      { id: 3, name: "Mực Khô", icon: "🐙", status: 1 },
      { id: 4, name: "Cá khô", icon: "🐟", status: 1 }
    ];
    setCategories(fallbackCategories); 
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/categories', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        const allCategories = [
          { id: 0, name: "Tất cả sản phẩm", icon: "📦", status: 1 },
          ...result.data.map(cat => ({
            id: cat.id,
            name: cat.name,
            icon: getCategoryIcon(cat.name),
            status: cat.status || 1
          })).filter(cat => cat.status === 1)
        ];
        setCategories(allCategories);
      }
    } catch (error) {
      console.warn('⚠️ API categories lỗi, dùng fallback:', error.message);
      // Giữ fallback categories
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ 4. Category icon
  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      'Mắm': '🥫', 'Hải sản rim': '🔥', 'Mực Khô': '🐙', 'Cá khô': '🐟', 'default': '🐠'
    };
    const normalizedName = categoryName.toLowerCase();
    if (normalizedName.includes('mắm')) return iconMap['Mắm'];
    if (normalizedName.includes('rim')) return iconMap['Hải sản rim'];
    if (normalizedName.includes('mực')) return iconMap['Mực Khô'];
    if (normalizedName.includes('cá')) return iconMap['Cá khô'];
    return iconMap['default'];
  };

 // ✅ GIỮ useEffect NÀY THÔI:
  useEffect(() => {
    getUserFromStorage();
    fetchCategories();
  }, [getUserFromStorage, fetchCategories]);

  // ✅ 6. Storage listener - GỘP CHUNG
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'user' || e.key === 'token') {
        getUserFromStorage();
      }
    };

    const handleCustom = () => {
      getUserFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('userLogin', handleCustom);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('userLogin', handleCustom);
    };
  }, [getUserFromStorage]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  };

  const handleCategoryClick = (category) => {
    if (category.id === 0) {
      navigate('/products');
    } else {
      const toSlug = (str) => str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      const slug = toSlug(category.name);
      navigate(`/category/${slug}/${category.id}`);
    }
    setIsMenuOpen(false);
  };

  // ✅ CHỈ GIỮ DÒNG NÀY - XÓA TẤT CẢ cartCount KHÁC!
const cartCount = cart.totalItems || 0;

  return (
    <header className="w-full font-sans shadow-sm">
      {/* 1. Top Banner */}
      <div className="w-full bg-[#9ed8f5] flex justify-center h-[40px]">
        <img 
          src="https://placehold.co/1200x40/9ed8f5/000?text=Banner+Khuyen+Mai" 
          alt="Promo Banner" 
          className="h-full object-contain" 
        />
      </div>
      <div className="bg-[#58a3d1] py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
  <img 
    src={Logo} 
    alt="DAOHAISAN" 
    className="h-10 md:h-12 w-auto object-contain rounded-full" 
  />
</Link>

          {/* Search Bar */}
          <div className="flex-grow max-w-md xl:max-w-xl relative">
            <input
              type="text"
              name="keyword"
              placeholder="Tìm kiếm sản phẩm..."
              className="w-full py-2 px-4 rounded-sm outline-none text-sm text-gray-700 placeholder:italic"
              value={searchState.keyword}
              onChange={(e) => updateSearchParams({ keyword: e.target.value })}  // ← fix
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch({ keyword: searchState.keyword });
              }}
            />
            <button 
              className="absolute right-3 top-2 text-gray-400"
              onClick={() => handleSearch({ keyword: searchState.keyword })}  // ← truyền keyword hiện tại
              >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

          {/* Hotline & Shipping */}
          <div className="hidden lg:flex items-center gap-4 border-r border-white/20 pr-4">
            <div className="text-center">
              <div className="text-[#ffb400] text-xl font-black italic leading-none">1900 0098</div>
              <div className="text-white text-[9px] mt-1">(8h-21h từ T2-Chủ Nhật)</div>
            </div>
            <div className="text-[#ffb400] text-xl font-black italic flex items-center leading-none">
              <span className="mr-1 text-2xl">≡</span>GIAO HÀNG 2H
            </div>
          </div>

          {/* Account & Cart */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {/* User Menu */}
            <div className="relative" onMouseEnter={() => setIsUserMenuOpen(true)} onMouseLeave={() => setIsUserMenuOpen(false)}>
              {user ? (
                <div className="flex items-center text-white gap-2 cursor-pointer group">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <div className="text-[11px] leading-tight hidden xl:block font-medium">
                    <p>Chào {user.username}...</p>
                    <p>Tài khoản</p>
                  </div>
                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full pt-3 w-56 z-50">
                      <div className="absolute top-[6px] right-4 w-3 h-3 bg-white rotate-45 border-l border-t border-gray-100"></div>
                      <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-100 flex flex-col">
                        <Link to="/profile" className="block px-5 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-all border-b border-gray-50 text-left">
                          Tài khoản của tôi
                        </Link>
                        <Link to="/orders" className="block px-5 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-all border-b border-gray-50 text-left">
                          Quản lý đơn hàng
                        </Link>
                        <button onClick={handleLogout} className="w-full text-left px-5 py-3 text-sm text-red-500 hover:bg-red-50 transition-all font-medium">
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="flex items-center text-white gap-2 cursor-pointer hover:text-orange-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <div className="text-[11px] leading-tight hidden xl:block font-medium">
                    <p>Đăng nhập</p>
                    <p className='text-center'>Đăng ký</p>
                  </div>
                </Link>
              )}
            </div>

            {/* ✅ Cart - FIXED */}
            <div className="relative cursor-pointer group" onClick={() => navigate('/cart')}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white group-hover:text-orange-200 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigation Bar */}
     <div className="bg-[#66c0eb] text-white">
        <div className="max-w-7xl mx-auto flex items-center h-10 text-[12px] font-bold">
          
          {/* DANH MỤC Dropdown */}
          <div 
            className="relative h-full"
            onMouseEnter={() => setIsMenuOpen(true)}
            onMouseLeave={() => setIsMenuOpen(false)}
          >
            <div className="bg-[#2d6fa0] h-full flex items-center px-6 gap-2 cursor-pointer select-none">
              <span className="text-lg">≡</span> DANH MỤC
            </div>

            <div className={`
              absolute left-0 top-10 w-[240px] bg-white text-gray-800 shadow-xl z-50 border-t-2 border-[#2d6fa0]
              transition-all duration-300 transform
              ${isMenuOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}
            `}>
              {loading ? (
                <div className="py-8 px-4 text-center text-gray-400 text-sm">
                  Đang tải danh mục...
                </div>
              ) : (
                <ul className="py-1 max-h-[400px] overflow-y-auto">
                  {categories.map((cat) => (
                    <li 
                      key={cat.id}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-100 cursor-pointer transition-colors border-b border-gray-50 last:border-0 group"
                      onClick={() => handleCategoryClick(cat)}
                    >
                      <span className="text-lg w-6 group-hover:scale-110 transition-transform">{cat.icon}</span>
                      <span className="text-[13px] font-medium text-gray-700 flex-1 min-w-0 truncate">{cat.name}</span>
                      <span className="ml-auto text-gray-300 text-xs">›</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Các menu khác giữ nguyên */}
          <nav className="flex-grow flex items-center justify-between h-full">
      
            {/* SẢN PHẨM MỚI */}
            <div onClick={()=> navigate('/new-products')} className="flex-1 flex items-center justify-center gap-2 h-full cursor-pointer hover:bg-white/10 transition-colors border-r border-white/20 px-2">
                  <span className="bg-[#ff9800] text-[9px] px-1 rounded-[2px] text-white">NEW</span>
                  <span className="uppercase whitespace-nowrap">Sản phẩm mới</span>
              
            </div>

            <div onClick={()=> navigate('/sale-products')} className="flex-1 flex items-center justify-center gap-2 h-full cursor-pointer hover:bg-white/10 transition-colors border-r border-white/20 px-2">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                <span className="h-5 w-4">🔥</span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="uppercase whitespace-nowrap">SẢN PHẨM</span>
                <span className="uppercase whitespace-nowrap">KHUYẾN MÃI</span>
              </div>
            </div>

            {/* HỆ THỐNG CỬA HÀNG */}
            <div  onClick={()=>navigate('/about')} className="flex-1 flex items-center justify-center gap-2 h-full cursor-pointer hover:bg-white/10 transition-colors border-r border-white/20 px-2">
                  <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center flex-shrink-0 text-[#66c0eb]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <span className="uppercase whitespace-nowrap">Hệ thống cửa hàng</span>
            </div>

            {/* GIAO HÀNG TỪ 100.000Đ */}
            <div onClick={()=>navigate('/ordering-guide')} className="flex-1 flex items-center justify-center gap-2 h-full cursor-pointer hover:bg-white/10 transition-colors px-2">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center flex-shrink-0 text-[#66c0eb]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="uppercase whitespace-nowrap">Giao hàng từ 100.000đ</span>
            </div>

          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;