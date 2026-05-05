import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const SHIPPING_FEE = 30000;
  const { cart: { items, totalItems, totalPrice, isLoading }, removeItem, updateQuantity, clearCart } = useCart();
  const finalTotal = totalPrice + SHIPPING_FEE;

  const [isUpdatingId, setIsUpdatingId] = useState(null);
  const handleQtyChange = async (id, newQty) => {
    setIsUpdatingId(id);
    await updateQuantity(id, newQty);
    setIsUpdatingId(null);
  };


  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    note: '',
    paymentMethod: 'COD'
  });

  // ✅ GỌI API BACKEND (THAY HOÀN TOÀN localStorage giả lập)
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');

        if (!user?.id || !token) {
          console.warn("Chưa đăng nhập");
          return;
        }

        const res = await fetch(`http://localhost:5000/api/users/customers/${user.id}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (!res.ok) {
          const err = await res.json();
          console.error("API lỗi:", err.message);
          return;
        }

        const result = await res.json();
        const data = result.data;

        // ✅ Gộp địa chỉ
        const fullAddress = [
          data.dia_chi_chi_tiet,
          data.huyen,
          data.tinh
        ].filter(Boolean).join(', ');

        setFormData(prev => ({
          ...prev,
          name: data.username || '',
          email: data.email || '',
          phone: data.phone || '',
          address: fullAddress
        }));

      } catch (error) {
        console.error("Lỗi load user:", error);
      }
    };

    fetchUserData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    if (!items || items.length === 0) {
      alert('Giỏ hàng trống!');
      return;
    }

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        alert('Vui lòng đăng nhập!');
        window.location.href = '/login';
        return;
      }

      // ✅ CHỈ GỬI DỮ LIỆU CẦN THIẾT
      const orderData = {
        note: formData.note,
        payment_method: formData.paymentMethod
      };

      const response = await fetch('http://localhost:5000/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Đặt hàng thành công! Mã đơn: ${result.data.order_code}`);

        clearCart();

        window.location.href = `/orders/${result.data.order_id}`;
      } else {
        alert(result.message || 'Đặt hàng thất bại!');
      }

    } catch (error) {
      console.error(error);
      alert('Lỗi kết nối server!');
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Giỏ hàng của bạn</h1>

      {(!items || items.length === 0) ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <div className="text-7xl mb-4">🛒</div>
          <h3 className="text-2xl font-semibold text-gray-700 mb-2">Giỏ hàng trống</h3>
          <p className="text-gray-500 mb-8">Hãy chọn những món ăn ngon nhất cho mình nhé!</p>
          <Link to="/products" className="bg-blue-600 text-white px-10 py-3 rounded-full font-medium hover:bg-blue-700 transition-all">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM (Col-span 2) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-4 border-b pb-2">Sản phẩm ({totalItems})</h2>
              {items.map((item) => (
                <div key={item.id} className="flex items-center py-4 border-b last:border-0 group">
                  <img 
                    src={item.thumbnail || '/placeholder.jpg'} 
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-xl"
                  />
                  <div className="flex-1 ml-4">
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-blue-600 font-bold">{new Intl.NumberFormat('vi-VN').format(item.displayPrice)}đ</p>
                  </div>
                  
                  {/* Bộ tăng giảm số lượng */}
                  <div className="flex items-center bg-gray-50 rounded-lg border">
                    <button 
                      onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                      className="px-3 py-1 hover:text-blue-600 disabled:opacity-30"
                      disabled={item.quantity <= 1 || isUpdatingId === item.id}
                    >
                      -
                    </button>
                
                <span className={`px-3 font-semibold w-10 text-center ${isUpdatingId === item.id ? 'animate-pulse text-blue-400' : ''}`}>
                  {item.quantity}
                </span>
                
                <button 
                  onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                  className="px-3 py-1 hover:text-blue-600 disabled:opacity-30"
                  disabled={isUpdatingId === item.id}
                >
                  +
                </button>
              </div>
                  
                  <div className="ml-6 text-right min-w-[100px]">
                    <p className="font-bold text-gray-900">{new Intl.NumberFormat('vi-VN').format(item.subtotal)}đ</p>
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 text-sm"
                    >Xóa</button>
                  </div>
                </div>
              ))}
              <button onClick={clearCart} className="mt-4 text-sm text-red-500 hover:underline">Xóa tất cả giỏ hàng</button>
            </div>
          </div>

          {/* CỘT PHẢI: THÔNG TIN ĐẶT HÀNG & THANH TOÁN */}
          {/* CỘT PHẢI: THÔNG TIN ĐẶT HÀNG & THANH TOÁN */}
<div className="lg:col-span-1 space-y-6">
  <form onSubmit={handleSubmitOrder} className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-blue-500 space-y-6">
    <h2 className="text-xl font-bold mb-6 flex items-center">
      <span className="mr-2">📋</span> Thông tin nhận hàng
    </h2>
    
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên <span className="text-red-500">*</span></label>
        <input 
          type="text" 
          name="name" 
          value={formData.name} 
          onChange={handleInputChange}
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          placeholder="Nguyễn Văn A"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại <span className="text-red-500">*</span></label>
        <input 
          type="tel" 
          name="phone" 
          value={formData.phone} 
          onChange={handleInputChange}
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="09xxxxxxxx"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleInputChange}
          className="w-full px-4 py-2 border rounded-lg bg-gray-50"
          readOnly 
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ giao hàng <span className="text-red-500">*</span></label>
        <textarea 
          name="address" 
          value={formData.address} 
          onChange={handleInputChange}
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          rows="3" 
          placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú</label>
        <textarea 
          name="note" 
          value={formData.note} 
          onChange={handleInputChange}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          rows="2"
          placeholder="Yêu cầu đặc biệt (nếu có)"
        />
      </div>

      <div className="pt-4 border-t">
        <h3 className="font-semibold mb-3">Phương thức thanh toán</h3>
        <div className="space-y-2">
          <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition-colors">
            <input 
              type="radio" 
              name="paymentMethod" 
              value="COD" 
              checked={formData.paymentMethod === 'COD'} 
              onChange={handleInputChange} 
              className="w-4 h-4 text-blue-600" 
            />
            <span className="ml-3 text-sm">Thanh toán khi nhận hàng (COD)</span>
          </label>
          <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition-colors">
            <input 
              type="radio" 
              name="paymentMethod" 
              value="BANK" 
              checked={formData.paymentMethod === 'BANK'} 
              onChange={handleInputChange} 
              className="w-4 h-4 text-blue-600" 
            />
            <span className="ml-3 text-sm">Chuyển khoản ngân hàng</span>
          </label>
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-xl space-y-2">
        <div className="flex justify-between text-gray-600">
          <span>Tạm tính:</span>
          <span>{new Intl.NumberFormat('vi-VN').format(totalPrice)}đ</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Phí vận chuyển:</span>
          <span>{new Intl.NumberFormat('vi-VN').format(SHIPPING_FEE)}đ</span>
        </div>
        <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-blue-200">
          <span>Tổng cộng:</span>
          <span className="text-blue-600 text-xl">{new Intl.NumberFormat('vi-VN').format(finalTotal)}đ</span>
        </div>
      </div>

      <button 
        type="submit"
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200 transition-all transform active:scale-[0.98] disabled:opacity-50"
        disabled={isLoading}
      >
        XÁC NHẬN ĐẶT HÀNG
      </button>
    </div>
  </form>
</div>
        </div>
      )}
    </div>
  );
};

export default Cart;