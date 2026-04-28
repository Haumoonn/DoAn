const express = require('express');
const router = express.Router();

const OrderController = require('../controllers/OrderController');
const { verifyToken,checkRole } = require('../middleware/authMiddleware');

router.get('/', OrderController.getOrders);


router.get('/user/:userId', OrderController.getOrdersByUser);
router.get('/:id', OrderController.getOrderById);
router.get('/top-selling', OrderController.getTopSellingProducts);
router.get('/revenue-stats', OrderController.getProductRevenueStats);
router.post('/checkout', verifyToken, OrderController.createOrder);
router.patch('/status/:id', verifyToken, checkRole('admin'), OrderController.updateOrderStatus);
router.delete('/:id', verifyToken, checkRole('admin'), OrderController.deleteOrder);

module.exports = router;