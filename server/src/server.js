const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Thay đổi ở đây: Import file index.js từ thư mục routes
// Node.js sẽ tự động tìm file index.js nếu bạn chỉ trỏ vào thư mục
const apiRoutes = require('./routes/index'); 

const app = express();

app.use(cors());
app.use(express.json());

// Gắn prefix chung /api
// Giờ đây các route sẽ là: /api/products, /api/users, /api/categories, v.v.
app.use('/api', apiRoutes);
require('dotenv').config();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});