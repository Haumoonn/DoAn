import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Import useNavigate và Link
import axios from 'axios';

const LoginPage = () => {
  const navigate = useNavigate(); // Khởi tạo hàm điều hướng
  const [formData, setFormData] = useState({
    email: '', // Đổi từ username sang email để khớp với Server của bạn
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: formData.email,
      password: formData.password
    });

    if (response.data.success) {
      const { user, token } = response.data;

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      // ✅ GỌI API LẤY CART
      try {
        const cartRes = await axios.get('http://localhost:5000/api/cart', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (cartRes.data.success) {
          localStorage.setItem('cart', JSON.stringify(cartRes.data.data));
        }
      } catch (err) {
        console.warn('Không lấy được cart từ server');
        localStorage.setItem('cart', '[]');
      }

      // ✅ Trigger update UI
      window.dispatchEvent(new Event("cartUpdated"));
      window.dispatchEvent(new Event("userLogin"));

      alert("Đăng nhập thành công!");
      navigate('/');
    }
  } catch (error) {
    console.error("Login error:", error);
    alert(error.response?.data?.message || "Đăng nhập thất bại!");
  }
};

  return (
    <div className="w-full min-h-screen bg-gray-50 font-sans">
      
      {/* 1. Breadcrumb */}
      <div className="bg-[#f4f4f4] py-2 px-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto text-[13px] text-gray-600">
          <Link to="/" className="hover:text-blue-500 cursor-pointer">Trang chủ</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-400">Đăng nhập</span>
        </div>
      </div>

      {/* 2. Nội dung chính */}
      <div className="max-w-7xl mx-auto py-12 px-4">
        <h2 className="text-center text-xl font-bold uppercase mb-8 tracking-wide text-gray-800">
          Đăng nhập
        </h2>

        {/* 3. Form Container */}
        <div className="max-w-[450px] mx-auto bg-white p-1 border border-gray-100 shadow-sm">
          <div className="border border-gray-200 p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Input Email (Tài khoản) */}
              <div className="relative flex items-stretch border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400">
                <div className="bg-[#eeeeee] px-3 flex items-center border-r border-gray-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email của bạn"
                  className="w-full py-2.5 px-3 text-sm outline-none placeholder:text-gray-400"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Input Mật khẩu */}
              <div className="relative flex items-stretch border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400">
                <div className="bg-[#eeeeee] px-3 flex items-center border-r border-gray-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  name="password"
                  placeholder="Mật khẩu"
                  className="w-full py-2.5 px-3 text-sm outline-none placeholder:text-gray-400"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#58a3d1] hover:bg-[#4a8eb8] text-white py-2.5 rounded-sm font-medium transition-colors text-[15px] uppercase"
              >
                Đăng nhập
              </button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-[13px] text-gray-600">
                Chưa có tài khoản đăng ký{' '}
                <Link to="/register" className="text-blue-500 hover:underline font-bold">tại đây</Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Nút liên hệ cố định (Giữ nguyên) */}
      <div className="fixed right-4 bottom-10 flex flex-col gap-3 z-50">
        {/* ... các nút hotline, zalo ... */}
      </div>
    </div>
  );
};

export default LoginPage;