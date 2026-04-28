import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

// Tạo axios instance với JWT interceptor
const apiClient = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Request interceptor để thêm JWT token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor để xử lý token hết hạn
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token hết hạn, redirect về login
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [currentPage, setCurrentPage] = useState(1);
    const categoriesPerPage = 10;

    // State cho Modal và Form
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const [newStatus, setNewStatus] = useState(true);
    
    // State để quản lý chế độ Sửa
    const [editingId, setEditingId] = useState(null); 

    const API_URL = '/categories'; // Sử dụng relative URL vì đã set baseURL

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            const response = await apiClient.get(API_URL);
            if (response.data.success) {
                setCategories(response.data.data);
                setCurrentPage(1);
            }
        } catch (error) {
            console.error("Lỗi:", error);
            if (error.response?.status !== 401) {
                alert("Không thể tải danh sách danh mục!");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchCategories(); }, [fetchCategories]);

    // Hàm mở modal để Sửa
    const openEditModal = (cat) => {
        setEditingId(cat.id);
        setNewName(cat.name);
        setNewStatus(cat.status === 1 || cat.status === true);
        setIsModalOpen(true);
    };

    // Hàm đóng modal và reset form
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setNewName('');
        setNewStatus(true);
    };

    // Hàm xử lý Lưu (Dùng chung cho cả Thêm và Sửa)
    const handleSaveCategory = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // Cập nhật (PUT)
                const response = await apiClient.put(`${API_URL}/${editingId}`, {
                    name: newName,
                    status: newStatus
                });
                if (response.data.success) alert("Cập nhật thành công!");
            } else {
                // Thêm mới (POST)
                const response = await apiClient.post(API_URL, {
                    name: newName,
                    status: newStatus
                });
                if (response.data.success) alert("Thêm thành công!");
            }
            
            closeModal();
            fetchCategories();
        } catch (error) {
            console.error("Lỗi:", error);
            alert("Lỗi: " + (error.response?.data?.message || "Có lỗi xảy ra"));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
            try {
                await apiClient.delete(`${API_URL}/${id}`);
                fetchCategories();
                alert("Xóa thành công!");
            } catch (error) {
                console.error("Xóa lỗi:", error);
                alert("Xóa thất bại: " + (error.response?.data?.message || "Có lỗi xảy ra"));
            }
        }
    };

    // PHÂN TRANG LOGIC (giữ nguyên)
    const indexOfLastCategory = currentPage * categoriesPerPage;
    const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage;
    const currentCategories = categories.slice(indexOfFirstCategory, indexOfLastCategory);
    const totalPages = Math.ceil(categories.length / categoriesPerPage);
    
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) return <div className="p-5 text-center text-xl">Đang tải dữ liệu...</div>;

    return (
        // JSX giữ nguyên hoàn toàn - không thay đổi CSS
        <div className="p-5 bg-gray-50 min-h-screen">
            <h1 className="text-3xl mb-6 font-bold text-gray-800">Categories</h1>
            
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#4880FF] hover:bg-[#3666d9] text-white px-5 py-2.5 rounded-lg mb-5 shadow-sm font-medium transition-all"
            >
                + Thêm loại sản phẩm mới
            </button>

            {/* THỐNG KÊ PHÂN TRANG */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Hiển thị {indexOfFirstCategory + 1}-{Math.min(indexOfLastCategory, categories.length)} 
                        trong {categories.length} danh mục
                    </div>
                </div>
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-96 shadow-xl border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editingId ? 'Sửa danh mục' : 'Thêm danh mục mới'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        <form onSubmit={handleSaveCategory}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-600 mb-1">Tên danh mục</label>
                                <input 
                                    type="text"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    placeholder="Nhập tên danh mục..."
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                                    required
                                />
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-600 mb-2">Trạng thái</label>
                                <div className="flex items-center">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={newStatus}
                                            onChange={() => setNewStatus(!newStatus)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4880FF]"></div>
                                        <span className="ml-3 text-sm font-medium text-gray-700">
                                            {newStatus ? 'Hoạt động' : 'Tạm khóa'}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <button 
                                type="submit"
                                className="w-full bg-[#4880FF] text-white py-2.5 rounded-lg font-semibold hover:bg-[#3666d9] transition-all shadow-md"
                            >
                                {editingId ? 'Cập nhật' : 'Thêm mới'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">STT</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Tên danh mục</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Trạng thái</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Ngày tạo</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {currentCategories.length > 0 ? (
                            currentCategories.map((cat, index) => (
                                <tr key={cat.id} className="hover:bg-blue-50/50 transition-colors">
                                    <td className="px-6 py-4 text-gray-700 font-medium">
                                        {(currentPage - 1) * categoriesPerPage + index + 1}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700 font-semibold">{cat.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                            cat.status ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                        }`}>
                                            {cat.status ? 'Hoạt động' : 'Tạm khóa'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {new Date(cat.created_at || cat.createdAt).toLocaleDateString('vi-VN')}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-3">
                                            <button 
                                                onClick={() => openEditModal(cat)}
                                                className="px-4 py-1.5 bg-[#4880FF] text-white text-sm font-medium rounded-md hover:bg-[#3666d9] transition-all shadow-sm"
                                            >
                                                Sửa
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(cat.id)}
                                                className="px-4 py-1.5 bg-red-50 text-red-600 text-sm font-medium border border-red-100 rounded-md hover:bg-red-600 hover:text-white transition-all"
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                                    {categories.length === 0 
                                        ? "Không có danh mục nào" 
                                        : `Không có danh mục nào trên trang ${currentPage}`
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* PHÂN TRANG */}
            {categories.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="text-sm text-gray-600">
                            Trang {currentPage} / {totalPages} • {categories.length} danh mục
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