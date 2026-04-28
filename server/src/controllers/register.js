const bcrypt = require("bcryptjs");
const db = require("../config/db");

const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    // check tồn tại
    const [user] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (user.length > 0) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (email, password) VALUES (?, ?)",
      [email, hashedPassword]
    );

    res.json({ success: true, message: "Đăng ký thành công" });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

module.exports = { register };