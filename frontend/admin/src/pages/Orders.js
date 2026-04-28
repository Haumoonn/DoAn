import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import UpdateOrderStatusModal from './order/updateOrder';
import axios from 'axios';

// ✅ TẠO apiClient với JWT interceptor
const apiClient = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Request interceptor tự động thêm JWT token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor xử lý 401
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('adminToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        current: 1,
        pages: 1,
        total: 0,
        limit: 10
    });
    const [filters, setFilters] = useState({
        status: '',
        start_date: '',
        end_date: ''
    });

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [newStatus, setNewStatus] = useState('');

    // State cho xóa
    const [deletingOrderId, setDeletingOrderId] = useState(null);

    // ✅ FETCH ORDERS - Hoàn chỉnh
    const fetchOrders = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                page,
                limit: pagination.limit,
                ...filters
            };

            const response = await apiClient.get('/orders', { params });
            if (response.data.success) {
                setOrders(response.data.data);
                setPagination(response.data.pagination);
            } else {
                setError(response.data.message || 'Lỗi tải dữ liệu');
            }
        } catch (err) {
            console.error('Fetch orders error:', err);
            setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng');
        } finally {
            setLoading(false);
        }
    }, [pagination.limit, filters]);

    // ✅ HANDLE DELETE ORDER - Hoàn chỉnh với debug
    const handleDeleteOrder = async (orderId) => {
        console.log('🗑️ DELETE ORDER ID:', orderId);
        
        if (!window.confirm(`Bạn có chắc chắn muốn xóa đơn hàng #${orderId}?\n\nChi tiết đơn hàng sẽ bị xóa hoàn toàn!`)) {
            return;
        }

        try {
            setDeletingOrderId(orderId);
            console.log('📤 Sending DELETE /orders/', orderId);
            
            const response = await apiClient.delete(`/orders/${orderId}`);
            console.log('📥 DELETE Response:', response.data);
            
            // Tự động điều chỉnh trang
            const currentOrdersCount = orders.length;
            const isLastItemOnPage = currentOrdersCount === 1 && pagination.current > 1;
            const newPage = isLastItemOnPage ? pagination.current - 1 : pagination.current;
            
            await fetchOrders(newPage);
            alert('✅ Xóa đơn hàng thành công!');
        } catch (err) {
            console.error('❌ Delete error:', {
                message: err.response?.data?.message,
                status: err.response?.status,
                data: err.response?.data
            });
            alert(`❌ ${err.response?.data?.message || 'Lỗi xóa đơn hàng!'}`);
        } finally {
            setDeletingOrderId(null);
        }
    };

    // Load orders on mount
    useEffect(() => {
        fetchOrders(1);
    }, [fetchOrders]);

    // Handle page change
    const handlePageChange = (page) => {
        fetchOrders(page);
    };

    // ✅ HANDLE UPDATE STATUS - Hoàn chỉnh
    const handleUpdateStatus = async () => {
        if (!selectedOrder || !newStatus) {
            alert('Vui lòng chọn trạng thái mới');
            return;
        }

        try {
            setUpdatingStatus(true);
            console.log('🔄 Update status:', selectedOrder.id, '→', newStatus);
            
            const response = await apiClient.patch(`/orders/status/${selectedOrder.id}`, {
                status: newStatus
            });

            if (response.data.success) {
                // Update local state
                const updatedOrder = response.data.data?.order || {
                    ...selectedOrder,
                    status: newStatus
                };
                
                setOrders(prev => prev.map(order => 
                    order.id === selectedOrder.id ? updatedOrder : order
                ));
                
                closeModal();
                alert('✅ Cập nhật trạng thái thành công!');
            } else {
                alert(`❌ ${response.data.message || 'Cập nhật thất bại!'}`);
            }
        } catch (err) {
            console.error('Update status error:', err);
            alert(`❌ ${err.response?.data?.message || 'Lỗi cập nhật trạng thái!'}`);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const openUpdateModal = (order) => {
        setSelectedOrder(order);
        setNewStatus(order.status || '');
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
        setNewStatus('');
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleApplyFilters = () => {
        fetchOrders(1);
    };

    const handleResetFilters = () => {
        setFilters({ status: '', start_date: '', end_date: '' });
        fetchOrders(1);
    };

    if (loading) {
        return (
            <div className="p-5 bg-gray-50 min-h-screen flex items-center justify-center">
                <div className="text-lg text-gray-600 animate-pulse">Đang tải danh sách đơn hàng...</div>
            </div>
        );
    }

    return (
        <div className="p-5 bg-gray-50 min-h-screen">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Quản lý đơn hàng</h1>
                <div className="text-sm text-gray-500">
                    Tổng: <span className="font-bold text-[#4880FF]">{pagination.total}</span> đơn
                </div>
            </div>
            
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái</label>
                        <select 
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="pending">Chờ xác nhận</option>
                            <option value="confirmed">Đã xác nhận</option>
                            <option value="completed">Hoàn thành</option>
                            <option value="cancelled">Đã hủy</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Từ ngày</label>
                        <input 
                            type="date"
                            name="start_date"
                            value={filters.start_date}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Đến ngày</label>
                        <input 
                            type="date"
                            name="end_date"
                            value={filters.end_date}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                        />
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleApplyFilters}
                        className="bg-[#4880FF] hover:bg-[#3666d9] text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm"
                    >
                        Áp dụng bộ lọc
                    </button>
                    <button 
                        onClick={handleResetFilters}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-lg font-medium transition-all"
                    >
                        Xóa bộ lọc
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                    <div className="font-medium">Lỗi:</div>
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                            Hiển thị {((pagination.current - 1) * pagination.limit + 1)} - 
                            {Math.min(pagination.current * pagination.limit, pagination.total)} 
                            trong {pagination.total} đơn hàng
                        </span>
                        <span className="text-sm text-gray-500">
                            Trang {pagination.current} / {pagination.pages}
                        </span>
                    </div>
                </div>

                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">STT</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Mã đơn</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Khách hàng</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Trạng thái</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Tổng tiền</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right">Ngày tạo</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right pr-8">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.map((order, index) => (
                            <tr key={order.id} className="hover:bg-blue-50/50 transition-all duration-200">
                                <td className="px-6 py-4 text-gray-700 font-medium">
                                    {(pagination.current - 1) * pagination.limit + index + 1}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="font-mono text-sm bg-gray-100 px-3 py-1 rounded-full font-medium">
                                        #{order.id}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900">{order.username || 'Khách'}</div>
                                    <div className="text-sm text-gray-500 truncate max-w-xs">{order.email}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                                        order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {order.status === 'pending' ? '⏳ Chờ xác nhận' :
                                         order.status === 'confirmed' ? '✅ Đã xác nhận' :
                                         order.status === 'completed' ? '🎉 Hoàn thành' :
                                         '❌ Đã hủy'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-xl font-bold text-[#4880FF]">
                                        {Number(order.total || 0).toLocaleString('vi-VN')}đ
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="text-sm font-medium text-gray-900">
                                        {new Date(order.created_at).toLocaleDateString('vi-VN')}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {new Date(order.created_at).toLocaleTimeString('vi-VN', { 
                                            hour: '2-digit', 
                                            minute: '2-digit' 
                                        })}
                                    </div>
                                </td>
                                <td className="px-6 py-4 pr-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link 
                                            to={`/orders/${order.id}`}
                                            title="Xem chi tiết"
                                            className="p-2.5 text-gray-400 hover:text-[#4880FF] hover:bg-gray-100 rounded-xl transition-all duration-200"
                                        >
                                            Xem
                                        </Link>
                                        <button 
                                            onClick={() => openUpdateModal(order)}
                                            title="Cập nhật trạng thái"
                                            className="p-2.5 bg-[#4880FF]/90 hover:bg-[#4880FF] text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
                                        >
                                            Sửa
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteOrder(order.id)}
                                            title="Xóa đơn hàng"
                                            disabled={deletingOrderId === order.id}
                                            className="p-2.5 bg-red-50/90 hover:bg-red-100 text-red-600 rounded-xl transition-all duration-200 border border-red-100 hover:border-red-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed group relative"
                                        >
                                            Xóa
                                            {deletingOrderId === order.id && (
                                                <div className="absolute -inset-1 bg-red-500/20 backdrop-blur-sm flex items-center justify-center rounded-xl animate-pulse">
                                                    <div className="w-4 h-4 border-2 border-red-100 border-t-transparent rounded-full animate-spin"></div>
                                                </div>
                                            )}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        
                        {orders.length === 0 && (
                            <tr>
                                <td colSpan="7" className="px-6 py-16 text-center">
                                    <div className="text-2xl text-gray-400 mb-4">📭</div>
                                    <div className="text-lg font-medium text-gray-500 mb-1">Không có đơn hàng nào</div>
                                    <div className="text-sm text-gray-400">Thử thay đổi bộ lọc để xem thêm dữ liệu</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-700">
                            Hiển thị {(pagination.current - 1) * pagination.limit + 1} đến{' '}
                            {Math.min(pagination.current * pagination.limit, pagination.total)} 
                            trong {pagination.total} đơn hàng
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(pagination.current - 1)}
                                disabled={pagination.current === 1}
                                className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white shadow-sm transition-all"
                            >
                                <span className="hidden sm:inline">Trước</span>
                                <span className="sm:hidden">←</span>
                            </button>
                            
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
                                    let pageNum;
                                    if (pagination.pages <= 7) {
                                        pageNum = i + 1;
                                    } else if (pagination.current <= 4) {
                                        pageNum = i + 1;
                                    } else if (pagination.current >= pagination.pages - 3) {
                                        pageNum = pagination.pages - 6 + i;
                                    } else {
                                        pageNum = pagination.current - 3 + i;
                                    }
                                    
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`px-3 py-2 text-sm font-medium rounded-lg transition-all shadow-sm ${
                                                pagination.current === pageNum
                                                    ? 'bg-[#4880FF] text-white shadow-md'
                                                    : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>
                            
                            <button
                                onClick={() => handlePageChange(pagination.current + 1)}
                                disabled={pagination.current === pagination.pages}
                                className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white shadow-sm transition-all"
                            >
                                <span className="hidden sm:inline">Sau</span>
                                <span className="sm:hidden">→</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Update Status Modal */}
            <UpdateOrderStatusModal
                isOpen={isModalOpen}
                onClose={closeModal}
                selectedOrder={selectedOrder}
                newStatus={newStatus}
                onStatusChange={setNewStatus}
                onUpdateStatus={handleUpdateStatus}
                updatingStatus={updatingStatus}
            />
        </div>
    );
}