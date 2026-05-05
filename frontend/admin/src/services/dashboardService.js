// dashboardService.js
import axios from "axios";

const API_URL = "http://localhost:5000/api/dashboard";

// ✅ Helper lấy token tự động
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

export const getOverview =        () => axios.get(`${API_URL}/overview`,          authHeader());
export const getRevenueByMonth =  () => axios.get(`${API_URL}/revenue-by-month`,  authHeader());
export const getRevenueByYear =   () => axios.get(`${API_URL}/revenue-by-year`,   authHeader());
export const getTodayProducts =   () => axios.get(`${API_URL}/today-products`,    authHeader());