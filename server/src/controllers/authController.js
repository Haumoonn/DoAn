const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// REGISTER
const register = async (req, res) => {
    try {
        const { email, username, password } = req.body;

        if (!email || !username || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        // Kiểm tra email đã tồn tại chưa
        const [existing] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Email đã tồn tại"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            `INSERT INTO users 
            (email, username, password, role, created_at, updated_at)
            VALUES (?, ?, ?, ?, NOW(), NOW())`,
            [email, username, hashedPassword, 'user']
        );

        res.status(201).json({
            success: true,
            message: "Đăng ký thành công",
            data: {
                id: result.insertId,
                email,
                username
            }
        });

    } catch (error) {
        console.error("Lỗi register:", error);
        res.status(500).json({
            success: false,
            message: "Không thể đăng ký"
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập email và password"
            });
        }

        const [rows] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Email không tồn tại"
            });
        }

        const user = rows[0];

        // So sánh mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Sai mật khẩu"
            });
        }

        // Tạo token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES }
        );

        res.status(200).json({
            success: true,
            message: "Đăng nhập thành công",
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Lỗi login:", error);
        res.status(500).json({
            success: false,
            message: "Không thể đăng nhập"
        });
    }
};

module.exports = { register, login };