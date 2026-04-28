import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import ProductCard from '../../components/ProductCard';

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sortOption, setSortOption] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 20; // 👉 số sản phẩm mỗi trang

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/products');
        const data = response.data.data || response.data;
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError('Không thể tải danh sách sản phẩm.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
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
    if (sortOption === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }

    return sorted;
  }, [products, sortOption]);

  // 👉 PAGINATION
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProducts, currentPage]);

  // 👉 đổi trang
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const goToPrevPage = () => {
  if (currentPage > 1) {
    setCurrentPage((prev) => prev - 1);
  }
};

const goToNextPage = () => {
  if (currentPage < totalPages) {
    setCurrentPage((prev) => prev + 1);
  }
};
  if (loading) return <div className="text-center py-20">Đang tải sản phẩm...</div>;

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-gray-50 py-2 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-xs text-gray-500">
          <a href="/" className="hover:text-orange-500">Trang chủ</a>
          <span className="mx-2">/</span>
          <span className="text-gray-400">Trang sản phẩm</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="border-b-2 border-blue-400 mb-6 flex justify-between items-center">
          <h1 className="bg-[#5da2d5] text-white px-6 py-2 text-lg font-bold uppercase">
            Sản phẩm
          </h1>

          <select
            className="border px-3 py-2 rounded-md text-sm"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setCurrentPage(1); // 👉 reset về trang 1 khi sort
            }}
          >
            <option value="">Sắp xếp</option>
            <option value="price-desc">Giá cao → thấp</option>
            <option value="price-asc">Giá thấp → cao</option>
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
        </div>

        {/* Products */}
        {error ? (
          <p className="text-red-500 text-center">{error}</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {currentProducts.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>

            <div className="flex justify-center mt-8 gap-2 flex-wrap items-center">
              {/* Prev */}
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

              {/* Số trang */}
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

              {/* Next */}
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
          </>
        )}

        {!loading && products.length === 0 && (
          <p className="text-center text-gray-500">Hiện chưa có sản phẩm nào.</p>
        )}
      </div>
    </div>
  );
};

export default AllProducts;