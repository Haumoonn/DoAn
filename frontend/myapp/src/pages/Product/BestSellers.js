import React, { useState, useEffect } from 'react';
import axios from 'axios'; // npm install axios
import { Link } from 'react-router-dom';
// import ProductCard from '../../components/ProductCard';

const BestSellers = () => {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch API
  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/bestselling');
        
        // Format data từ API
        const formattedData = response.data.data?.map(item => ({
          id: item.id,
          name: item.name,
          price: formatPrice(item.price || item.sale_price || 0),
          image: item.thumbnail || item.image || '/default-product.jpg',
          salePrice: item.sale_price,
          originalPrice: item.price
        })) || [];

        setBestSellers(formattedData);
        setError(null);
      } catch (err) {
        console.error('Error fetching bestsellers:', err);
        setError('Không tải được sản phẩm bán chạy');
        setBestSellers([]); // Fallback empty
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
  }, []);

  // Format giá tiền
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' đ';
  };

  // Loading skeleton
  const Skeleton = () => (
    <div className="animate-pulse bg-white border border-gray-100 shadow-sm rounded-lg">
      <div className="aspect-square w-full bg-gray-200 rounded-t-lg"></div>
      <div className="p-3 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-5 bg-gray-200 rounded w-1/2"></div>
        <div className="h-10 bg-gray-200 rounded-full w-full"></div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <section className="py-10 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-[#d35400] uppercase">Bán chạy nhất</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Tiêu đề */}
        <div className="border-b-2 border-blue-[#d35400] mb-8 relative flex justify-between items-end">
                {/* Khối tiêu đề chính - Đồng dạng hoàn toàn với mẫu Tất cả sản phẩm */}
            <h2 className="inline-block bg-[#d35400] text-white px-6 py-2 text-xl font-bold uppercase tracking-wider">
              Bán chạy nhất
            </h2>

            {/* Nút Xem thêm - Được căn chỉnh để nằm trên đường line hoặc sát mép phải */}
            <a 
              href="/products" 
              className="absolute right-0 bottom-2 text-orange-500 text-sm font-medium flex items-center hover:text-orange-700 transition-colors"
            >
              Xem thêm <span className="ml-1">›</span>
            </a>
          </div>

        {/* Error */}
        {error && (
          <div className="text-center py-8 text-red-500">
            {error}
            <button 
              onClick={() => window.location.reload()} 
              className="ml-2 px-4 py-1 bg-red-500 text-white rounded text-sm"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Danh sách sản phẩm */}
       <div className=" grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {bestSellers.map((item) => (
            <div 
              key={item.id} 
              className="bg-white group flex flex-col border border-gray-100 shadow-sm transition-all duration-300 
                        hover:-translate-y-1 hover:shadow-xl relative z-0 hover:z-10"
              /* Giải thích: 
                - hover:ring-1: Tạo khung bọc mỏng
                - hover:ring-orange-500: Màu cam giống nút bấm
                - z-10: Để khung bọc đè lên các sản phẩm bên cạnh nếu có shadow lớn
              */
            >
              <Link to={`/products/${item.id}`} className="relative block">
              <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
                <img 
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.src = '/default-product.jpg'; }}
                />
                {/* Sale badge */}
                {item.salePrice && item.originalPrice && item.salePrice < item.originalPrice && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-sm">
                    -{Math.round(((item.originalPrice - item.salePrice) / item.originalPrice) * 100)}%
                  </div>
                )}
              </div>
              </Link>
              {/* 1. Image Area */}
              

              {/* 2. Content Area */}
              <div className="p-3 flex flex-col flex-grow">
                <h3 className="text-[14px] text-gray-700 mb-2 h-10 line-clamp-2 leading-tight font-medium group-hover:text-orange-600 transition-colors">
                  {item.name}
                </h3>
                
                <div className="mb-4 space-y-0.5">
                  <div className="text-orange-500 font-bold text-lg">
                    {item.price}
                  </div>
                  {item.salePrice && item.originalPrice && (
                    <div className="text-xs text-gray-400 line-through">
                      {formatPrice(item.originalPrice)}
                    </div>
                  )}
                </div>

                {/* 3. Button (Sẽ hiện rõ hơn hoặc đổi màu khi hover vào card) */}
                <button 
                  className="w-full bg-[#f27935] text-white py-2.5 rounded-sm text-[13px] font-bold uppercase transition-all duration-200 
                            hover:bg-orange-600 active:scale-95 flex items-center justify-center mt-auto"
                  onClick={() => console.log('Add to cart:', item.id)}
                >
                  Thêm vào giỏ
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* No products */}
        {bestSellers.length === 0 && !loading && !error && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">Chưa có sản phẩm bán chạy</div>
          </div>
        )}
      </div>
    </section>
  );
};

export default BestSellers;