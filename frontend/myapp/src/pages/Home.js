import React from 'react';
import ProductCard from '../components/ProductCard'; // Fix đường dẫn
import BestSellers from './Product/BestSellers';
import { useProducts } from '../hooks/useProducts'; // Import hook

function Home() {
  const { products, loading, error } = useProducts();
  return (
    <div className="">
      <BestSellers />

      {/* Section Sản phẩm nổi bật */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Tiêu đề */}
        <div className="border-b-2 border-blue-400 mb-8 relative">
          <h2 className="inline-block bg-[#5da2d5] text-white px-6 py-2 text-xl font-bold uppercase tracking-wider">
            Tất cả sản phẩm
          </h2>
            <a
                href="/products"
                className="absolute right-0 bottom-2 text-orange-500 text-sm font-medium flex items-center hover:text-orange-700 transition-colors"
              >
                Xem thêm <span className="ml-1">›</span>
              </a>
        </div>
        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="text-lg">Đang tải sản phẩm...</div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-12 text-red-500">
            {error}
          </div>
        )}

        {/* Danh sách sản phẩm */}
        {!loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {products.slice(0,20).map((item) => (  // Chỉ show 10 sản phẩm đầu
              <ProductCard 
                key={item.id} 
                item={item}  // hoặc product={item} tùy ProductCard nhận prop gì
              />
            ))}
          </div>
        )}

        {/* Không có sản phẩm */}
        {!loading && products.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Hiện chưa có sản phẩm nào.
          </div>
        )}
      </div>

      {/* <div className="h-1 bg-gray-300 my-4" /> */}
    </div>
  );
}

export default Home;