const db = require('../config/db');

// Lấy tất cả chi tiết đơn hàng
const getOrderDetails = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM order_details");

        res.status(200).json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error("Lỗi truy vấn:", error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy dữ liệu chi tiết đơn hàng"
        });
    }
};

// Lấy chi tiết theo ID
const getOrderDetailById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Thiếu ID chi tiết đơn hàng"
            });
        }

        const [rows] = await db.query(
            "SELECT * FROM order_details WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy chi tiết đơn hàng"
            });
        }

        res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Lỗi truy vấn:", error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy dữ liệu"
        });
    }
};

// Thêm chi tiết đơn hàng
const addOrderDetail = async (req, res) => {
    try {
        const { order_id, product_id, price, quantity } = req.body;

        if (!order_id || !product_id || !price || !quantity) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        const [result] = await db.query(
            `INSERT INTO order_details 
            (order_id, product_id, price, quantity, created_at, updated_at)
            VALUES (?, ?, ?, ?, NOW(), NOW())`,
            [order_id, product_id, price, quantity]
        );

        res.status(201).json({
            success: true,
            message: "Thêm chi tiết đơn hàng thành công",
            data: {
                id: result.insertId,
                order_id,
                product_id,
                price,
                quantity
            }
        });

    } catch (error) {
        console.error("Lỗi thêm:", error);
        res.status(500).json({
            success: false,
            message: "Không thể thêm chi tiết đơn hàng"
        });
    }
};

// Xóa chi tiết đơn hàng
const deleteOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Thiếu ID chi tiết đơn hàng"
            });
        }

        const [result] = await db.query(
            "DELETE FROM order_details WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Chi tiết đơn hàng không tồn tại"
            });
        }

        res.status(200).json({
            success: true,
            message: "Xóa chi tiết đơn hàng thành công"
        });

    } catch (error) {
        console.error("Lỗi xóa:", error);
        res.status(500).json({
            success: false,
            message: "Không thể xóa chi tiết đơn hàng"
        });
    }
};

module.exports = {
    getOrderDetails,
    getOrderDetailById,
    addOrderDetail,
    deleteOrderDetail
};