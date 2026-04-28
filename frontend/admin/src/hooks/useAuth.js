import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔥 Đọc token ngay khi load trang
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const userData = localStorage.getItem('adminUser');
    
    console.log('🔍 Check token:', { hasToken: !!token, hasUser: !!userData });
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        // Chỉ admin mới được lưu
        if (parsedUser.role === 'admin') {
          setUser(parsedUser);
          console.log('✅ Restore token success:', parsedUser);
        } else {
          console.log('❌ User không phải admin, clear token');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
        }
      } catch (error) {
        console.error('❌ Parse user error:', error);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
      }
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    console.log('🔐 Saving adminToken');
    
    // ✅ Lưu cả 'adminToken' VÀ 'token' cho tương thích
    localStorage.setItem('adminToken', token);
    localStorage.setItem('token', token); // 👈 Thêm dòng này
    
    localStorage.setItem('adminUser', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('token'); // 👈 Thêm dòng này
    localStorage.removeItem('adminUser');
    setUser(null);
  };


  const value = {
    user,
    isAdmin: user?.role === 'admin',
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};