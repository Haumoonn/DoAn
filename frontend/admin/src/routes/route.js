import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayouts from '../layouts/MainLayouts';
import AdminLogin from '../layouts/login';

// Pages
import Dashboard from '../pages/Dashboard';
import Products from '../pages/Products';
import Categories from '../pages/Categories';
import Users from '../pages/Users';
import Orders from '../pages/Orders';
import CreateProduct from '../pages/product/addProduct';
import UpdateProduct from '../pages/product/updateProduct';
import EditUser from '../pages/user/userID';
import OrderDetail from '../pages/order/order_id';

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Trang Login riêng biệt (Không có Sidebar/Header) */}
      <Route path="/login" element={<AdminLogin />} />

      {/* Nhóm các trang yêu cầu Đăng nhập + Dùng chung Layout giao diện */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayouts />}>
          <Route index element={<Dashboard />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/create" element={<CreateProduct />} />
          <Route path="/products/:id" element={<UpdateProduct />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/edit/:id" element={<EditUser />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AdminRoutes;