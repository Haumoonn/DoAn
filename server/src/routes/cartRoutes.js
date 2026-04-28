// src/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const { verifyToken } = require('../middleware/authMiddleware'); // ✅ DÙNG verifyToken CỦA BẠN

// 🆓 Test route (không cần token)
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Cart routes OK!', 
    timestamp: new Date().toISOString() 
  });
});

// 🔐 Protected routes - DÙNG verifyToken CỦA BẠN
router.post('/add', verifyToken, CartController.addToCart);
router.get('/', verifyToken, CartController.getCart);
router.put('/update/:cartId', verifyToken, CartController.updateCartItem);
router.delete('/:cartId', verifyToken, CartController.deleteCartItem);
router.delete('/', verifyToken, CartController.clearCart);

module.exports = router;