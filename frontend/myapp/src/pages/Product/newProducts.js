import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import ProductCard from '../../components/ProductCard';

const NewProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sortOption, setSortOption] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 20;

  // API
  useEffect(() => {
    const fetchNewProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/products/new');
        const data = response.data.data || response.data;
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError('Không thể tải danh sách sản phẩm mới');
      } finally {
        setLoading(false);
      }
    };

    fetchNewProducts();
  }, []);

  // 👉 SORT
  const sortedProducts = useMemo(() => {
    let sorted = [...products];

    if (sortOption === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    }
    if (sortOption === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    }
    if (sortOption === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortOption === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    return sorted;
  }, [products, sortOption]);

  // 👉 PAGINATION
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProducts, currentPage]);

  // 👉 HANDLER
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // UX xịn hơn
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-xs text-gray-500">
          <a href="/" className="hover:text-orange-500">Trang chủ</a>
          <span className="mx-2">/</span>
          <span className="text-gray-400 font-medium">Sản phẩm mới về</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <div className="flex items-center border-b-2 border-orange-500 w-fit pr-10">
            <h2 className="bg-orange-500 text-white px-6 py-2.5 text-lg font-bold uppercase">
              Mới cập nhật
            </h2>
            <span className="ml-4 text-gray-400 text-sm italic">
              Trong 15 ngày qua
            </span>
          </div>

          {/* 👉 SORT */}
          <select
            className="border px-3 py-2 rounded-md text-sm"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Sắp xếp</option>
            <option value="price-desc">Giá cao → thấp</option>
            <option value="price-asc">Giá thấp → cao</option>
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
        </div>

        {error ? (
          <div className="text-center py-10 text-red-500 bg-red-50 rounded-lg">
            {error}
          </div>
        ) : (
          <>
            {/* Products */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {currentProducts.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>

            {/* 👉 Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8 gap-2 flex-wrap items-center">
                <button
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 border rounded ${
                    currentPage === 1
                      ? 'bg-gray-200 cursor-not-allowed'
                      : 'bg-white hover:bg-gray-100'
                  }`}
                >
                  ←
                </button>

                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-4 py-2 border rounded ${
                        currentPage === page
                          ? 'bg-blue-500 text-white'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 border rounded ${
                    currentPage === totalPages
                      ? 'bg-gray-200 cursor-not-allowed'
                      : 'bg-white hover:bg-gray-100'
                  }`}
                >
                  →
                </button>
              </div>
            )}
          </>
        )}

        {!loading && products.length === 0 && (
          <div className="text-center py-20 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-lg">
              Hiện không có sản phẩm nào mới về trong 15 ngày qua.
            </p>
            <a href="/products" className="text-orange-500 underline mt-4 inline-block">
              Xem tất cả sản phẩm
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewProducts;