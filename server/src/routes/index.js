const express = require('express');
const router = express.Router();

const BestSellingProductsController = require('../controllers/productController');

const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const orderRoutes = require('./orderRoutes');
const orderDetailRoutes = require('./orderDetailRoutes');
const userRoutes = require('./userRoutes');
const authRoutes = require('./authRoutes');
const cartRoute = require('./cartRoutes');
const checkoutRouter = require('./checkoutRoutes');
// Gắn các router con vào các đường dẫn tương ứng
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/orderDetails', orderDetailRoutes);
router.use('/users', userRoutes);
router.use('/auth',authRoutes);
router.use('/cart',cartRoute);
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/checkout',checkoutRouter);
router.get('/bestselling', BestSellingProductsController.getBestSellingProducts);
module.exports = router;