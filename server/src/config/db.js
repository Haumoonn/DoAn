const mysql = require('mysql2');
require('dotenv').config(); // Nạp biến từ file .env

// Tạo một "Pool" các kết nối. 
// Việc này giúp server không phải tạo kết nối mới mỗi khi có người truy cập.
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,     // Tối đa 10 kết nối cùng lúc
    queueLimit: 0,
    timezone: '+07:00' // Thêm dòng này để đồng bộ giờ Việt Nam
});

// Chuyển sang dạng Promise để dùng async/await
const db = pool.promise();

// Kiểm tra kết nối ngay khi khởi động server
db.getConnection()
    .then(connection => {
        console.log("✅ Kết nối MySQL thành công!");
        connection.release(); // Trả lại kết nối vào pool
    })
    .catch(err => {
        console.error("❌ Lỗi kết nối MySQL:", err.message);
    });

module.exports = db;