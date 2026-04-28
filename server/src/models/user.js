const db = require('../config/db');

class User {
  // Đăng ký user
  static async register(username, email, password, role = 'user') {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
    return db.query(query, [username, email, hashedPassword, role]);
  }

  // Đăng nhập
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await db.query(query, [email]);
    return rows[0];
  }

  // Lấy thông tin user theo ID
  static async findById(id) {
    const query = 'SELECT id, username, email, role FROM users WHERE id = ?';
    const [rows] = await db.query(query, [id]);
    return rows[0];
  }
}

module.exports = User;