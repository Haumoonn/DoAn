import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function EditUser() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        username: '', 
        email: '', 
        password: '',
        role: 'user' 
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/users/${id}`);
                if (response.data.success) {
                    const userData = response.data.data;
                    setFormData({
                        username: userData.username || '',
                        email: userData.email || '',
                        password: userData.password || '',
                        role: userData.role || 'user'
                    });
                }
            } catch (error) {
                console.error("Lỗi fetch:", error);
                alert(error.response?.data?.message || "Không thể tải dữ liệu người dùng");
                navigate('/Users');
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id, navigate]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    const handleResetPassword = async () => {
    if (window.confirm("Bạn có chắc chắn muốn đặt lại mật khẩu về mặc định (12345678)?")) {
        try {
            const res = await axios.put(`http://localhost:5000/api/users/${id}/reset-password`);
            if (res.data.success) {
                alert(res.data.message);
            }
        } catch (error) {
            alert("Không thể reset mật khẩu");
        }
    }
};
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Chỉ gửi thông tin cần thiết lên server (hoặc gửi cả object nếu server đã xử lý)
            const res = await axios.put(`http://localhost:5000/api/users/${id}`, formData);
            if (res.data.success) {
                alert("Cập nhật quyền hạn thành công!");
                navigate('/Users'); 
            }
        } catch (error) {
            console.error("Lỗi update:", error);
            alert(error.response?.data?.message || "Lỗi khi cập nhật");
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Đang tải dữ liệu...</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Chỉnh sửa thành viên</h1>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Trường Username - KHÓA */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">Tên đăng nhập (Username)</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            readOnly // Ngăn người dùng chỉnh sửa
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">* Tên đăng nhập không thể thay đổi</p>
                    </div>

                    {/* Trường Email - KHÓA */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">Địa chỉ Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly // Ngăn người dùng chỉnh sửa
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">* Email không thể thay đổi</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">số điện thoại</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly // Ngăn người dùng chỉnh sửa
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">* Email không thể thay đổi</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">mật khẩu</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            className="w-500 px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
                        />
                        <button
                            type="button"
                            onClick={handleResetPassword}
                            className="px-4 py-2 bg-orange-100 text-orange-600 font-medium rounded-xl hover:bg-orange-200 transition-colors"
                        >
                            Reset
                        </button>
                    </div>

                    {/* Trường Role - CHO PHÉP SỬA */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-600 mb-2">Quyền hạn (Role)</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        >
                            <option value="user">Người dùng (User)</option>
                            <option value="admin">Quản trị viên (Admin)</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-4 pt-6 border-t border-gray-100">
                        <button
                            type="submit"
                            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all"
                        >   
                            Lưu thay đổi
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/Users')}
                            className="px-8 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold rounded-xl transition-all"
                        >
                            Hủy bỏ
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}