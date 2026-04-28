import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const API_BASE_URL = 'http://localhost:5000/api';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.data.success) {
        const { token, user: userData } = response.data;
        login(token, userData);
        
        setTimeout(() => {
          const from = location.state?.from?.pathname || '/';
          navigate(from, { replace: true });
        }, 800);
      }
    } catch (err) {
      setError(err.response?.status === 401 ? 'Email hoặc mật khẩu không đúng!' : 'Lỗi kết nối server!');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Nền màu xanh (Blue) theo yêu cầu
    <div className="min-h-screen flex items-center justify-center bg-blue-500 p-6">
      {/* Container chính: Chia làm 2 cột trên màn hình lớn */}
      <div className="bg-white rounded-[40px] shadow-2xl flex flex-col md:flex-row overflow-hidden max-w-4xl w-full min-h-[500px]">
        
        {/* CỘT TRÁI: Hình minh họa (Laptop/Avatar) */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-12 bg-gray-50 relative">
          {/* Các họa tiết hình học bay xung quanh (giống hình mẫu) */}
          <div className="absolute top-20 left-16 w-3 h-3 border-2 border-blue-400 rounded-full opacity-50"></div>
          <div className="absolute bottom-24 left-20 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-green-400 rotate-12 opacity-50"></div>
          <div className="absolute top-24 right-20 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-green-400 -rotate-12 opacity-50"></div>
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-gray-300 rounded-sm rotate-45"></div>

          {/* Hình Laptop tròn trung tâm */}
          <div className="relative w-64 h-64 bg-white rounded-full shadow-inner flex items-center justify-center border border-gray-100">
            <div className="w-48 h-32 bg-[#3a4750] rounded-lg relative flex items-center justify-center border-b-4 border-gray-400">
               <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
               </svg>
            </div>
            {/* Chân đế laptop */}
            <div className="absolute bottom-[72px] w-52 h-1.5 bg-gray-200 rounded-full"></div>
          </div>
        </div>

        {/* CỘT PHẢI: Form đăng nhập */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-8 uppercase tracking-wider">
            Hải Sản Khô Admin Login
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Input Email */}
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
              </span>
              <input
                type="email"
                placeholder="Email"
                className="w-full pl-12 pr-4 py-3 bg-gray-100 border-none rounded-full focus:ring-2 focus:ring-green-400 transition-all outline-none text-gray-700 font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Input Password */}
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </span>
              <input
                type="password"
                placeholder="Password"
                className="w-full pl-12 pr-4 py-3 bg-gray-100 border-none rounded-full focus:ring-2 focus:ring-green-400 transition-all outline-none text-gray-700 font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Nút Login màu xanh lá */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#57b846] hover:bg-[#4ea63f] text-white font-bold rounded-full transition-all shadow-lg hover:shadow-green-200/50 mt-4 uppercase tracking-wide disabled:opacity-70"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            {/* Link quên mật khẩu */}
            <div className="text-center mt-4">
              <p className="text-xs text-gray-400">
                Forgot <span className="text-gray-600 hover:text-green-500 cursor-pointer transition-colors">Username / Password?</span>
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-red-500 text-xs text-center font-medium mt-2">{error}</p>
            )}
          </form>

          {/* Footer link */}
        
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;