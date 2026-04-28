import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // ✅ State cho phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 10;

    // 1. Hàm lấy danh sách người dùng
    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/users');
            // Kiểm tra cấu trúc data trả về từ Backend (success: true, data: rows)
            setUsers(response.data.data);
            setCurrentPage(1); // Reset về trang 1 khi reload data
        } catch (error) {
            console.error("Lỗi khi lấy danh sách người dùng:", error);
            alert("Không thể tải danh sách người dùng");
        } finally {
            setLoading(false);
        }
    }, []);

    // 2. Gọi API lần đầu khi component mount
    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // ✅ Phân trang logic
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(users.length / usersPerPage);

    // ✅ Hàm chuyển trang
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // 3. Hàm xử lý xóa người dùng
    const handleDelete = async (id, username) => {
        if (window.confirm(`Bạn có chắc chắn muốn xóa người dùng "${username}" không?`)) {
            try {
                const res = await axios.delete(`http://localhost:5000/api/users/${id}`);
                if (res.data.success) {
                    alert("Xóa thành công!");
                    fetchUsers(); // Tải lại danh sách sau khi xóa
                }
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Lỗi: " + (error.response?.data?.message || "Không thể xóa"));
            }
        }
    };

    if (loading) return <div className="p-5 text-center">Đang tải dữ liệu...</div>;

    return (
        <div className="p-5 bg-gray-50 min-h-screen">
            <h1 className="text-3xl mb-6 font-bold text-gray-800">Users</h1>

            {/* ✅ THÔNG TIN PHÂN TRANG & THỐNG KÊ */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Hiển thị {indexOfFirstUser + 1} - {Math.min(indexOfLastUser, users.length)} trong {users.length} người dùng
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">STT</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Username</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Email</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Số điện thoại</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase">Role</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {currentUsers.length > 0 ? (
                            currentUsers.map((user, index) => (
                                <tr key={user.id} className="hover:bg-blue-50/50 transition-colors">
                                    <td className="px-6 py-4 text-gray-700 font-medium">
                                        {(currentPage - 1) * usersPerPage + index + 1}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">{user.username}</td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">{user.email}</td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">{user.phone || 'N/A'}</td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">{user.role}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-3">
                                            <button 
                                                className="px-4 py-1.5 bg-[#4880FF] text-white text-sm font-medium rounded-md hover:bg-[#3666d9] transition-all shadow-sm"
                                                onClick={() => navigate(`/users/edit/${user.id}`)}
                                            >
                                                Xem/Sửa
                                            </button>
                                            <button 
                                                className="px-4 py-1.5 bg-red-50 text-red-600 text-sm font-medium border border-red-100 rounded-md hover:bg-red-600 hover:text-white transition-all"
                                                onClick={() => handleDelete(user.id, user.username)}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                                    {users.length === 0 
                                        ? "Không có dữ liệu người dùng." 
                                        : `Không có người dùng nào trên trang ${currentPage}`
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ✅ PHÂN TRANG - CHỈ HIỆN KHI > 10 NGƯỜI DÙNG */}
            {users.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="text-sm text-gray-600">
                            Trang {currentPage} / {totalPages} • {users.length} người dùng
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