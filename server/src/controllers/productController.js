const db = require('../config/db');

// 1. LẤY TẤT CẢ SẢN PHẨM (User + Admin)
const getProducts = async (req, res) => {
    try {
        let query = `
            SELECT 
                p.*, 
                c.name as category_name
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id
        `;
        let queryParams = [];

        // Lọc theo tên category (tiếng Việt) - phù hợp với frontend
        if (req.query.category_name) {
            query += ` WHERE c.name = ?`;
            queryParams.push(req.query.category_name);
        }

        // Sắp xếp theo created_at mới nhất trước
        query += ` ORDER BY p.created_at DESC`;

        const [rows] = await db.query(query, queryParams);

        // Format data với field 'category'
        const data = rows.map(item => ({
            ...item,
            gallaries: item.gallaries ? JSON.parse(item.gallaries) : [],
            category: item.category_name || 'Sản phẩm khác' // Trả về tên category
        }));

        res.status(200).json({ 
            success: true, 
            data,
            total: data.length
        });
    } catch (error) {
        console.error("Lỗi lấy danh sách:", error);
        res.status(500).json({ success: false, message: "Lỗi hệ thống" });
    }
};

// 2. LẤY CHI TIẾT SẢN PHẨM THEO ID (User + Admin)
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(`
      SELECT 
        p.*, 
        c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy sản phẩm"
      });
    }

    const product = rows[0];

    // Parse gallaries
    product.gallaries = product.gallaries
      ? JSON.parse(product.gallaries)
      : [];

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Lỗi hệ thống"
    });
  }
};
// 3. THÊM SẢN PHẨM MỚI (Chỉ Admin) - ✅ ĐÃ THÊM QUANTITY
const addProduct = async (req, res) => {
    try {
        const { 
            name, price, sale_price, status, quantity, // ✅ Thêm quantity
            description, short_description, thumbnail, category_id,
            gallaries 
        } = req.body;

        // 1. Kiểm tra đầu vào
        if (!name || !price || !category_id || quantity === undefined || quantity < 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Vui lòng nhập đầy đủ tên, giá, danh mục và số lượng hợp lệ (>= 0)" 
            });
        }

        const gallariesJson = JSON.stringify(gallaries || []);

        // 2. Câu lệnh INSERT - ✅ Thêm quantity (10 cột)
        const sql = `INSERT INTO products 
            (name, price, sale_price, status, quantity, description, short_description, thumbnail, category_id, gallaries) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            name, 
            price, 
            sale_price || null, 
            status ?? true, 
            quantity, // ✅ Thêm quantity
            description || null, 
            short_description || null, 
            thumbnail || null, 
            category_id, 
            gallariesJson
        ];

        const [result] = await db.query(sql, values);

        res.status(201).json({ 
            success: true, 
            message: "Thêm sản phẩm thành công", 
            data: { id: result.insertId } 
        });

    } catch (error) {
        console.error("Lỗi MySQL:", error);
        res.status(500).json({ success: false, message: "Lỗi hệ thống khi thêm sản phẩm" });
    }
};

// 4. CẬP NHẬT SẢN PHẨM (Chỉ Admin) - ✅ ĐÃ THÊM QUANTITY
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            name, price, sale_price, status, quantity, // ✅ Thêm quantity
            description, short_description, thumbnail, category_id, gallaries 
        } = req.body;

        const [existing] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Không tồn tại" });

        const old = existing[0];
        const gallariesJson = gallaries ? JSON.stringify(gallaries) : old.gallaries;

        // ✅ Sửa lỗi syntax và thêm quantity
        await db.query(
            `UPDATE products 
             SET name = ?, price = ?, sale_price = ?, status = ?, quantity = ?, 
                 description = ?, short_description = ?, thumbnail = ?, category_id = ?, gallaries = ?
             WHERE id = ?`,
            [
                name || old.name,
                price || old.price,
                sale_price !== undefined ? sale_price : old.sale_price, // ✅ Sửa lỗi syntax
                status !== undefined ? status : old.status,
                quantity !== undefined ? quantity : old.quantity, // ✅ Thêm quantity
                description || old.description,
                short_description || old.short_description,
                thumbnail || old.thumbnail,
                category_id || old.category_id,
                gallariesJson,
                id
            ]
        );

        res.status(200).json({ success: true, message: "Cập nhật thành công" });
    } catch (error) {
        console.error("Lỗi update:", error);
        res.status(500).json({ success: false, message: "Lỗi cập nhật" });
    }
};

// 5. XÓA SẢN PHẨM (Chỉ Admin)
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Không tìm thấy" });
        res.status(200).json({ success: true, message: "Xóa thành công" });
    } catch (error) {
        console.error("Lỗi delete:", error);
        res.status(500).json({ success: false, message: "Lỗi xóa" });
    }
};


// API: SẢN PHẨM BÁN CHẠY (Bán trên 5 sản phẩm)
const getBestSellingProducts = async (req, res) => {
    try {
        const { limit = 10 } = req.query;

        const sql = `
            SELECT 
                p.id,
                p.name,
                p.price,
                p.sale_price,
                p.status,
                p.quantity as stock,
                p.thumbnail,
                p.category_id,
                p.created_at,
                COALESCE(SUM(od.quantity), 0) as total_sold
            FROM products p
            LEFT JOIN order_details od ON p.id = od.product_id
            LEFT JOIN orders o ON od.order_id = o.id
                AND o.status = 'completed'
            WHERE p.status = TRUE
            GROUP BY 
                p.id, p.name, p.price, p.sale_price,
                p.status, p.quantity, p.thumbnail,
                p.category_id, p.created_at
            ORDER BY total_sold DESC
            LIMIT ?
        `;

        const [rows] = await db.query(sql, [parseInt(limit)]);

        const data = rows.map(item => ({
            id:         item.id,
            name:       item.name,
            price:      item.price,
            sale_price: item.sale_price,
            thumbnail:  item.thumbnail,
            stock:      item.stock,
            created_at: item.created_at,
            total_sold: item.total_sold
        }));

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error('Lỗi API Best Sellers:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi hệ thống'
        });
    }
};


// API: SẢN PHẨM MỚI NHẤT (Dựa trên ngày tạo sản phẩm, lấy những sản phẩm được tạo trong vòng 15 ngày qua)
const getNewProducts = async (req, res) => {
  try {
    // Truy vấn các sản phẩm được tạo trong vòng 15 ngày qua
    const sql = `
      SELECT * FROM products 
      WHERE created_at >= NOW() - INTERVAL 15 DAY 
      AND status = TRUE
      ORDER BY created_at DESC
    `;

    const [rows] = await db.query(sql);

    // Kiểm tra nếu không có sản phẩm nào
    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Không có sản phẩm mới trong 15 ngày qua",
        data: []
      });
    }

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Error in getNewProducts:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy sản phẩm mới",
      error: error.message
    });
  }
};

// API: LẤY SẢN PHẨM THEO DANH MỤC (Dựa trên ID danh mục, ví dụ: /api/products/category/1)
const getProductsByCategoryId = async (req, res) => {
  try {
    const { id } = req.params; // /api/products/category/:id

    const [rows] = await db.query(`
      SELECT 
        p.*,
        c.name AS category_name
      FROM products p
      INNER JOIN categories c ON p.category_id = c.id
      WHERE p.category_id = ?
      AND p.status = TRUE
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Danh mục không có sản phẩm"
      });
    }

    const products = rows.map(item => ({
      ...item,
      gallaries: item.gallaries ? JSON.parse(item.gallaries) : []
    }));

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Lỗi hệ thống"
    });
  }
};

// API: lấy sản phẩm có giá khuyến mãi
const getSaleProducts = async (req, res) => {
    try {
        const { limit = 20 } = req.query;

        const [rows] = await db.query(`
            SELECT 
                id,
                name,
                price,
                sale_price,
                thumbnail,
                quantity,
                created_at,
                ROUND((price - sale_price) / price * 100) as discount_percent
            FROM products
            WHERE status = TRUE
              AND sale_price IS NOT NULL
              AND sale_price > 0
              AND sale_price < price
            ORDER BY discount_percent DESC
            LIMIT ?
        `, [parseInt(limit)]);

        const data = rows.map(item => ({
            id:               item.id,
            name:             item.name,
            price:            item.price,
            sale_price:       item.sale_price,
            thumbnail:        item.thumbnail,
            quantity:         item.quantity,
            created_at:       item.created_at,
            discount_percent: item.discount_percent
        }));

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error('Lỗi getSaleProducts:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi hệ thống'
        });
    }
};
const searchProducts = async (req, res) => {
  try {
    // 1. Lấy và ép kiểu các tham số từ query string
    const { 
      keyword = "", 
      minPrice, 
      maxPrice, 
      page = 1, 
      limit = 10 
    } = req.query;

    const limitNum = parseInt(limit) || 10;
    const pageNum = parseInt(page) || 1;
    const offsetNum = (pageNum - 1) * limitNum;

    // 2. Khởi tạo câu truy vấn gốc
    let query = `SELECT * FROM products WHERE status = 1`;
    let countQuery = `SELECT COUNT(*) as total FROM products WHERE status = 1`;
    let params = [];

    // 3. Xây dựng điều kiện tìm kiếm động
    let filterSql = "";

    if (keyword.trim()) {
      filterSql += ` AND name LIKE ?`;
      params.push(`%${keyword.trim()}%`);
    }

    if (minPrice && !isNaN(minPrice)) {
      filterSql += ` AND price >= ?`;
      params.push(Number(minPrice));
    }

    if (maxPrice && !isNaN(maxPrice)) {
      filterSql += ` AND price <= ?`;
      params.push(Number(maxPrice));
    }

    // 4. Thực hiện đếm tổng số sản phẩm trước (để phân trang)
    const [countResult] = await db.query(countQuery + filterSql, params);
    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / limitNum);

    // 5. Thêm sắp xếp và phân trang vào câu truy vấn chính
    // QUAN TRỌNG: Dùng .query() thay vì .execute() để tránh lỗi LIMIT/OFFSET
    const finalQuery = query + filterSql + ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    
    // Thêm tham số cho LIMIT và OFFSET
    const finalParams = [...params, limitNum, offsetNum];

    console.log("SQL:", finalQuery);
    console.log("Params:", finalParams);

    const [rows] = await db.query(finalQuery, finalParams);

    // 6. Trả về kết quả
    res.json({
      success: true,
      data: rows,
      pagination: {
        totalItems,
        totalPages,
        currentPage: pageNum,
        limit: limitNum
      }
    });

  } catch (error) {
    console.error("Search error detailed:", error);
    res.status(500).json({
      success: false,
      message: "Đã có lỗi xảy ra khi tìm kiếm sản phẩm.",
      error: error.message // Chỉ nên dùng khi đang dev
    });
  }
};

module.exports = { 
    getProducts,
    getProductById, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    getBestSellingProducts,
    getNewProducts,
    getProductsByCategoryId,
    getSaleProducts,
    searchProducts
 };