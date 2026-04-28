import axios from "axios";

const API_URL = "http://localhost:5000/api/dashboard";

export const getOverview = () => axios.get(`${API_URL}/overview`);
export const getRevenueByMonth = () => axios.get(`${API_URL}/revenue-by-month`);
export const getRevenueByYear = () => axios.get(`${API_URL}/revenue-by-year`);
export const getTodayProducts = () => axios.get(`${API_URL}/today-products`);