const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/CategoryController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');


router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);
router.post('/', verifyToken, checkRole('admin')    , categoryController.addCategory);
router.put('/:id', verifyToken, checkRole('admin')    , categoryController.updateCategory);
router.delete('/:id', verifyToken, checkRole('admin')    , categoryController.deleteCategory);

module.exports = router;
