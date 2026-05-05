import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function UserDetailEdit() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [user, setUser] = useState(null);
    const [role, setRole] = useState('user');

    const token = localStorage.getItem('token');
    const authHeader = React.useMemo(() => ({
        headers: { Authorization: `Bearer ${token}` }
    }), [token]);
    // ✅ Fetch user
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get(
                    `http://localhost:5000/api/users/${id}`,
                    authHeader
                );
                if (res.data.success) {
                    setUser(res.data.data);
                    setRole(res.data.data.role || 'user');
                }
            } catch (err) {
                alert(err.response?.data?.message || 'Không thể tải dữ liệu');
                navigate('/Users');
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id,authHeader,navigate,token]);

    // ✅ Lưu role
    const handleSave = async () => {
        try {
            setUpdating(true);
            const res = await axios.put(
                `http://localhost:5000/api/users/${id}`,
                { role },
                authHeader
            );
            if (res.data.success) alert('Cập nhật thành công!');
        } catch (err) {
            alert(err.response?.data?.message || 'Lỗi khi cập nhật');
        } finally {
            setUpdating(false);
        }
    };

    // ✅ Reset mật khẩu
    // const handleResetPassword = async () => {
    //     if (!window.confirm('Đặt lại mật khẩu về mặc định (12345678)?')) return;
    //     try {
    //         const res = await axios.put(
    //             `http://localhost:5000/api/users/${id}/reset-password`,
    //             {},
    //             authHeader
    //         );
    //         if (res.data.success) alert(res.data.message);
    //     } catch {
    //         alert('Không thể reset mật khẩu');
    //     }
    // };

    // ✅ Format ngày
    const formatDate = (iso) =>
        iso ? new Date(iso).toLocaleDateString('vi-VN') : '—';

    // ✅ Avatar initials
    const getInitials = (name = '') => {
        const parts = name.trim().split(' ');
        return parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : name.slice(0, 2).toUpperCase();
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-sm text-gray-400">Đang tải...</p>
        </div>
    );

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex items-start justify-center pt-12 px-4">
            <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                {/* ── Header ── */}
                <div className="bg-gray-50 border-b border-gray-100 px-6 py-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 font-medium text-sm flex-shrink-0">
                        {getInitials(user.username)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold text-gray-800 truncate">
                            {user.username}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Tham gia: {formatDate(user.created_at)}
                        </p>
                    </div>
                    <RoleBadge role={user.role} />
                </div>

                <div className="px-6 py-5 space-y-5">

                    {/* ── Thông tin chỉ đọc ── */}
                    <div>
                        <SectionLabel>Thông tin tài khoản</SectionLabel>
                        <InfoRow label="Tên đăng nhập" value={user.username} />
                        <InfoRow label="Giới tính" value={user.gioi_tinh} />
                        <InfoRow label="Số điện thoại" value={user.phone} />
                        <InfoRow label="Địa chỉ" value={user.address} />
                        <InfoRow label="Email"          value={user.email}    last />
                    </div>
                    <div>
                        <SectionLabel>Chỉnh sửa</SectionLabel>

                        {/* Role */}
                        <div className="mb-4">
                            <label className="block text-xs text-gray-500 mb-1.5">
                                Quyền hạn
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                <option value="user">Người dùng (user)</option>
                                <option value="admin">Quản trị viên (admin)</option>
                            </select>
                        </div>

                        {/* Reset mật khẩu */}
                        {/* <div>
                            <label className="block text-xs text-gray-500 mb-1.5">
                                Mật khẩu
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="password"
                                    value="••••••••"
                                    readOnly
                                    className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-400 cursor-not-allowed outline-none"
                                />
                                <button
                                    onClick={handleResetPassword}
                                    className="px-3 py-2 text-xs font-medium text-orange-600 bg-orange-50 border border-orange-100 rounded-lg hover:bg-orange-100 transition-colors whitespace-nowrap"
                                >
                                    Reset
                                </button>
                            </div>
                        </div> */}
                    </div>
                </div>

                {/* ── Actions ── */}
                <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
                    <button
                        onClick={handleSave}
                        disabled={updating}
                        className={`flex-1 py-2 text-sm font-medium text-white rounded-lg transition-colors
                            ${updating
                                ? 'bg-blue-300 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        {updating ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                    <button
                        onClick={() => navigate('/Users')}
                        className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Quay lại
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Sub-components ──

function SectionLabel({ children }) {
    return (
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {children}
        </p>
    );
}

function InfoRow({ label, value, last = false }) {
    return (
        <div className={`flex justify-between items-center py-2.5 ${!last ? 'border-b border-gray-100' : ''}`}>
            <span className="text-sm text-gray-400">{label}</span>
            <span className="text-sm text-gray-800">{value || '—'}</span>
        </div>
    );
}

function RoleBadge({ role }) {
    const isAdmin = role === 'admin';
    return (
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full
            ${isAdmin
                ? 'bg-blue-50 text-blue-700'
                : 'bg-green-50 text-green-700'}`}>
            {role || 'user'}
        </span>
    );
}