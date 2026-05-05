// components/SearchProducts.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearch } from '../../hooks/useSearch';
import ProductCard  from '../../components/ProductCard'

const SearchProducts = () => {
  const [searchParams] = useSearchParams();
  const { searchState, handleSearch, updateSearchParams } = useSearch();
  
  const [results, setResults] = useState({
    data: [],
    pagination: {},
    loading: false,
    error: null
  });

  // Fetch results
  useEffect(() => {
    const fetchResults = async () => {
      if (!searchParams.toString()) return;
      
      try {
        setResults(prev => ({ ...prev, loading: true, error: null }));
        
        const response = await fetch(`http://localhost:5000/api/products/search?${searchParams.toString()}`);
        const result = await response.json();

        setResults({
          data: result.success ? result.data : [],
          pagination: result.success ? result.pagination : {},
          loading: false,
          error: result.success ? null : result.message
        });
      } catch (error) {
        setResults({
          data: [],
          pagination: {},
          loading: false,
          error: 'Lỗi kết nối server'
        });
      }
    };

    fetchResults();
  }, [searchParams]);

  const handlePageChange = (page) => {
    handleSearch({ page });
  };

  if (searchParams.toString() === '') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Nhập từ khóa để tìm kiếm</h1>
          <p className="text-lg text-gray-600 mb-8">Sử dụng ô tìm kiếm ở header để bắt đầu</p>
          <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Về trang chủ
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex mb-8 text-sm" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li><a href="/" className="text-gray-500 hover:text-gray-900">Trang chủ</a></li>
            <li><span className="mx-2 text-gray-400">/</span></li>
            <li className="text-gray-900 font-medium">
              "{searchState.keyword}"
            </li>
          </ol>
        </nav>

        {/* Results Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Kết quả tìm kiếm: "{searchState.keyword}"
          </h1>
          <p className="text-xl text-gray-600">
            Tìm thấy {results.pagination.totalItems || 0} sản phẩm
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Giá tối thiểu</label>
              <input
                type="number"
                value={searchState.minPrice}
                onChange={(e) => updateSearchParams({ minPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="0"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Giá tối đa</label>
              <input
                type="number"
                value={searchState.maxPrice}
                onChange={(e) => updateSearchParams({ maxPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="∞"
                min="0"
              />
            </div>
            <div className="flex items-end space-x-3">
              <button
                onClick={() => handleSearch(searchState)}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Tìm kiếm
              </button>
              <button
                onClick={() => {
                  updateSearchParams({ minPrice: '', maxPrice: '' });
                  handleSearch({ keyword: searchState.keyword });
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-900"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {results.loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : results.error ? (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-6 rounded-lg">
            <h3 className="font-semibold mb-2">Không tìm thấy kết quả</h3>
            <p>{results.error}</p>
          </div>
        ) : results.data.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-lg text-gray-600 mb-6">Thử tìm với từ khóa khác</p>
            <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Về trang chủ
            </a>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-12">
                {results.data.map((product) => (
                    <ProductCard key={product.id} item={product} />
                ))}
                </div>

            {/* Pagination */}
            {results.pagination.totalPages > 1 && (
              <div className="flex justify-center">
                <nav className="flex items-center gap-2 bg-white p-4 rounded-xl shadow-sm">
                  <button
                    onClick={() => handlePageChange(results.pagination.currentPage - 1)}
                    disabled={results.pagination.currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Trước
                  </button>
                  
                  <span className="px-4 py-2 text-sm font-semibold text-gray-900 bg-gray-100 rounded-lg min-w-[100px] text-center">
                    {results.pagination.currentPage} / {results.pagination.totalPages}
                  </span>
                  
                  <button
                    onClick={() => handlePageChange(results.pagination.currentPage + 1)}
                    disabled={results.pagination.currentPage === results.pagination.totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Sau
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchProducts;