import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ProfileSidebar from "../../components/ui/ProfileSidebar";

const OrderDetail = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchOrderDetail = async () => {
      try {
        setLoading(true);

        const res = await fetch(`http://localhost:5000/api/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const result = await res.json();

        if (result.success) {
          setOrder(result.data);
        }
      } catch (err) {
        console.error("Lỗi lấy chi tiết đơn:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [id, token]);

  const statusColor = (status) => {
    switch (status) {
      case "pending":
      case "Chờ xác nhận":
        return "bg-yellow-100 text-yellow-700";
      case "processing":
      case "Đang xử lý":
        return "bg-blue-100 text-blue-700";
      case "completed":
      case "Đã giao":
        return "bg-green-100 text-green-700";
      case "cancelled":
      case "Đã hủy":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return <p className="p-6">Đang tải chi tiết đơn hàng...</p>;
  }

  if (!order) {
    return <p className="p-6 text-red-500">Không tìm thấy đơn hàng</p>;
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-10">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4 text-sm text-gray-500">
        Trang chủ /{" "}
        <Link to="/orders" className="hover:underline">
          Đơn hàng
        </Link>{" "}
        / <span className="text-gray-800">Chi tiết</span>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Title */}
        <h1 className="text-2xl font-bold text-center uppercase my-8 tracking-wider">
          Chi tiết đơn hàng
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <ProfileSidebar activeTab="orders" />

          {/* Main */}
          <main className="flex-1 bg-white p-8 rounded shadow-sm border border-gray-100">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
              <div>
                <p className="font-bold text-lg">#ORDER-{order.id}</p>
                <p className="text-gray-500 text-sm">
                  {new Date(order.created_at).toLocaleString("vi-VN")}
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>

            {/* User info */}
            {order.user_info && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Thông tin khách hàng</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Tên: {order.user_info.username}</p>
                  <p>Email: {order.user_info.email}</p>
                  <p>SĐT: {order.user_info.phone}</p>
                </div>
              </div>
            )}

            {/* Product list */}
            <div>
              <h3 className="font-semibold mb-4">Sản phẩm</h3>

              <div className="space-y-4">
                {order.products.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 border p-3 rounded hover:bg-gray-50"
                  >
                    <img
                      src={item.thumbnail || "/default-product.jpg"}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />

                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        SL: {item.quantity}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {Number(item.price).toLocaleString()}đ
                      </p>
                      <p className="font-semibold text-blue-600">
                        {Number(item.subtotal).toLocaleString()}đ
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="mt-8 border-t pt-4 text-right space-y-2">
              <p className="text-gray-600">
                Tổng sản phẩm: {order.products.length}
              </p>
              <p className="text-xl font-bold text-blue-600">
                Tổng tiền: {Number(order.total).toLocaleString()}đ
              </p>
            </div>

            {/* Back */}
            <div className="mt-8">
              <Link
                to="/orders"
                className="text-blue-500 hover:underline text-sm"
              >
                ← Quay lại danh sách đơn hàng
              </Link>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;