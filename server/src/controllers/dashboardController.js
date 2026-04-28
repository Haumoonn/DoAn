const db = require('../config/db'); // ✅ pool.promise()
const moment = require('moment');

// Lấy thống kê doanh thu theo tháng
const getRevenueByMonth = async (req, res) => {
  try {
    const currentDate = new Date();
    const months = [];
    const revenues = [];

    // Tạo mảng 12 tháng
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      months.push(moment(date).format('MMM YYYY'));
    }

    // ✅ DÙNG db.execute() thay vì db.query()
    const [rows] = await db.execute(`
      SELECT 
        DATE_FORMAT(o.created_at, '%Y-%m') as month,
        COALESCE(SUM(o.total), 0) as revenue
      FROM orders o 
      WHERE o.status IN ('completed', 'delivered', 'paid') 
        AND o.created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(o.created_at, '%Y-%m')
      ORDER BY month DESC
    `);

    rows.forEach(row => {
      const monthIndex = months.indexOf(moment(row.month, 'YYYY-MM').format('MMM YYYY'));
      if (monthIndex !== -1) {
        revenues[monthIndex] = parseFloat(row.revenue);
      }
    });

    for (let i = 0; i < months.length; i++) {
      if (revenues[i] === undefined) revenues[i] = 0;
    }

    res.json({
      success: true,
      data: {
        months,
        revenues,
        totalRevenue: revenues.reduce((a, b) => a + b, 0)
      }
    });
  } catch (error) {
    console.error('Error getRevenueByMonth:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Doanh thu theo năm
const getRevenueByYear = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        YEAR(o.created_at) as year,
        COALESCE(SUM(o.total), 0) as revenue,
        COUNT(o.id) as orderCount,
        COUNT(DISTINCT o.user_id) as customerCount
      FROM orders o 
      WHERE o.status IN ('completed', 'delivered', 'paid')
      GROUP BY YEAR(o.created_at)
      ORDER BY year DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: rows.map(row => ({
        year: parseInt(row.year),
        revenue: parseFloat(row.revenue),
        orderCount: parseInt(row.orderCount),
        customerCount: parseInt(row.customerCount)
      }))
    });
  } catch (error) {
    console.error('Error getRevenueByYear:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Tổng quan dashboard
const getDashboardOverview = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        COUNT(DISTINCT o.id) as totalOrders,
        COUNT(DISTINCT od.id) as totalProductsSold,
        COALESCE(SUM(o.total), 0) as totalRevenue,
        COUNT(DISTINCT o.user_id) as totalCustomers,
        COUNT(DISTINCT CASE WHEN DATE(o.created_at) = CURDATE() THEN o.id END) as todayOrders,
        COALESCE(SUM(CASE WHEN DATE(o.created_at) = CURDATE() THEN o.total END), 0) as todayRevenue
      FROM orders o
      LEFT JOIN order_details od ON o.id = od.order_id
      WHERE o.status IN ('completed', 'delivered', 'paid')
    `);

    const overview = rows[0] || {};

    res.json({
      success: true,
      data: {
        totalOrders: parseInt(overview.totalOrders || 0),
        totalProductsSold: parseInt(overview.totalProductsSold || 0),
        totalRevenue: parseFloat(overview.totalRevenue || 0),
        totalCustomers: parseInt(overview.totalCustomers || 0),
        todayOrders: parseInt(overview.todayOrders || 0),
        todayRevenue: parseFloat(overview.todayRevenue || 0)
      }
    });
  } catch (error) {
    console.error('Error getDashboardOverview:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Lấy sản phẩm bán chạy hôm nay
const getTodayProducts = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        p.id,
        p.name,
        SUM(od.quantity) as totalSold
      FROM orders o
      JOIN order_details od ON o.id = od.order_id
      JOIN products p ON p.id = od.product_id
      WHERE DATE(o.created_at) = CURDATE()
        AND o.status IN ('completed', 'delivered', 'paid')
      GROUP BY p.id, p.name
      ORDER BY totalSold DESC
    `);

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

module.exports = {
  getRevenueByMonth,
  getRevenueByYear,
  getDashboardOverview,
  getTodayProducts
};