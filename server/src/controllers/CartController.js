// src/controllers/cartController.js
const db = require('../config/db'); // Đường dẫn database của bạn

class CartController {
  static async addToCart(req, res) {
    try {
      const { product_id, quantity = 1 } = req.body;
      const user_id = req.user.id; // ✅ req.user.id từ verifyToken của bạn

      if (!product_id || quantity < 1) {
        return res.status(400).json({ 
          success: false, 
          message: 'product_id và quantity bắt buộc' 
        });
      }

      // Kiểm tra sản phẩm
      const [products] = await db.execute(
        'SELECT id, name, price, quantity FROM products WHERE id = ?',
        [product_id]
      );

      if (products.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Sản phẩm không tồn tại' 
        });
      }

      const product = products[0];
      if (product.stock < quantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Chỉ còn ${product.quantity} sản phẩm` 
        });
      }

      // Kiểm tra giỏ hàng hiện tại
      const [existing] = await db.execute(
        'SELECT id, quantity FROM carts WHERE user_id = ? AND product_id = ?',
        [user_id, product_id]
      );

      if (existing.length > 0) {
        // Cập nhật số lượng
        const newQty = existing[0].quantity + quantity;
        await db.execute(
          'UPDATE carts SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [newQty, existing[0].id]
        );
        return res.json({ 
          success: true, 
          message: 'Cập nhật giỏ hàng thành công',
          action: 'updated'
        });
      } 
      await db.execute(
        'INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [user_id, product_id, quantity]
      );

      res.status(201).json({ 
        success: true, 
        message: 'Thêm vào giỏ hàng thành công',
        action: 'added'
      });

    } catch (error) {
      console.error('AddToCart error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Lỗi server: ' + error.message 
      });
    }
  }

static async getCart(req, res) {
  try {
    const user_id = req.user.id;
    console.log('🔍 Get cart for user:', user_id);
    // 1. LẤY GIỎ HÀNG + JOIN PRODUCTS
    const [carts] = await db.execute(`
      SELECT 
        c.id,
        c.product_id,
        c.quantity,
        c.created_at,
        c.updated_at,
        p.id as productId,
        p.name,
        p.price,
        p.thumbnail,
        p.quantity as stock,
        p.status,
        p.sale_price,
        IFNULL(p.sale_price, p.price) as display_price,
        (c.quantity * IFNULL(p.sale_price, p.price)) as subtotal
      FROM carts c
      INNER JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ? 
        AND p.status = TRUE
        AND c.quantity > 0
      ORDER BY c.updated_at DESC
    `, [user_id]);

    console.log(`📦 Found ${carts.length} cart items`);

    // 2. TÍNH TỔNG
    const totalItems = carts.length;
    const totalAmount = carts.reduce((sum, item) => {
      return sum + (item.quantity * item.display_price);
    }, 0);

    // 3. KIỂM TRA GIỎ HÀNG TRỐNG
    if (carts.length === 0) {
      return res.json({
        success: true,
        message: 'Giỏ hàng trống',
        data: {
          items: [],
          summary: {
            totalItems: 0,
            totalAmount: 0
          }
        }
      });
    }

    // 4. RESPONSE
    res.json({
      success: true,
      data: {
        items: carts.map(item => ({
          id: item.id,
          productId: item.productId,
          name: item.name,
          price: item.price,
          salePrice: item.sale_price,
          displayPrice: item.display_price,
          thumbnail: item.thumbnail,
          quantity: item.quantity,
          stock: item.stock,
          subtotal: item.subtotal
        })),
        summary: {
          totalItems,
          totalAmount: Number(totalAmount.toFixed(0))
        }
      }
    });

  } catch (error) {
    console.error('💥 GetCart ERROR:', {
      message: error.message,
      sql: error.sql,
      code: error.code
    });
    
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy giỏ hàng',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
static async updateCartItem(req, res) {
    try {
        // Lấy cartId từ params và quantity từ body
        const { cartId } = req.params;
        const { quantity } = req.body;

        // Kiểm tra xem req.user có tồn tại không (do middleware auth cung cấp)
        if (!req.user || !req.user.id) {
            return res.status(401).json({ success: false, message: 'Bạn cần đăng nhập' });
        }
        const user_id = req.user.id;

        // Chuyển đổi số lượng về kiểu Int để tính toán chính xác
        const newQty = parseInt(quantity);
        if (isNaN(newQty) || newQty < 1) {
            return res.status(400).json({ success: false, message: 'Số lượng phải lớn hơn hoặc bằng 1' });
        }

        // 1. Kiểm tra tồn kho thực tế
        // Theo sơ đồ: bảng products có cột 'id' và 'quantity'
        // Bảng carts có cột 'id', 'product_id', 'user_id'
        const [rows] = await db.execute(
            `SELECT p.quantity AS stock_left, p.name 
             FROM carts c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.id = ? AND c.user_id = ?`, 
            [cartId, user_id]
        );

        // Kiểm tra nếu không tìm thấy dòng này trong giỏ hàng của đúng user đó
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Mục giỏ hàng không tồn tại' });
        }

        // Kiểm tra tồn kho (Trường 'quantity' trong bảng Products của bạn)
        if (newQty > rows[0].stock_left) {
            return res.status(400).json({ 
                success: false, 
                message: `Sản phẩm ${rows[0].name} chỉ còn ${rows[0].stock_left} sản phẩm trong kho.` 
            });
        }

        // 2. Cập nhật số lượng mới vào bảng carts
        // Sơ đồ của bạn có trường 'updated_at' trong bảng carts
        const [result] = await db.execute(
            `UPDATE carts 
             SET quantity = ?, updated_at = CURRENT_TIMESTAMP 
             WHERE id = ? AND user_id = ?`,
            [newQty, cartId, user_id]
        );

        // Trả về phản hồi thành công
        res.json({ 
            success: true, 
            message: 'Cập nhật số lượng thành công',
            data: {
                cartId: cartId,
                newQuantity: newQty
            }
        });

    } catch (error) {
        // Log lỗi chi tiết ra console để bạn debug
        console.error('Lỗi tại updateCartItem:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Lỗi hệ thống khi cập nhật giỏ hàng',
            error: error.message 
        });
    }
}

  static async deleteCartItem(req, res) {
    try {
      const { cartId } = req.params;
      const user_id = req.user.id;

      const [result] = await db.execute(
        'DELETE FROM carts WHERE id = ? AND user_id = ?',
        [cartId, user_id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Không tìm thấy sản phẩm' 
        });
      }

      res.json({ 
        success: true, 
        message: 'Xóa thành công' 
      });

    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }

  static async clearCart(req, res) {
    try {
      const user_id = req.user.id;
      await db.execute('DELETE FROM carts WHERE user_id = ?', [user_id]);
      res.json({ success: true, message: 'Xóa toàn bộ giỏ hàng' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  }
}

module.exports = CartController;