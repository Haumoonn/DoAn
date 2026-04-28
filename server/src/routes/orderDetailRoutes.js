const express = require('express');
const router = express.Router();
const OderDetailController = require('../controllers/OrderDetailController');

router.get('/', OderDetailController.getOrderDetails);
router.get('/:id', OderDetailController.getOrderDetailById);
router.post('/', OderDetailController.addOrderDetail);
router.delete('/:id', OderDetailController.deleteOrderDetail);

module.exports = router;