const db = require('../config/db');

// Lấy tất cả users
const getUsers = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM users");

        res.status(200).json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error("Lỗi truy vấn:", error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy dữ liệu người dùng"
        });
    }
};

// Lấy user theo ID
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        // Chỉ SELECT những cột thực sự tồn tại trong table users của bạn
        const [rows] = await db.query(
            "SELECT id, username, email, password, role, created_at FROM users WHERE id = ?", 
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: "Người dùng không tồn tại" 
            });
        }

        res.status(200).json({ 
            success: true, 
            data: rows[0] 
        });

    } catch (error) {
        console.error("Lỗi DB:", error.message);
        res.status(500).json({ 
            success: false, 
            message: "Lỗi hệ thống: " + error.message 
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email,password, role } = req.body;

        await db.query(
            "UPDATE users SET username = ?, email = ?, password = ?, role = ? WHERE id = ?",
            [username, email, password, role, id]
        );

        res.status(200).json({ success: true, message: "Cập nhật thành công" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
const resetPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const defaultPassword = '12345678'; // Mật khẩu mặc định

        // Cập nhật chỉ cột password cho user có ID tương ứng
        const [result] = await db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [defaultPassword, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
        }

        res.status(200).json({ 
            success: true, 
            message: "Mật khẩu đã được đặt lại về 12345678" 
        });
    } catch (error) {
        console.error("Lỗi reset pass:", error.message);
        res.status(500).json({ success: false, message: "Lỗi hệ thống: " + error.message });
    }
};
// Thêm user
const addUser = async (req, res) => {
    try {
        // Lấy dữ liệu từ body (Dùng username từ phía client nhưng map vào cột name trong DB)
        const { email, username, password, role } = req.body;

        // 1. Kiểm tra các trường bắt buộc
        if (!email || !username || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ email, username và password"
            });
        }

        // 2. Thực hiện lệnh chèn dữ liệu
        // Chỉ dùng các cột thực tế có trong DB: id, name, email, password, role, created_at
        const [result] = await db.query(
            `INSERT INTO users 
            (username, email, password, role, created_at)
            VALUES (?, ?, ?, ?, NOW())`,
            [
                username,       // Chèn giá trị username vào cột 'name'
                email,
                password,
                role || 'user'  // Mặc định là 'user' nếu không có giá trị
            ]
        );

        // 3. Phản hồi thành công
        res.status(201).json({
            success: true,
            message: "Thêm người dùng thành công",
            data: {
                id: result.insertId,
                email,
                username,
                role: role || 'user'
            }
        });

    } catch (error) {
        // 4. Bắt lỗi (ví dụ: lỗi trùng email do ràng buộc UNIQUE)
        console.error("Lỗi thêm người dùng:", error.message);
        
        // Trả về thông báo lỗi cụ thể để dễ debug
        const message = error.code === 'ER_DUP_ENTRY' 
            ? "Email này đã được sử dụng" 
            : "Lỗi hệ thống khi thêm người dùng";

        res.status(500).json({
            success: false,
            message: message
        });
    }
};



// Xóa user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Thiếu ID người dùng"
            });
        }

        const [result] = await db.query(
            "DELETE FROM users WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Người dùng không tồn tại"
            });
        }

        res.status(200).json({
            success: true,
            message: "Xóa người dùng thành công"
        });

    } catch (error) {
        console.error("Lỗi xóa:", error);
        res.status(500).json({
            success: false,
            message: "Không thể xóa người dùng"
        });
    }
};

// Cập nhật thông tin khách hàng
const updateCustomerInfo = async (req, res) => {
  try {
    const userId = req.params.id;
    const {
      ho, ten, phone, gioi_tinh, ngay_sinh,
      dia_chi_chi_tiet, huyen, tinh
    } = req.body;

    // Validate
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ success: false, message: 'ID khách hàng không hợp lệ' });
    }

    if (!ho?.trim() || !ten?.trim() || !phone?.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Thiếu họ, tên hoặc số điện thoại' 
      });
    }

    // Format dữ liệu
    const fullName = `${ho.trim()} ${ten.trim()}`.trim();
    const fullAddress = [dia_chi_chi_tiet, huyen, tinh]
      .filter(Boolean)
      .join(', ')
      .trim();

    // Query UPDATE với error handling tốt hơn
    const [updateResult] = await db.execute(`
      UPDATE users SET 
        username = ?, phone = ?, address = ?, 
        gioi_tinh = ?, ngay_sinh = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [fullName, phone, fullAddress, gioi_tinh, ngay_sinh, userId]);

    if (updateResult.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Không tìm thấy khách hàng' 
      });
    }

    // Lấy thông tin mới nhất
    const [rows] = await db.execute(
      `SELECT id, username, phone, address, gioi_tinh, ngay_sinh 
       FROM users WHERE id = ?`, [userId]
    );

    res.json({
      success: true,
      message: 'Cập nhật thành công',
      data: rows[0]
    });

  } catch (error) {
    console.error('❌ Lỗi cập nhật:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

// Lấy thông tin khách hàng theo ID (để kiểm tra trước khi update)
// Cập nhật cả 2 API để trả về cùng structure
const getCustomerInfo = async (req, res) => {
  try {
    const userId = req.params.id;
    const [userRows] = await db.query(
      `SELECT id, username, phone, address, gioi_tinh, ngay_sinh 
       FROM users WHERE id = ?`, 
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng'
      });
    }

    // ✅ FIX: Parse ĐÚNG format "số nhà, huyen, tinh"
    const addressParts = userRows[0].address ? userRows[0].address.split(', ').reverse() : [];
    const tinh = addressParts[0] || '';           // Tỉnh (phần cuối)
    const huyen = addressParts[1] || '';          // Huyện (phần áp cuối)  
    const dia_chi_chi_tiet = addressParts.slice(2).join(', ') || '';

    res.status(200).json({
      success: true,
      data: {
        ...userRows[0],
        email: req.user?.email || '',
        dia_chi_chi_tiet,  // ✅ Sẽ có dữ liệu
        huyen,             // ✅ Sẽ có dữ liệu  
        tinh               // ✅ Sẽ có dữ liệu
      }
    });
  } catch (error) {
    console.error('Lỗi lấy thông tin khách hàng:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};
// updateCustomerInfo đã OK ✅



module.exports = {
    getUsers,
    getUserById,
    addUser,
    updateUser,
    deleteUser,
    resetPassword,
    updateCustomerInfo,
    getCustomerInfo
};
    