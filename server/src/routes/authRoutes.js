const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// Chỉ để '/' hoặc '/register', không lặp lại '/auth'
router.post('/register', register); 
router.post('/login', login);

module.exports = router;