import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // State cho phân trang và lọc
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState('Tất cả');
    const [categories, setCategories] = useState(['Tất cả']);
    const productsPerPage = 10;

    // 1. Lấy danh sách categories
    const fetchCategories = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/categories');
            if (response.data.success) {
                const categoryNames = ['Tất cả', ...response.data.data.map(cat => cat.name)];
                setCategories(categoryNames);
            }
        } catch (error) {
            console.error('Lỗi lấy categories:', error);
            // Fallback
            setCategories(['Tất cả', 'Mực Khô size vừa', 'Mực Khô size lớn', 'Hải sản rim', 'Mắm', 'Cá khô', 'Sản phẩm khác']);
        }
    }, []);

    // 2. Hàm lấy danh sách sản phẩm (API đã filter server-side)
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            let url = 'http://localhost:5000/api/products';
            
            if (selectedCategory !== 'Tất cả') {
                url += `?category_name=${encodeURIComponent(selectedCategory)}`;
            }
            
            const response = await axios.get(url);
            if (response.data.success) {
                setProducts(response.data.data);
            }
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu:", error);
        } finally {
            setLoading(false);
        }
    }, [selectedCategory]);

    // Load data khi mount
    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, []);

    // Refetch khi đổi category
    useEffect(() => {
        fetchProducts();
        setCurrentPage(1);
    }, [selectedCategory, fetchProducts]);

    // Phân trang logic
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
    const totalPages = Math.ceil(products.length / productsPerPage);

    // 3. Hàm chuyển trang
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // 4. Hàm xóa sản phẩm
    const handleDelete = async (id) => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            alert("Bạn đã hết phiên đăng nhập!");
            navigate('/login');
            return;
        }

        if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
            try {
                const response = await axios.delete(`http://localhost:5000/api/products/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    alert("Xóa sản phẩm thành công!");
                    fetchProducts();
                    setCurrentPage(1);
                }
            } catch (error) {
                const message = error.response?.data?.message || "Xóa thất bại!";
                alert(message);
                if (error.response?.status === 401) navigate('/login');
            }
        }
    };

    if (loading) return <div className="p-10 text-center text-xl">Đang tải dữ liệu...</div>;

    return (
        <div className="p-5 bg-gray-50 min-h-screen">
            <h1 className="text-3xl mb-6 font-bold text-gray-800">Quản lý sản phẩm</h1>

            <button 
                onClick={() => navigate('/products/create')} 
                className="bg-[#4880FF] hover:bg-[#3666d9] text-white px-5 py-2.5 rounded-lg mb-5 shadow-sm font-medium transition-all"
            >
                + Thêm sản phẩm mới
            </button>

            {/* Bộ lọc */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium text-gray-700">Lọc theo loại:</label>
                        <select 
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#4880FF] focus:border-transparent text-sm bg-white shadow-sm"
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="text-sm text-gray-600">
                        Hiển thị {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, products.length)} trong {products.length} sản phẩm
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">STT</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Ảnh</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Tên sản phẩm</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Giá</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase text-center">Trạng thái</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {currentProducts.map((item, index) => (
                            <tr key={item.id || index} className="hover:bg-blue-50/50 transition-colors">
                                <td className="px-6 py-4 text-gray-700 font-medium">
                                    {(currentPage - 1) * productsPerPage + index + 1}
                                </td>
                                <td className="px-6 py-4">
                                    <img 
                                        src={item.thumbnail || 'https://via.placeholder.com/80'} 
                                        alt={item.name} 
                                        className="w-16 h-12 object-cover rounded border"
                                    />
                                </td>
                                <td className="px-6 py-4 text-gray-700 font-semibold">{item.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                    <p>Gốc: <span className="font-medium text-gray-900">{item.price?.toLocaleString()}đ</span></p>
                                    {item.sale_price && (
                                        <p className="text-red-500 font-bold">KM: {item.sale_price?.toLocaleString()}đ</p>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.status ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                                        {item.status ? 'Công khai' : 'Đang ẩn'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-end gap-3">
                                        <button 
                                            onClick={() => navigate(`/products/${item.id}`)}
                                            className="px-4 py-1.5 bg-[#4880FF] text-white text-sm font-medium rounded-md hover:bg-[#3666d9] transition-all shadow-sm"
                                        >
                                            Sửa
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(item.id)}
                                            className="px-4 py-1.5 bg-red-50 text-red-600 text-sm font-medium border border-red-100 rounded-md hover:bg-red-600 hover:text-white transition-all"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                {products.length === 0 && (
                    <div className="p-10 text-center text-gray-500">
                        Không tìm thấy sản phẩm nào {selectedCategory !== 'Tất cả' && `thuộc loại "${selectedCategory}"`}.
                    </div>
                )}
            </div>

            {/* ✅ PHÂN TRANG - CHỈ HIỆN KHI > 10 SẢN PHẨM */}
            {products.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="text-sm text-gray-600">
                            Trang {currentPage} / {totalPages} • {products.length} sản phẩm
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Trước
                            </button>
                            
                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                const pageNum = currentPage <= 3 
                                    ? i + 1 
                                    : totalPages - 4 + i;
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => paginate(pageNum)}
                                        className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                                            currentPage === pageNum
                                                ? 'bg-[#4880FF] text-white shadow-sm'
                                                : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                            
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Sau
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}