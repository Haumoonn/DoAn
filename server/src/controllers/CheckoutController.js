const db = require('../config/db');

const checkoutSelected = async (req,res)=>{

    const connection = await db.getConnection();

    try{

        const {user_id,note}=req.body;

        if(!user_id){
            return res.status(400).json({
                success:false,
                message:"Thiếu user_id"
            });
        }

        await connection.beginTransaction();

        /*
        1️⃣ GET SELECTED CART
        */

        const [cartItems] = await connection.query(`
            SELECT 
                c.id,
                c.product_id,
                c.quantity,
                p.name,
                p.price,
                p.stock
            FROM carts c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id=? AND c.is_selected=1
        `,[user_id]);

        if(cartItems.length===0){

            await connection.rollback();

            return res.status(400).json({
                success:false,
                message:"Chưa chọn sản phẩm checkout"
            });

        }

        /*
        2️⃣ CHECK STOCK
        */

        for(const item of cartItems){

            if(item.quantity > item.stock){

                await connection.rollback();

                return res.status(400).json({
                    success:false,
                    message:`Sản phẩm ${item.name} không đủ hàng`
                });

            }

        }

        /*
        3️⃣ CALCULATE TOTAL
        */

        let total = 0;

        cartItems.forEach(item=>{
            total += item.price * item.quantity;
        });

        /*
        4️⃣ CREATE ORDER
        */

        const [order] = await connection.query(`
            INSERT INTO orders
            (user_id,status,note,total)
            VALUES (?,?,?,?)
        `,[user_id,"pending",note || null,total]);

        const orderId = order.insertId;

        /*
        5️⃣ CREATE ORDER DETAILS
        */

        for(const item of cartItems){

            await connection.query(`
                INSERT INTO order_details
                (order_id,product_id,price,quantity)
                VALUES (?,?,?,?)
            `,[
                orderId,
                item.product_id,
                item.price,
                item.quantity
            ]);

        }

        /*
        6️⃣ REDUCE STOCK
        */

        for(const item of cartItems){

            await connection.query(`
                UPDATE products
                SET stock = stock - ?
                WHERE id = ?
            `,[
                item.quantity,
                item.product_id
            ]);

        }

        /*
        7️⃣ DELETE CART
        */

        await connection.query(`
            DELETE FROM carts
            WHERE user_id=? AND is_selected=1
        `,[user_id]);

        await connection.commit();

        res.json({
            success:true,
            message:"Checkout thành công",
            order_id:orderId
        });

    }catch(error){

        await connection.rollback();

        console.error("Checkout error:",error);

        res.status(500).json({
            success:false,
            message:error.message
        });

    }finally{

        connection.release();

    }

};

module.exports={
    checkoutSelected
};