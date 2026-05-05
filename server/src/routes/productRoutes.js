const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    getNewProducts,
    getBestSellingProducts,
    getProductsByCategoryId,
    getSaleProducts,
    searchProducts
} = require('../controllers/productController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// ✅ PUBLIC + AUTH: Xem sản phẩm
router.get('/', getProducts);
router.get('/new', getNewProducts);
router.get('/sale',getSaleProducts);
router.get('/search',searchProducts);
router.get('/category/:id', getProductsByCategoryId);
router.get('/:id', getProductById);
// ✅ CHỈ ADMIN: CRUD
router.post('/', verifyToken, checkRole('admin'), addProduct);
router.put('/:id', verifyToken, checkRole('admin'), updateProduct);
router.delete('/:id', verifyToken, checkRole('admin'), deleteProduct);

module.exports = router;