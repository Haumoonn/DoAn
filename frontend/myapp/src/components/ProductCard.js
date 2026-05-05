import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext'; // ✅ chỉnh đường dẫn cho đúng project của bạn

const ProductCard = ({ item }) => {
  const { addItem } = useCart(); // ✅ Lấy addItem từ CartContext
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const formatPrice = (price) => {
    if (!price && price !== 0) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price).replace('VND', '₫');
  };

  const isNew = () => {
    const createdAt = item.created_at || item.createdAt || item.created_date;
    if (!createdAt) return false;
    const diffInDays = (new Date() - new Date(createdAt)) / (1000 * 60 * 60 * 24);
    return diffInDays <= 15;
  };

  // ✅ Xử lý thêm vào giỏ hàng — gọi API + dispatch CartContext
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (adding) return; // Chặn click liên tục

    try {
      setAdding(true);
      const token = localStorage.getItem('token');

      if (token) {
        // ✅ Đã đăng nhập → gọi API backend
        const res = await fetch('http://localhost:5000/api/cart/add', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            product_id: item.id,
            quantity: 1
          })
        });

        const result = await res.json();

        if (!res.ok) {
          alert(result.message || 'Không thể thêm vào giỏ hàng');
          return;
        }
      }

      // ✅ Cả 2 trường hợp (có/không token) đều dispatch vào CartContext
      addItem({
        id: item.id,
        name: item.name,
        price: item.sale_price || item.price,
        displayPrice: item.sale_price || item.price, // Giá hiển thị (số)
        thumbnail: item.thumbnail,
        quantity: 1
      });

      // ✅ Hiện feedback "Đã thêm" trong 1.5 giây
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);

    } catch (error) {
      console.error('⚠️ Lỗi thêm giỏ hàng:', error);
      alert('Lỗi kết nối server, vui lòng thử lại.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="group flex flex-col bg-white border border-gray-100 transition-all duration-300 
                 hover:shadow-xl hover:ring-1 hover:ring-orange-500 relative rounded-sm overflow-hidden"
    >
      <Link to={`/products/${item.id}`} className="flex flex-col h-full">

        {isNew() && (
          <div className="absolute top-2 right-2 z-10">
            <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase">
              New
            </span>
          </div>
        )}

        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={item.thumbnail || '/default-product.jpg'}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="p-4 flex flex-col flex-grow">
          <h3 className="text-[14px] text-gray-700 font-semibold mb-2 h-10 line-clamp-2 leading-tight group-hover:text-orange-600">
            {item.name}
          </h3>

          <div className="mt-auto">
            <div className="flex flex-col mb-4">
              <span className="text-orange-600 font-bold text-lg">
                {formatPrice(item.sale_price || item.price)}
              </span>
              {item.sale_price && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(item.price)}
                </span>
              )}
            </div>

            {/* ✅ Nút thêm giỏ hàng với trạng thái loading + feedback */}
            <button
              className={`w-full text-white py-2.5 rounded-sm text-[12px] font-bold uppercase 
                         transition-all duration-200 active:scale-95 flex items-center justify-center
                         ${added
                           ? 'bg-green-500'
                           : adding
                             ? 'bg-orange-300 cursor-not-allowed'
                             : 'bg-[#f27935] hover:bg-orange-600'
                         }`}
              onClick={handleAddToCart}
              disabled={adding}
            >
              {added ? (
                // ✅ Icon check khi thêm thành công
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Đã thêm!
                </>
              ) : adding ? (
                // ✅ Spinner khi đang gọi API
                <>
                  <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Đang thêm...
                </>
              ) : (
                // ✅ Mặc định
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Thêm vào giỏ
                </>
              )}
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;