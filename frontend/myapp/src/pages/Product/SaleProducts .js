import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';

const SaleProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sortOption, setSortOption] = useState('discount-desc'); // Mặc định sắp xếp theo % giảm
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 20;

  useEffect(() => {
    const fetchSaleProducts = async () => {
      try {
        setLoading(true);
        // ✅ Lọc sản phẩm có sale_price < price (đang khuyến mãi)
        const response = await axios.get('http://localhost:5000/api/products');
        const allProducts = response.data.data || response.data;
        
        // ✅ Chỉ lấy sản phẩm đang khuyến mãi
        const saleProducts = allProducts.filter(product => 
          product.sale_price && 
          product.sale_price < (product.price || 0)
        );
        
        setProducts(saleProducts);
      } catch (err) {
        console.error(err);
        setError('Không thể tải danh sách sản phẩm khuyến mãi.');
      } finally {
        setLoading(false);
      }
    };
    fetchSaleProducts();
  }, []);

  // ✅ TÍNH % GIẢM GIÁ
  const getDiscountPercent = (product) => {
    if (!product.sale_price || !product.price) return 0;
    return Math.round(((product.price - product.sale_price) / product.price) * 100);
  };

  // 👉 SORT - Thêm option % giảm giá
  const sortedProducts = useMemo(() => {
    let sorted = [...products];

    switch (sortOption) {
      case 'discount-desc':
        sorted.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
        break;
      case 'discount-asc':
        sorted.sort((a, b) => getDiscountPercent(a) - getDiscountPercent(b));
        break;
      case 'price-desc':
        sorted.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
        break;
      case 'price-asc':
        sorted.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }

    return sorted;
  }, [products, sortOption]);

  // 👉 PAGINATION
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProducts, currentPage]);

  const handlePageChange = (page) => setCurrentPage(page);
  const goToPrevPage = () => currentPage > 1 && setCurrentPage(prev => prev - 1);
  const goToNextPage = () => currentPage < totalPages && setCurrentPage(prev => prev + 1);

  if (loading) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">Đang tải ưu đãi HOT...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-orange-50 to-white min-h-screen">
      {/* 🔥 Hero Banner */}
      <div className="bg-white/80 backdrop-blur-sm py-2 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-xs text-gray-500">
          <a href="/" className="hover:text-orange-500">Trang chủ</a>
          <span className="mx-2">/</span>
          <span className="text-gray-400">Sản phẩm khuyến mãi</span>
        </div>
      </div>
      <div className="bg-gradient-to-r from-orange-500 to-red-500 py-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center text-white">
          <div className="inline-block bg-white/20 backdrop-blur-sm px-8 py-4 rounded-full mb-6 border border-white/30">
            <span className="text-2xl font-bold">Sản Phẩm Giảm Giá</span>
          </div>
          <h1 className="text-2xl lg:text-4xl font-bold mb-4 drop-shadow-lg">
            KHUYẾN MÃI SỐC
          </h1>
          <p className="text-xl lg:text-2xl opacity-90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Giảm giá cực sốc lên đến <span className="text-3xl font-bold text-yellow-300">50%</span> - 
            Chỉ trong thời gian giới hạn!
          </p>
          <Link 
            to="/products" 
            className="inline-block bg-white text-orange-500 px-8 py-4 rounded-full font-bold text-lg hover:bg-orange-50 hover:scale-105 transition-all duration-300 shadow-2xl"
          >
            Xem tất cả sản phẩm →
          </Link>
        </div>
      </div>

      {/* Breadcrumb */}
      

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="border-b-4 border-orange-400 mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-2xl">🔥</span>
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent text-2xl lg:text-3xl font-bold uppercase">
                Sản phẩm khuyến mãi
              </h1>
              <p className="text-orange-600 font-semibold">
                {products.length} sản phẩm • Giảm giá từ <strong>5%</strong> - <strong>{Math.max(...products.map(getDiscountPercent))}%</strong>
              </p>
            </div>
          </div>

          <select
            className="border px-3 py-2 rounded-md text-sm"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="discount-desc">Giảm giá cao nhất</option>
            <option value="discount-asc">Giảm giá thấp nhất</option>
            <option value="price-desc">Giá KM cao → thấp</option>
            <option value="price-asc">Giá KM thấp → cao</option>
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
        </div>

        {/* Products */}
        {error ? (
          <p className="text-red-500 text-center py-20 text-lg">{error}</p>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">🎁</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Chưa có ưu đãi nào!</h3>
            <p className="text-gray-500 mb-8">Các chương trình khuyến mãi sẽ sớm được cập nhật.</p>
            <Link 
              to="/products" 
              className="inline-block bg-[#f27935] text-white px-8 py-3 rounded-sm font-bold hover:bg-orange-600 transition-colors"
            >
              ← Xem tất cả sản phẩm
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mb-12">
              {currentProducts.map((item) => (
                <div key={item.id} className="relative">
                  {/* 🔥 SALE Badge */}
                  <div className="absolute -top-2 left-2 z-20">
                    <span className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase shadow-lg flex items-center gap-1">
                      <span>🔥</span>
                      <span>{getDiscountPercent(item)}%</span>
                    </span>
                  </div>
                  <ProductCard item={item} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-12 gap-2 flex-wrap items-center">
                <button
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className={`px-6 py-3 border-2 rounded-lg font-bold transition-all ${
                    currentPage === 1
                      ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-orange-50 border-orange-300 hover:bg-orange-100 text-orange-700 hover:border-orange-400'
                  }`}
                >
                  ← Trước
                </button>

                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  const isActive = currentPage === page;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-4 py-3 border-2 rounded-lg font-bold transition-all min-w-[44px] ${
                        isActive
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 border-orange-500 text-white shadow-lg'
                          : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`px-6 py-3 border-2 rounded-lg font-bold transition-all ${
                    currentPage === totalPages
                      ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-orange-50 border-orange-300 hover:bg-orange-100 text-orange-700 hover:border-orange-400'
                  }`}
                >
                  Sau →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SaleProducts;