const express = require('express');
const router = express.Router();

const CheckoutController = require('../controllers/CheckoutController');
const {verifyToken} = require('../middleware/authMiddleware');

router.post('/',verifyToken,CheckoutController.checkoutSelected);

module.exports = router;