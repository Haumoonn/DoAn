import React, { createContext, useContext, useReducer, useEffect } from 'react';

// ✅ Context
const CartContext = createContext();

// ✅ Initial state
const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false
};

// ✅ Reducer - QUAN TRỌNG: Pure function, KHÔNG gọi API
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      const totalItems = action.payload.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const totalPrice = action.payload.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0);
      return {
        ...state,
        items: action.payload,
        totalItems,
        totalPrice
      };
    
    case 'ADD_ITEM':
  const existingItem = state.items.find(item => item.id === action.payload.id);
  let newItems;
  if (existingItem) {
    newItems = state.items.map(item =>
      item.id === action.payload.id
        ? { 
            ...item, 
            quantity: (item.quantity || 0) + 1,
            // ✅ Tính subtotal
            subtotal: (item.price * ((item.quantity || 0) + 1))
          }
        : item
    );
  } else {
    newItems = [...state.items, { 
      ...action.payload, 
      quantity: 1,
      // ✅ Chuẩn hóa displayPrice & subtotal
      displayPrice: action.payload.sale_price || action.payload.price || 0,
      subtotal: action.payload.price || 0
    }];
  }
  return {
    ...state,
    items: newItems,
    totalItems: state.totalItems + 1,
    totalPrice: state.totalPrice + (action.payload.price || 0)
  };

// ✅ Sửa UPDATE_QUANTITY
case 'UPDATE_QUANTITY':
  const updatedItems = state.items.map(item =>
    item.id === action.payload.id
      ? { 
          ...item, 
          quantity: action.payload.quantity,
          subtotal: item.price * action.payload.quantity // ✅ Tính lại subtotal
        }
      : item
  );
      return {
        ...state,
        items: updatedItems,
        totalItems: updatedItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
        totalPrice: updatedItems.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0)
      };
    
    case 'REMOVE_ITEM':
      const filteredItems = state.items.filter(item => item.id !== action.payload.id);
      return {
        ...state,
        items: filteredItems,
        totalItems: filteredItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
        totalPrice: filteredItems.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0)
      };
    
    case 'CLEAR_CART':
      return initialState;
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    default:
      return state;
  }
};

// ✅ Provider
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // ✅ 1. Fetch từ API + Sync localStorage
  useEffect(() => {
    const fetchCart = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const token = localStorage.getItem('token');
        
        if (token) {
          // ✅ GỌI API
          const res = await fetch('http://localhost:5000/api/cart', {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          if (res.ok) {
            const result = await res.json();
            if (result.success && result.data?.items) {
              // ✅ API trả data.items → dispatch SET_CART
              dispatch({ type: 'SET_CART', payload: result.data.items });
              localStorage.setItem('cart', JSON.stringify(result.data.items));
            }
          }
        } else {
          // ✅ Không có token → đọc localStorage
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            dispatch({ type: 'SET_CART', payload: JSON.parse(savedCart) });
          }
        }
      } catch (error) {
        console.warn('⚠️ Fetch cart lỗi:', error);
        // Fallback localStorage
        try {
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            dispatch({ type: 'SET_CART', payload: JSON.parse(savedCart) });
          }
        } catch (e) {
          console.error('localStorage lỗi:', e);
        }
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    fetchCart();
  }, []); // ✅ Chỉ chạy 1 lần lúc mount

  // ✅ 2. Sync localStorage khi items thay đổi (local actions)
  useEffect(() => {
    if (state.items.length > 0) {
      localStorage.setItem('cart', JSON.stringify(state.items));
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    }
  }, [state.items]);

  // ✅ Actions giữ nguyên
  const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: item });
  // ✅ Cập nhật hàm updateQuantity trong CartProvider
const updateQuantity = async (id, quantity) => {
  // 1. Chặn số lượng nhỏ hơn 1
  if (quantity < 1) {
    await removeItem(id);
    return;
  }

  try {
    const token = localStorage.getItem('token');
    
    // 2. Nếu đã đăng nhập, gọi API để đồng bộ Database
    if (token) {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const res = await fetch(`http://localhost:5000/api/cart/update/${id}`, {
        method: 'PUT', // Hoặc 'PATCH' tùy theo Router của bạn
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ quantity })
      });

      const result = await res.json();

      if (!res.ok) {
        // Nếu lỗi (ví dụ: vượt quá tồn kho), hiện thông báo và không update State
        alert(result.message || 'Không thể cập nhật số lượng');
        return;
      }
    }

    // 3. Cập nhật State cục bộ (Dispatch sẽ chạy nếu không có token HOẶC API thành công)
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });

  } catch (error) {
    console.error('⚠️ Lỗi updateQuantity API:', error);
    alert('Lỗi kết nối server, vui lòng thử lại sau.');
  } finally {
    dispatch({ type: 'SET_LOADING', payload: false });
  }
};

// ✅ Cập nhật hàm removeItem để đồng bộ API xóa (nếu bạn đã có API DELETE)
  const removeItem = async (id) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        dispatch({ type: 'SET_LOADING', payload: true });
        // Giả sử bạn có API: DELETE /api/cart/:cartId
        await fetch(`http://localhost:5000/api/cart/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      dispatch({ type: 'REMOVE_ITEM', payload: { id } });
    } catch (error) {
      console.error('⚠️ Lỗi removeItem API:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };
  const clearCart = () => dispatch({ type: 'CLEAR_CART' });
  const setLoading = (isLoading) => dispatch({ type: 'SET_LOADING', payload: isLoading });

  const value = {
    cart: state,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setLoading
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart phải dùng trong CartProvider');
  return context;
};