import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ 
  item,
  onAddToCart 
}) => {
  // Format price inline - KHÔNG cần utils
  const formatPrice = (price) => {
    if (!price && price !== 0) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price).replace('VND', '₫');
  };

  return (
    <div 
      key={item.id} 
      className="group flex flex-col bg-white border border-gray-100 transition-all duration-300 
                 hover:shadow-xl hover:ring-1 hover:ring-orange-500 relative rounded-sm overflow-hidden"
    >
      {/* Badge sản phẩm mới */}
      <Link to={`/products/${item.id}`} className="flex flex-col h-full">
        <div className="absolute top-2 right-2 z-10">
          <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase">
            New
          </span>
        </div>

        {/* Ảnh sản phẩm */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img 
            src={item.thumbnail || '/default-product.jpg'} 
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {/* Overlay khi hover (tùy chọn) */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        {/* Nội dung */}
        <div className="p-4 flex flex-col flex-grow">
          <h3 className="text-[14px] text-gray-700 font-semibold mb-2 h-10 line-clamp-2 leading-tight group-hover:text-orange-600">
            {item.name}
          </h3>

          <div className="mt-auto">
            <div className="flex flex-col mb-4">
              <span className="text-orange-600 font-bold text-lg">
                {formatPrice(item.price)}
              </span>
              {item.sale_price && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(item.sale_price)}
                </span>
              )}
            </div>

            <button 
              className="w-full bg-[#f27935] text-white py-2.5 rounded-sm text-[12px] font-bold uppercase 
                        transition-all duration-200 hover:bg-orange-600 active:scale-95 flex items-center justify-center"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddToCart?.(item);
              }}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Thêm vào giỏ
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;