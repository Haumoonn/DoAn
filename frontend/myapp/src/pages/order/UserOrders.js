import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import ProfileSidebar from "../../components/ui/ProfileSidebar";

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  // ✅ fetchOrders - Dùng URL cũ + Error handling + product_count
  const fetchOrders = useCallback(async () => {
    if (!user?.id || !token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // ✅ URL cũ - Đã có route sẵn
      let url = `http://localhost:5000/api/orders/user/${user.id}?page=${page}`;
      if (statusFilter) url += `&status=${statusFilter}`;

      console.log('Fetching URL:', url);

      const res = await fetch(url, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const result = await res.json();
      console.log('API Response:', result);

      const ordersData = Array.isArray(result.data) ? result.data : [];
      const paginationData = result.pagination || {};

      setOrders(ordersData);
      setPagination({
        ...paginationData,
        pages: Math.ceil((paginationData.total || 0) / (paginationData.limit || 10))
      });
      
    } catch (err) {
      console.error("Lỗi kết nối API:", err);
      setOrders([]);
      setPagination({ current: 1, pages: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [user?.id, page, statusFilter, token]);

  // ✅ FIX ESLint - Thêm fetchOrders vào dependency
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const statusColor = (status) => {
    switch (status) {
      case "pending": case "Chờ xác nhận": return "bg-yellow-100 text-yellow-700";
      case "processing": case "Đang xử lý": return "bg-blue-100 text-blue-700";
      case "completed": case "Đã giao": return "bg-green-100 text-green-700";
      case "cancelled": case "Đã hủy": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) return <p className="p-6">Đang tải đơn hàng...</p>;

  return (
    <div className="bg-gray-50 min-h-screen pb-10">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4 text-sm text-gray-500">
        Trang chủ / <span className="text-gray-800">Đơn hàng</span>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Title */}
        <h1 className="text-2xl font-bold text-center uppercase my-8 tracking-wider">
          Quản lý đơn hàng
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* ProfileSidebar */}
          <ProfileSidebar activeTab="orders" />
          
          {/* Main Content */}
          <main className="flex-1 bg-white p-8 rounded shadow-sm border border-gray-100">
            {/* Filter */}
            <div className="flex justify-between items-center mb-6">
              <div></div>
              <select
                className="border p-2 rounded"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Tất cả</option>
                <option value="pending">Chờ xác nhận</option>
                <option value="completed">Đã giao</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
              <p className="text-center text-gray-500 py-12">Không có đơn hàng</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold">#ORDER-{order.id}</p>
                      <p className="text-gray-500 text-sm">
                        {new Date(order.created_at).toLocaleString("vi-VN")}
                      </p>
                      {/* ✅ HIỂN THỊ product_count từ API */}
                      <p className="text-sm text-gray-600 mt-1">
                        {order.product_count || 0} sản phẩm
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4 text-right min-w-[140px]">
                      <div>
                        <p className="font-bold text-blue-600 text-lg">
                          {Number(order.total || 0).toLocaleString()}đ
                        </p>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <Link
                        to={`/orders/${order.id}`}
                        className="text-blue-500 hover:underline whitespace-nowrap text-sm font-medium"
                      >
                        Chi tiết
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination?.pages > 1 && (
              <div className="flex gap-2 mt-12 justify-center">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Prev
                </button>

                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`px-4 py-2 border rounded font-medium ${
                      page === i + 1 
                        ? "bg-black text-white" 
                        : "hover:bg-gray-100 text-gray-700"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;