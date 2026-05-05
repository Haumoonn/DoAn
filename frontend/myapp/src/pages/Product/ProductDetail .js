import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Format giá tiền Việt Nam
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  // Kiểm tra trạng thái tồn kho
  const getStockStatus = (quantity) => {
    if (quantity === 0) return { text: 'Hết hàng', class: 'bg-red-100 text-red-800 border-red-200' };
    if (quantity <= 5) return { text: `Chỉ còn ${quantity} sản phẩm`, class: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
    return { text: `Còn ${quantity} sản phẩm`, class: 'bg-green-100 text-green-800 border-green-200' };
  };

  // Lấy chi tiết sản phẩm
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`http://localhost:5000/api/products/${id}`);
        
        if (response.data.success) {
          const productData = {
            ...response.data.data,
            gallaries: response.data.data.gallaries || []
          };
          setProduct(productData);
        } else {
          setError(response.data.message || 'Không tìm thấy sản phẩm');
        }
      } catch (err) {
        console.error('Lỗi lấy sản phẩm:', err);
        setError('Lỗi tải thông tin sản phẩm');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-10 bg-white rounded-2xl shadow-xl">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 border-t-4 rounded-full animate-spin mb-4"></div>
        <p className="text-lg text-gray-600">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-10 bg-white rounded-2xl shadow-xl">
        <div className="text-6xl mb-4">😞</div>
        <h3 className="text-2xl font-bold text-red-500 mb-6">{error || 'Sản phẩm không tồn tại'}</h3>
        <Link 
          to="/products" 
          className="px-8 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
        >
          ← Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  // Main content
  const handleImageClick = (index) => setCurrentImageIndex(index);
  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? product.gallaries.length - 1 : prev - 1
    );
  };
  const handleNextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === product.gallaries.length - 1 ? 0 : prev + 1
    );
  };

  const finalPrice = product.sale_price || product.price;
  const originalPrice = product.sale_price ? product.price : null;
  const discountPercent = originalPrice ? 
    Math.round(((originalPrice - finalPrice) / originalPrice) * 100) : 0;
  const stockStatus = getStockStatus(product.quantity);

  const images = [product.thumbnail, ...product.gallaries].filter(Boolean);
  const currentImage = images[currentImageIndex] || product.thumbnail;

  const handleQuantityChange = (type) => {
    if (type === 'decrease') {
      if (quantity > 1) setQuantity(quantity - 1);
    } else {
      if (quantity < product.quantity) setQuantity(quantity + 1);
    }
  };

  return (
    <div className="bg-white min-h-screen" >
      {/* Breadcrumb */}
      <nav c>
        <div className="bg-gray-50 py-2 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 text-xs text-gray-500">
            <a href="/" className="hover:text-orange-500">Trang chủ</a>
            <span className="mx-2">/</span>
            <span className="text-gray-400">{product.category_name}</span>
            <span className="mx-2">/</span>
            <span className="text-gray-400">{product.name}</span>
          </div>
        </div>
      </nav>
      <div className="max-w-6xl py-2 mx-auto bg-white font-sans text-[#333]">
        <div className="flex flex-col md:flex-row gap-6">
        {/* --- CỘT TRÁI: HÌNH ẢNH --- */}
        <div className="w-full md:w-[40%] sticky top-4 ">
          <div className="relative group border border-gray-200 rounded-sm overflow-hidden mb-4 aspect-square bg-gray-50">
            <img 
              src={currentImage} 
              alt={product.name} 
              className="w-full h-full object-contain p-4 hover:scale-105 transition-transform duration-300"
            />
            
            {/* Nút điều hướng ảnh */}
            <button
              onClick={handlePrevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
              disabled={images.length <= 1}
            >
              ‹
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
              disabled={images.length <= 1}
            >
              ›
            </button>
          </div>

          {/* Gallery ảnh nhỏ */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
              {images.map((img, index) => (
                <button 
                  key={index}
                  onClick={() => handleImageClick(index)}
                  className={`w-20 h-20 border-2 rounded-sm overflow-hidden flex-shrink-0 transition-all duration-200 hover:scale-105 ${
                    currentImageIndex === index 
                      ? 'border-blue-500 ring-2 ring-blue-200 shadow-md' 
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" alt="thumbnail" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* --- CỘT PHẢI: THÔNG TIN --- */}
        <div className="w-full md:w-[55%] space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 uppercase tracking-wide">
            {product.name}
          </h1>
          
          {/* Mô tả ngắn */}
          {product.short_description && (
            <div className="text-[15px] leading-relaxed space-y-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p>{product.short_description}</p>
            </div>
          )}

          <div className="text-[15px] leading-relaxed space-y-4">
            {/* Thông tin bổ sung */}
            <div className="space-y-2">
              <p>
                <span className="bg-[#33a2fb] text-white px-2 py-0.5 font-bold mr-2 text-xs">Cân nặng:</span> 
                <span className="text-[#33a2fb] font-medium">500 gram</span>
              </p>
              <p><span className="font-bold">Quy cách đóng gói:</span> Hút chân không và giao hàng tận nơi.</p>
              
              {/* Tình trạng kho */}
              <p className="flex items-center">
                <span className="font-bold mr-2">Trạng thái:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${stockStatus.class}`}>
                  {stockStatus.text}
                </span>
              </p>
            </div>
          </div>

          {/* Giá gốc */}
          <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
            <span className="font-bold text-lg">Giá:</span>
            <span className="text-xl font-bold text-[#d0021b] tracking-wide">
              {formatPrice(finalPrice)}
            </span>
          </div>

          {/* Thanh giá nổi bật */}
          <div className="bg-[#fdf5f5] p-4 md:p-6 rounded-lg flex items-center justify-between border-l-4 border-red-400 shadow-sm">
            <div className="flex flex-col sm:flex-row items-baseline gap-4">
              <span className="text-2xl md:text-3xl font-black text-[#2b4d91] tracking-wide">
                {formatPrice(finalPrice)}
              </span>
              {originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
            {discountPercent > 0 && (
              <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-sm">
                -{discountPercent}%
              </span>
            )}
          </div>

          {/* Chọn số lượng */}
          <div className="flex items-center gap-4 pt-4">
            <span className="text-sm font-bold whitespace-nowrap">Số lượng:</span>
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden shadow-sm">
              <button 
                onClick={() => handleQuantityChange('decrease')}
                className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={quantity <= 1}
              >
                -
              </button>
              <input 
                type="text" 
                value={quantity} 
                className="w-16 text-center text-lg font-bold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 py-2" 
                readOnly 
              />
              <button 
                onClick={() => handleQuantityChange('increase')}
                className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={quantity >= product.quantity}
              >
                +
              </button>
            </div>
            <span className="text-sm text-gray-500">
              Còn {product.quantity} sản phẩm
            </span>
          </div>

          <p className="text-[13px] italic text-gray-500 leading-snug bg-yellow-50 p-3 rounded-md">
            "Do đặc tính sản phẩm nên trọng lượng thực tế có thể chênh lệch so với số lượng bạn đặt hàng."
          </p>

          {/* Nút hành động */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 md:w-[40%]">
            <button 
              className="flex-1 bg-[#f58220] hover:bg-[#e67310] text-white font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 uppercase tracking-wide text-sm disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none"
              disabled={product.quantity === 0}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Thêm vào giỏ hàng
            </button>
            {/* <button className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 uppercase tracking-wide text-sm">
              Mua ngay
            </button> */}
          </div>
        </div>
      </div>

      {/* --- PHẦN MÔ TẢ DƯỚI CÙNG --- */}
      {product.description && (
        <div className="mt-16">
          <div className="inline-block border border-gray-200 border-b-transparent px-6 py-3 text-sm font-bold text-gray-600 bg-white relative z-10 -mb-px">
            MÔ TẢ SẢN PHẨM
          </div>
          <div className="border border-gray-200 border-t-0 p-8 rounded-b-lg bg-white min-h-[200px]">
            <div 
              className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.description }} 
            />
          </div>
        </div>
      )}
      </div>
      
    </div>
  );
};

export default ProductDetail;