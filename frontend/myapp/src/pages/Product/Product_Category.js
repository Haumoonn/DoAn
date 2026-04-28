import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const CategoryProducts = () => {
  const { id, slug } = useParams();

  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price || 0);
  };

  // 👉 convert slug -> name (hiển thị đẹp)
  const formatSlugToName = (slug) => {
    if (!slug) return "";
    return slug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        setProducts([]);

        const res = await axios.get(
          `http://localhost:5000/api/products/category/${id}`
        );

        if (!res.data?.success) {
          throw new Error("Không lấy được sản phẩm");
        }

        setProducts(res.data.data);

        // 👉 Ưu tiên slug
        if (slug) {
          setCategoryName(formatSlugToName(slug));
        } 
        // 👉 fallback nếu không có slug
        else if (res.data.data.length > 0) {
          setCategoryName(res.data.data[0].category_name);
        }

      } catch (err) {
        console.error(err);
        setError(err.message || "Lỗi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProducts();
  }, [id, slug]);

  // ================= UI =================

  if (loading) {
    return (
      <div className="min-h-[300px] flex justify-center items-center">
        <p>Đang tải sản phẩm...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-10">
        <p className="text-red-500">{error}</p>
        <Link to="/" className="text-blue-500 underline">
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center p-10">
        <p>Không có sản phẩm trong danh mục này</p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-xs text-gray-500">
          <a href="/" className="hover:text-orange-500">Trang chủ</a>
          <span className="mx-2">/</span>
          <span className="text-gray-400 font-medium">{categoryName}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center mb-4 border-b-2 border-blue-500 w-fit pr-10">
          <h2 className="bg-blue-400 text-white px-6 py-1.5 text-lg font-bold uppercase">
            {categoryName}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {products.map((item) => (
            <div 
              key={item.id} 
              className="group flex flex-col bg-white border border-gray-100 transition-all duration-300 
                         hover:shadow-xl hover:ring-1 hover:ring-orange-500 relative rounded-sm overflow-hidden"
            >
              <Link to={`/products/${item.id}`} className="flex flex-col h-full">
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryProducts;