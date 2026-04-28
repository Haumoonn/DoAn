import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { XMarkIcon } from '@heroicons/react/24/outline';

export default function OrderDetail() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ✅ STATE CHO MODAL CẬP NHẬT TRẠNG THÁI
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState(false);
    

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setLoading(true);
                const res = await fetch(`http://localhost:5000/api/orders/${id}`);
                const data = await res.json();
                
                if (data.success) {
                    setOrder(data.data);
                    setNewStatus(data.data.status);
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError('Lỗi tải đơn hàng');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchOrder();
    }, [id]);

    // ✅ HÀM CẬP NHẬT TRẠNG THÁI
    const handleUpdateStatus = async () => {
        try {
            setUpdatingStatus(true);
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`http://localhost:5000/api/orders/status/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            
            const data = await res.json();
            if (data.success) {
                setOrder(prev => ({ ...prev, status: newStatus }));
                alert('Cập nhật trạng thái thành công!');
                setIsStatusModalOpen(false);
            } else {
                alert('Cập nhật thất bại!');
            }
        } catch (err) {
            alert('Lỗi kết nối!');
        } finally {
            setUpdatingStatus(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-orange-100 text-orange-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    // ✅ MODAL COMPONENT - FIX LỖI NULL
    const UpdateOrderStatusModal = () => {
        // ✅ KIỂM TRA ORDER TRƯỚC KHI RENDER
        if (!isStatusModalOpen || !order) return null;

        const statusOptions = [
            { value: 'pending', label: '⏳ Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
            { value: 'confirmed', label: '✅ Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
            { value: 'completed', label: '🎉 Hoàn thành', color: 'bg-green-100 text-green-800' },
            { value: 'cancelled', label: '❌ Đã hủy', color: 'bg-red-100 text-red-800' }
        ];

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">Cập nhật trạng thái đơn hàng</h2>
                            <button
                                onClick={() => setIsStatusModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                            >
                                <XMarkIcon className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                            <div className="font-medium text-gray-900 mb-1">Đơn hàng #{order.id}</div>
                            <div className="text-sm text-gray-500">{order.user_info?.username || 'Khách'}</div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Trạng thái mới
                                </label>
                                <select
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                        <button
                            onClick={() => setIsStatusModalOpen(false)}
                            disabled={updatingStatus}
                            className="px-5 py-2.5 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50"
                        >
                            Hủy
                        </button>
                        <button
                            onClick={handleUpdateStatus}
                            disabled={updatingStatus || !newStatus}
                            className="px-5 py-2.5 bg-[#4880FF] hover:bg-[#3666d9] text-white font-medium rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {updatingStatus ? 'Đang cập nhật...' : 'Cập nhật'}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="text-lg text-gray-600 animate-pulse">Đang tải...</div>
        </div>
    );

    if (error || !order) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full">
                <div className="text-4xl mb-4">❌</div>
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Không tìm thấy</h1>
                <Link to="/orders" className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all">
                    ← Quay lại
                </Link>
            </div>
        </div>
    );

    return (
       <div className="p-4 md:p-8 bg-slate-50 min-h-screen font-sans text-slate-900">
  {/* Header Section */}
  <div className="max-w-6xl mx-auto mb-8">
    <Link 
      to="/orders"
      className="group inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-6"
    >
      <div className="p-1.5 rounded-full group-hover:bg-blue-50">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </div>
      <span className="font-medium">Danh sách đơn hàng</span>
    </Link>
    
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Đơn hàng #{order.id}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
            {order.status}
          </span>
        </div>
        <p className="text-slate-500 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Ngày đặt: {new Date(order.created_at).toLocaleDateString('vi-VN')}
        </p>
      </div>
      <div className="text-left md:text-right border-t md:border-t-0 pt-4 md:pt-0">
        <div className="text-sm text-slate-500 font-medium">Tổng thanh toán</div>
        <div className="text-3xl font-black text-blue-600">
          {parseFloat(order.total).toLocaleString('vi-VN')}đ
        </div>
      </div>
    </div>
  </div>

  <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
    {/* CỘT TRÁI: Thông tin khách hàng & Thanh toán (Chiếm 1 phần) */}
    <div className="lg:col-span-1 space-y-6">
      {/* Customer Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Khách hàng</h3>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
            {order.user_info?.username?.[0]?.toUpperCase() || 'K'}
          </div>
          <div>
            <div className="font-bold text-slate-900">{order.user_info?.username || 'Khách lẻ'}</div>
            <div className="text-sm text-slate-500">{order.user_info?.email || '---'}</div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="opacity-50">📱</span> {order.user_info?.phone || '---'}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="opacity-50">💳</span> {order.payment_method?.replace('_', ' ') || 'Tiền mặt'}
          </div>
        </div>
      </div>

      {/* Note Card */}
      <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
        <h3 className="text-sm font-bold text-amber-800 uppercase tracking-widest mb-2 flex items-center gap-2">
          <span>📝</span> Ghi chú
        </h3>
        <p className="text-amber-900 text-sm italic leading-relaxed">
          {order.note || 'Không có ghi chú nào cho đơn hàng này.'}
        </p>
      </div>
    </div>

    {/* CỘT PHẢI: Danh sách sản phẩm (Chiếm 2 phần) */}
    <div className="lg:col-span-2 space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <span>📦</span> Sản phẩm ({order.products.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {order.products.map((product) => (
            <div key={product.id} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <img 
                  src={product.image_url || '/placeholder.jpg'} 
                  className="w-20 h-20 object-cover rounded-xl shadow-sm border border-slate-200"
                  alt={product.name}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 truncate">{product.name}</h4>
                  <p className="text-sm text-slate-500 font-medium">
                    {parseFloat(product.price).toLocaleString()}đ x {product.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">
                    {(product.subtotal || product.price * product.quantity).toLocaleString()}đ
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-1">
        <button
          onClick={() => setIsStatusModalOpen(true)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95"
        >
          Cập nhật trạng thái
        </button>
        <Link
          to={`/orders/${order.id}/edit`}
          className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-bold py-3 px-6 rounded-xl border border-slate-200 text-center transition-all active:scale-95"
        >
            In hóa đơn
        </Link>
      </div>
    </div>
  </div>

  <UpdateOrderStatusModal />
</div>
    );
}