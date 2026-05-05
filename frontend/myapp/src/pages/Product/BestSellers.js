import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../../components/ProductCard';

const BestSellers = () => {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        setLoading(true);

        const response = await axios.get('http://localhost:5000/api/bestselling');

        const data = response.data?.data || [];

        // ✅ Chuẩn hóa dữ liệu để ProductCard luôn có giá
        const formattedData = data.map(item => ({
          ...item,
          price: item.price ?? item.sale_price ?? 0,
          sale_price: item.sale_price ?? null,
          thumbnail: item.thumbnail || item.image || '/default-product.jpg',
        }));

        setBestSellers(formattedData);
        setError(null);

      } catch (err) {
        console.error('Error fetching bestsellers:', err);
        setError('Không tải được sản phẩm bán chạy');
        setBestSellers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
  }, []);

  // Skeleton loading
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
            <h2 className="text-xl font-bold text-[#d35400] uppercase">
              Bán chạy nhất
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 from-orange-50">
      <div className="max-w-7xl mx-auto px-2">

        {/* Tiêu đề */}
        <div className="border-b-1 border-[#d35400] mb-5 relative flex justify-between items-end">
          <h2 className="inline-block bg-[#d35400] text-white px-6 py-2 text-xl font-bold uppercase tracking-wider">
            Bán chạy nhất
          </h2>

        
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
        {!error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {bestSellers.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Empty */}
        {bestSellers.length === 0 && !loading && !error && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Chưa có sản phẩm bán chạy
            </p>
          </div>
        )}

      </div>
    </section>
  );
};

export default BestSellers;