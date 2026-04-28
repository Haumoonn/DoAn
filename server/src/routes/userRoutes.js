const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');


router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.addUser);
router.put('/:id', userController.updateUser);
router.delete('/:id',verifyToken, checkRole('admin'), userController.deleteUser);
router.put('/customers/:id', verifyToken, userController.updateCustomerInfo);
router.get('/customers/:id', verifyToken, userController.getCustomerInfo);

module.exports = router;