const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

/*
==============================
1. LẤY TẤT CẢ ORDERS (ADMIN)
==============================
*/
const getOrders = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            status, 
            start_date, 
            end_date 
        } = req.query;

        const offset = (page - 1) * limit;

        let query = `
            SELECT 
                o.id,
                o.status,
                o.payment_method,
                o.note,
                o.total,
                o.created_at,
                u.username,
                u.email
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
        `;
        let params = [];
        let countQuery = `SELECT COUNT(*) as total_count FROM orders o LEFT JOIN users u ON o.user_id = u.id`;

        const conditions = [];
        if (status) {
            conditions.push('o.status = ?');
            params.push(status);
        }
        if (start_date) {
            conditions.push('DATE(o.created_at) >= ?');
            params.push(start_date);
        }
        if (end_date) {
            conditions.push('DATE(o.created_at) <= ?');
            params.push(end_date);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
            countQuery += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const [rows] = await db.query(query, params);
        const [countResult] = await db.query(countQuery, params.slice(0, -2));

        const totalCount = countResult[0].total_count;

        res.status(200).json({
            success: true,
            data: rows,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(totalCount / limit),
                total: totalCount,
                limit: parseInt(limit)
            }
        });

    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy danh sách đơn hàng"
        });
    }
};

/*
==============================
2. LẤY ORDERS THEO USER
==============================
*/
const getOrdersByUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const [rows] = await db.query(`
            SELECT 
                o.id,
                o.status,
                o.payment_method,
                o.total,
                o.note,
                o.created_at,
                COALESCE((
                    SELECT COUNT(*) 
                    FROM order_details od 
                    WHERE od.order_id = o.id
                ), 0) as product_count
            FROM orders o
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC 
            LIMIT ? OFFSET ?
        `, [userId, parseInt(limit), offset]);

        const [countResult] = await db.query(
            'SELECT COUNT(*) as total FROM orders WHERE user_id = ?', 
            [userId]
        );

        res.status(200).json({
            success: true,
            data: rows,
            pagination: {
                total: countResult[0].total,
                current: parseInt(page),
                limit: parseInt(limit)
            }
        });

    } catch (error) {
        console.error('Get user orders error:', error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy đơn hàng của user"
        });
    }
};
/*
==============================
3. CHI TIẾT ORDER
==============================
*/
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        const [orderRows] = await db.query(`
            SELECT 
                o.*,
                u.username,
                u.email,
                u.phone
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
            WHERE o.id = ?
        `, [id]);

        if (orderRows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy đơn hàng"
            });
        }

        const [details] = await db.query(`
            SELECT 
                od.*,
                p.name as product_name,
                p.thumbnail,
                p.status
            FROM order_details od
            JOIN products p ON od.product_id = p.id
            WHERE od.order_id = ?
        `, [id]);

        const order = {
            ...orderRows[0],
            user_info: orderRows[0].username ? {
                username: orderRows[0].username,
                email: orderRows[0].email,
                phone: orderRows[0].phone
            } : null,
            products: details.map(item => ({
                id: item.product_id,
                name: item.product_name,
                thumbnail: item.thumbnail,
                price: parseInt(item.price),
                quantity: parseInt(item.quantity),
                subtotal: parseInt(item.price) * parseInt(item.quantity)
            }))
        };

        res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        console.error('Get order detail error:', error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy chi tiết đơn hàng"
        });
    }
};

/*
==============================
4. TẠO ORDER MỚI - HOÀN TOÀN PHÙ HỢP
==============================
*/
// const createOrder = async (req, res) => {
//     const connection = await db.getConnection();

//     try {
//         await connection.beginTransaction();

//         const { 
//             user_id, 
//             note, 
//             payment_method, 
//             products 
//         } = req.body;

//         // Validation
//         if (!user_id) {
//             throw new Error("Thiếu user_id");
//         }
        
//         if (!products || !Array.isArray(products) || products.length === 0) {
//             throw new Error("Giỏ hàng trống");
//         }

//         if (!['cash', 'card', 'bank_transfer', 'vnpay'].includes(payment_method)) {
//             throw new Error("Phương thức thanh toán không hợp lệ");
//         }

//         // Tính tổng tiền và kiểm tra sản phẩm
//         let total = 0;
//         const orderProducts = [];

//         for (const item of products) {
//             const [productRows] = await connection.query(`
//                 SELECT id, name, price, quantity, status 
//                 FROM products 
//                 WHERE id = ? AND status = TRUE
//             `, [item.product_id]);

//             if (productRows.length === 0) {
//                 throw new Error(`Sản phẩm ID ${item.product_id} không tồn tại hoặc đã ngừng kinh doanh`);
//             }

//             const product = productRows[0];
//             if (product.quantity < item.quantity) {
//                 throw new Error(`Sản phẩm ${product.name} không đủ hàng (còn ${product.quantity})`);
//             }

//             const subtotal = parseInt(product.price) * parseInt(item.quantity);
//             total += subtotal;

//             orderProducts.push({
//                 product_id: product.id,
//                 price: product.price,
//                 quantity: item.quantity
//             });

//             // Cập nhật quantity
//             await connection.query(`
//                 UPDATE products 
//                 SET quantity = quantity - ? 
//                 WHERE id = ?
//             `, [item.quantity, product.id]);
//         }

//         // Tạo order
//         const [orderResult] = await connection.query(`
//             INSERT INTO orders (user_id, total, status, note, payment_method)
//             VALUES (?, ?, 'pending', ?, ?)
//         `, [user_id, total, note || null, payment_method]);

//         const orderId = orderResult.insertId;

//         // Tạo order details
//         for (const item of orderProducts) {
//             await connection.query(`
//                 INSERT INTO order_details (order_id, product_id, quantity, price)
//                 VALUES (?, ?, ?, ?)
//             `, [orderId, item.product_id, item.quantity, item.price]);
//         }

//         await connection.commit();

//         res.status(201).json({
//             success: true,
//             message: "Tạo đơn hàng thành công",
//             data: {
//                 order_id: orderId,
//                 total: total
//             }
//         });

//     } catch (error) {
//         await connection.rollback();
//         console.error('Create order error:', error);

//         res.status(error.message.includes('không') || error.message.includes('Thiếu') ? 400 : 500).json({
//             success: false,
//             message: error.message || "Không thể tạo đơn hàng"
//         });

//     } finally {
//         connection.release();
//     }
// };

const createOrder = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const userId = req.user.id;
    const { note, payment_method } = req.body;

    // 1. Lấy giỏ hàng
    const [cartItems] = await connection.execute(
      `
      SELECT 
        c.product_id,
        c.quantity,
        p.name,
        p.price,
        p.sale_price,
        p.quantity AS stock
      FROM carts c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
      FOR UPDATE
      `,
      [userId]
    );

    if (!cartItems.length) {
      throw new Error("Giỏ hàng trống");
    }
    const SHIPPING_FEE = 30000;
    let total = 0;
    const orderDetails = [];

    // 2. Validate + tính tiền
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        throw new Error(`"${item.name}" chỉ còn ${item.stock}`);
      }

      const price = item.sale_price || item.price;

      total += price * item.quantity;

      orderDetails.push([
        item.product_id,
        item.quantity,
        price
      ]);
    }
    total += SHIPPING_FEE;
    // 3. Tạo order
    const [orderResult] = await connection.execute(
      `
      INSERT INTO orders (user_id, total, status, note, payment_method)
      VALUES (?, ?, 'pending', ?, ?)
      `,
      [userId, total, note || '', payment_method]
    );

    const orderId = orderResult.insertId;

    // 4. order_details
    const values = orderDetails.map(item => [
      orderId,
      item[0],
      item[1],
      item[2]
    ]);

    await connection.query(
      `INSERT INTO order_details (order_id, product_id, quantity, price) VALUES ?`,
      [values]
    );

    // 5. Trừ kho
    for (const item of cartItems) {
      await connection.execute(
        `UPDATE products SET quantity = quantity - ? WHERE id = ?`,
        [item.quantity, item.product_id]
      );
    }

    // 6. Xóa cart
    await connection.execute(
      `DELETE FROM carts WHERE user_id = ?`,
      [userId]
    );

    await connection.commit();

    res.json({
      success: true,
      message: "Đặt hàng thành công",
      data: {
        order_id: orderId,
        total,
        order_code: `DH${String(orderId).padStart(6, '0')}`
      }
    });

  } catch (error) {
    await connection.rollback();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    connection.release();
  }
};

/*
==============================
5. CẬP NHẬT TRẠNG THÁI ORDER
==============================
*/
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validation
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Thiếu ID đơn hàng"
            });
        }

        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Trạng thái không hợp lệ. Các trạng thái được phép: ${validStatuses.join(', ')}`
            });
        }

        // ✅ FIX 1: JOIN orders + users để lấy username, email
        const [existingOrder] = await db.query(`
            SELECT 
                o.id, 
                o.status, 
                o.total, 
                o.created_at,
                u.username,
                u.email
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id  -- 👈 JOIN với user_id
            WHERE o.id = ?
        `, [id]);

        if (existingOrder.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Đơn hàng không tồn tại"
            });
        }

        const currentStatus = existingOrder[0].status;
        const newStatus = status;

        // Kiểm tra logic chuyển trạng thái
        const statusTransitionRules = {
            'pending': ['confirmed', 'completed','cancelled'],
            'confirmed': ['completed', 'cancelled'],
            'completed': [],
            'cancelled': []
        };

        if (!statusTransitionRules[currentStatus]?.includes(newStatus)) {
            return res.status(400).json({
                success: false,
                message: `Không thể chuyển từ trạng thái "${currentStatus}" sang "${newStatus}". 
                         Kiểm tra quy trình chuyển trạng thái hợp lệ.`
            });
        }

        // Cập nhật trạng thái
        const [result] = await db.query(`
            UPDATE orders 
            SET 
                status = ?,
                updated_at = NOW()
            WHERE id = ?
        `, [newStatus, id]);

        if (result.affectedRows === 0) {
            return res.status(500).json({
                success: false,
                message: "Không thể cập nhật trạng thái đơn hàng"
            });
        }

        // ✅ FIX 2: Lấy thông tin ĐÃ CẬP NHẬT với JOIN
        const [updatedOrder] = await db.query(`
            SELECT 
                o.id, 
                o.status, 
                o.total, 
                o.created_at,
                o.updated_at,
                u.username,
                u.email
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
            WHERE o.id = ?
        `, [id]);

        res.status(200).json({
            success: true,
            message: `Cập nhật trạng thái từ "${currentStatus}" → "${newStatus}" thành công`,
            data: {
                order: updatedOrder[0]
            }
        });

    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: error.message || "Lỗi server nội bộ"
        });
    }
};



/*
==============================
6. XÓA ORDER (SET NULL USER_ID)
==============================
*/
// ✅ OrderController.js - deleteOrder FIXED
const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🗑️ DELETE Order ID: ${id}`);

        // 1. Kiểm tra order tồn tại
        const [order] = await db.query(`
            SELECT id, status, total 
            FROM orders 
            WHERE id = ?
        `, [id]);

        if (order.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Đơn hàng không tồn tại"
            });
        }

        const orderData = order[0];
        console.log('📋 Order:', orderData);

        // 2. Chỉ cho phép xóa pending/cancelled
        const allowedStatuses = ['pending', 'cancelled'];
        if (!allowedStatuses.includes(orderData.status)) {
            return res.status(400).json({
                success: false,
                message: `Không thể xóa đơn hàng "${orderData.status}" (Chỉ xóa: ${allowedStatuses.join(', ')})`
            });
        }

        // ✅ 3. KIỂM TRA BẢNG order_items CÓ TỒN TẠI KHÔNG
        try {
            // Thử query để check table tồn tại
            await db.query("SELECT 1 FROM order_items LIMIT 1");
            
            // Nếu OK → XÓA order_items
            console.log('🧹 Deleting order_items...');
            await db.query("DELETE FROM order_items WHERE order_id = ?", [id]);
            console.log('✅ order_items deleted');
        } catch (tableError) {
            // Bảng không tồn tại → Skip
            console.log('ℹ️ Table order_items không tồn tại → Skip');
        }

        // 4. XÓA orders
        const [result] = await db.query("DELETE FROM orders WHERE id = ?", [id]);
        
        console.log('✅ Orders deleted:', result.affectedRows);

        res.json({
            success: true,
            message: "Xóa đơn hàng thành công!",
            data: {
                deleted_id: id,
                status: orderData.status,
                affected_rows: result.affectedRows,
                note: "order_items đã được xử lý (nếu tồn tại)"
            }
        });

    } catch (error) {
        console.error('💥 Delete order ERROR:', error);
        res.status(500).json({
            success: false,
            message: "Lỗi server: " + error.message
        });
    }
};
const getTopSellingProducts = async (req, res) => {
    try {
        const { 
            limit = 10,      // Mặc định 10 sản phẩm
            min_orders = 5,  // Tối thiểu 5 đơn hàng
            days = 30        // Mặc định 1 tháng
        } = req.query;

        // ✅ SQL: ĐẾM SỐ LƯỢNG ĐƠN HÀNG theo product_id trong khoảng thời gian
        const sql = `
            SELECT 
                p.id,
                p.name,
                p.thumbnail,
                p.price,
                p.sale_price,
                p.quantity,
                COUNT(DISTINCT od.order_id) as total_orders,
                SUM(od.quantity) as total_sold,
                SUM(od.quantity * od.price) as total_revenue,
                ROUND(AVG(od.price), 0) as avg_price
            FROM products p
            LEFT JOIN order_details od ON p.id = od.product_id
            LEFT JOIN orders o ON od.order_id = o.id AND o.status = 'completed'
            WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
              AND COUNT(DISTINCT od.order_id) >= ?
            GROUP BY p.id
            HAVING total_orders >= ?
            ORDER BY total_orders DESC, total_sold DESC
            LIMIT ?
        `;

        const [rows] = await db.query(sql, [days, min_orders, min_orders, limit]);

        // ✅ Parse gallaries nếu có
        const data = rows.map(item => ({
            ...item,
            gallaries: item.gallaries ? JSON.parse(item.gallaries) : [],
            total_revenue_formatted: new Intl.NumberFormat('vi-VN').format(item.total_revenue),
            percentage_sold: item.quantity > 0 ? Math.round((item.total_sold / item.quantity) * 100) : 0
        }));

        res.status(200).json({
            success: true,
            message: `Top ${data.length} sản phẩm bán chạy nhất`,
            data,
            filters: {
                days: parseInt(days),
                min_orders: parseInt(min_orders),
                limit: parseInt(limit)
            },
            summary: {
                total_products: data.length,
                date_range: `${days} ngày qua`
            }
        });

    } catch (error) {
        console.error("Lỗi top selling products:", error);
        res.status(500).json({
            success: false,
            message: "Lỗi hệ thống"
        });
    }
};

// API: THỐNG KÊ DOANH THU THEO SẢN PHẨM (Admin)
const getProductRevenueStats = async (req, res) => {
    try {
        const { days = 30 } = req.query;

        const sql = `
            SELECT 
                p.name,
                p.thumbnail,
                COUNT(DISTINCT od.order_id) as orders_count,
                SUM(od.quantity) as units_sold,
                SUM(od.quantity * od.price) as revenue,
                ROUND(AVG(od.price), 0) as avg_price
            FROM products p
            JOIN order_details od ON p.id = od.product_id
            JOIN orders o ON od.order_id = o.id 
            WHERE o.status = 'completed' 
              AND o.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
            GROUP BY p.id, p.name, p.thumbnail
            HAVING orders_count >= 1
            ORDER BY revenue DESC
            LIMIT 20
        `;

        const [rows] = await db.query(sql, [days]);

        res.status(200).json({
            success: true,
            data: rows.map(item => ({
                ...item,
                revenue_formatted: new Intl.NumberFormat('vi-VN').format(item.revenue)
            }))
        });

    } catch (error) {
        console.error("Lỗi revenue stats:", error);
        res.status(500).json({ success: false, message: "Lỗi hệ thống" });
    }
};






module.exports = {
    getOrders,
    getOrdersByUser,
    getTopSellingProducts,
    getProductRevenueStats,
    getOrderById,
    createOrder,
    updateOrderStatus,
    deleteOrder
};





