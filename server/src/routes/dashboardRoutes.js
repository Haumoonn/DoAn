const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/authMiddleware');

// Apply the verifyToken middleware to all routes in this router

router.get('/revenue-by-month', verifyToken, dashboardController.getRevenueByMonth);
router.get('/overview', verifyToken, dashboardController.getDashboardOverview);
router.get('/revenue-by-year', verifyToken, dashboardController.getRevenueByYear);
router.get('/today-products', verifyToken, dashboardController.getTodayProducts);


module.exports = router;
