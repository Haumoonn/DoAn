const db = require('../config/db');

// =======================
// 1. Lấy tất cả category
// =======================
const getCategories = async (req, res) => {
    try {
        // Lấy dữ liệu và sắp xếp theo ngày tạo mới nhất
        const [rows] = await db.query("SELECT * FROM categories ORDER BY created_at DESC");

        res.status(200).json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error("DEBUG - getCategories:", error.message);
        res.status(500).json({
            success: false,
            message: "Lỗi kết nối database hoặc bảng không tồn tại"
        });
    }
};

// =======================
// 2. Lấy category theo ID
// =======================
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy danh mục"
            });
        }

        res.status(200).json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error("DEBUG - getCategoryById:", error.message);
        res.status(500).json({
            success: false,
            message: "Lỗi truy vấn dữ liệu"
        });
    }
};

// =======================
// 3. Thêm category (Đã đổi description -> status)
// =======================
const addCategory = async (req, res) => {
    try {
        const { name, status } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Vui lòng nhập tên danh mục" });
        }

        const categoryStatus = (status === undefined) ? true : status;

        // Thực hiện chèn dữ liệu (MySQL sẽ tự điền created_at)
        const [result] = await db.query(
            "INSERT INTO categories (name, status) VALUES (?, ?)",
            [name, categoryStatus]
        );

        // Lấy thông tin bản ghi vừa tạo để trả về đầy đủ cho Frontend
        const [newCategory] = await db.query("SELECT * FROM categories WHERE id = ?", [result.insertId]);

        res.status(201).json({
            success: true,
            message: "Thêm danh mục thành công",
            data: newCategory[0] // Trả về đầy đủ object gồm cả id, name, status, created_at
        });
    } catch (error) {
        console.error("DEBUG - addCategory:", error.message);
        res.status(500).json({ success: false, message: "Không thể thêm danh mục" });
    }
};

// =======================
// 4. Cập nhật category
// =======================
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, status } = req.body;

        const [existing] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);

        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Danh mục không tồn tại" });
        }

        // Cập nhật giá trị mới hoặc giữ lại giá trị cũ nếu để trống
        const updateName = name || existing[0].name;
        const updateStatus = (status !== undefined) ? status : existing[0].status;

        await db.query(
            "UPDATE categories SET name = ?, status = ? WHERE id = ?",
            [updateName, updateStatus, id]
        );

        res.status(200).json({
            success: true,
            message: "Cập nhật danh mục thành công"
        });

    } catch (error) {
        console.error("DEBUG - updateCategory:", error.message);
        res.status(500).json({ success: false, message: "Không thể cập nhật danh mục" });
    }
};

// =======================
// 5. Xóa category
// =======================
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query("DELETE FROM categories WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Danh mục không tồn tại" });
        }

        res.status(200).json({
            success: true,
            message: "Xóa danh mục thành công"
        });

    } catch (error) {
        console.error("DEBUG - deleteCategory:", error.message);
        res.status(500).json({ success: false, message: "Không thể xóa danh mục" });
    }
};

module.exports = {
    getCategories,
    getCategoryById,
    addCategory,
    updateCategory,
    deleteCategory
};