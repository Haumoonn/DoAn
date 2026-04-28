import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Sửa lại import ở đây
import axios from 'axios';

const RegisterPage = () => {
  const navigate = useNavigate(); // Khởi tạo hook điều hướng
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    captcha: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Kiểm tra khớp mật khẩu tại client
    if (formData.password !== formData.confirmPassword) {
      alert("Mật khẩu nhập lại không khớp!");
      return;
    }

    try {
      // 2. Gửi request đến server
      // Lưu ý: Gửi thêm cả username nếu DB của bạn hỗ trợ
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        email: formData.email,
        username: formData.username, 
        password: formData.password
      });

      // 3. Xử lý khi thành công
      if (response.data.success) {
        alert("Đăng ký thành công!");
        navigate('/login'); // Chuyển sang trang đăng nhập
      }
    } catch (error) {
      // 4. Xử lý lỗi từ server (Email tồn tại, lỗi hệ thống...)
      const serverMessage = error.response?.data?.message || "Lỗi đăng ký, vui lòng thử lại!";
      alert(serverMessage);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 font-sans">
      {/* 1. Breadcrumb */}
      <div className="bg-[#f4f4f4] py-2 px-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto text-[12px] text-gray-600">
          <Link to="/" className="hover:text-blue-500 font-medium">Trang chủ</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-400">Tạo tài khoản mới</span>
        </div>
      </div>

      {/* 2. Main Content */}
      <div className="max-w-7xl mx-auto py-10 px-4">
        <h2 className="text-center text-lg font-bold uppercase mb-6 tracking-wider text-gray-800">
          Tạo tài khoản mới
        </h2>

        {/* Form Container */}
        <div className="max-w-[420px] mx-auto bg-white border border-gray-100 shadow-sm p-1">
          <div className="border border-gray-200 p-6">
            {/* THÊM onSubmit VÀO ĐÂY */}
            <form onSubmit={handleSubmit} className="space-y-3">
              
              {/* Email */}
              <div className="flex border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400 transition-colors">
                <div className="bg-[#f0f0f0] px-3 flex items-center border-r border-gray-300 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Email"
                  className="w-full py-2 px-3 text-sm outline-none"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* Tên đăng nhập */}
              <div className="flex border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400">
                <div className="bg-[#f0f0f0] px-3 flex items-center border-r border-gray-300 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  type="text"
                  name="username"
                  required
                  placeholder="Tên đăng nhập"
                  className="w-full py-2 px-3 text-sm outline-none"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>

              {/* Mật khẩu */}
              <div className="flex border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400">
                <div className="bg-[#f0f0f0] px-3 flex items-center border-r border-gray-300 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Mật khẩu"
                  className="w-full py-2 px-3 text-sm outline-none"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              {/* Nhập lại mật khẩu */}
              <div className="flex border border-gray-300 rounded-sm overflow-hidden focus-within:border-blue-400">
                <div className="bg-[#f0f0f0] px-3 flex items-center border-r border-gray-300 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  placeholder="Nhập lại mật khẩu"
                  className="w-full py-2 px-3 text-sm outline-none"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>

              {/* Captcha */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  name="captcha"
                  placeholder="Mã xác thực"
                  className="w-1/2 border border-gray-300 py-2 px-3 text-sm outline-none focus:border-blue-400"
                  onChange={handleChange}
                />
                <div className="bg-gray-100 flex-1 h-10 flex items-center justify-center italic font-serif text-xl tracking-widest select-none border border-gray-200 text-gray-600">
                  xt3d4
                </div>
                <button type="button" className="text-blue-400 hover:rotate-180 transition-transform duration-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>

              <button
                type="submit"
                className="w-full bg-[#58a3d1] hover:bg-[#4a8eb8] text-white py-2.5 rounded-sm font-bold transition-all text-sm mt-2 uppercase shadow-sm"
              >
                Đăng ký
              </button>
            </form>

            <div className="mt-4 text-center">
              <Link to="/" className="text-[13px] text-gray-500 hover:text-blue-500 transition-colors">
                 Quay lại trang chủ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;