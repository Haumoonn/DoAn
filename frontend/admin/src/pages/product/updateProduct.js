import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

export default function UpdateProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State để lưu danh sách categories từ server
  const [categories, setCategories] = useState([]);

  // Quản lý state cho form
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    sale_price: '',
    quantity: '',
    short_description: '',
    description: '',
    thumbnail: '',
    category_id: '',
    status: true
  });

  // State riêng cho danh sách ảnh Gallaries
  const [gallaries, setGallaries] = useState(['']);
  const [loading, setLoading] = useState(true);

  // 1. Lấy danh sách danh mục + LOAD PRODUCT DATA
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
        
        // Lấy categories
        const catRes = await axios.get('http://localhost:5000/api/categories', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (catRes.data.success) {
          setCategories(catRes.data.data);
        }

        // Lấy product hiện tại
        const prodRes = await axios.get(`http://localhost:5000/api/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (prodRes.data.success) {
          const product = prodRes.data.data;
          
          // Fill form với data cũ
          setFormData({
            name: product.name || '',
            price: product.price || '',
            sale_price: product.sale_price || '',
            quantity: product.quantity || '',
            short_description: product.short_description || '',
            description: product.description || '',
            thumbnail: product.thumbnail || '',
            category_id: product.category_id || '',
            status: product.status === 1 || product.status === true
          });

          // Fill gallaries
          setGallaries(product.gallaries && product.gallaries.length > 0 
            ? product.gallaries 
            : ['']
          );
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu:", error);
        if (error.response?.status === 401) {
          localStorage.clear();
          navigate('/login');
        }
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  const handleGalleryChange = (index, value) => {
    const newGallaries = [...gallaries];
    newGallaries[index] = value;
    setGallaries(newGallaries);
  };

  const addGalleryInput = () => setGallaries([...gallaries, '']);

  const removeGalleryInput = (index) => {
    const newGallaries = gallaries.filter((_, i) => i !== index);
    setGallaries(newGallaries.length > 0 ? newGallaries : ['']);
  };

  // ✅ HÀM UPDATE VỚI JWT TOKEN - GIỐNG CREATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // ✅ 1. Lấy token từ localStorage
      const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
      
      if (!token) {
        alert('⚠️ Vui lòng đăng nhập với tài khoản Admin!');
        navigate('/login');
        return;
      }

      // ✅ 2. Chuẩn bị data - CLEAN
      const dataToSubmit = { 
        ...formData, 
        price: parseInt(formData.price) || 0,
        sale_price: formData.sale_price ? parseInt(formData.sale_price) : null, // ✅ FIX lỗi ''
        quantity: formData.quantity ? parseInt(formData.quantity) : 0,
        category_id: parseInt(formData.category_id),
        gallaries: gallaries.filter(url => url.trim() !== '') // ✅ Lọc URL rỗng
      };

      // ✅ 3. Gửi PUT request VỚI TOKEN
      const res = await axios.put(`http://localhost:5000/api/products/${id}`, dataToSubmit, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (res.data.success) {
        alert('✅ Cập nhật sản phẩm thành công!');
        navigate('/products');
      }
    } catch (error) {
      console.error('Lỗi chi tiết:', error.response?.data);
      
      // ✅ Xử lý lỗi cụ thể - GIỐNG CREATE
      if (error.response?.status === 401) {
        alert('❌ Token không hợp lệ! Vui lòng đăng nhập lại.');
        localStorage.clear();
        navigate('/login');
      } else if (error.response?.status === 403) {
        alert('❌ Bạn không có quyền Admin!');
      } else {
        alert('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể kết nối server'));
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-8 bg-white shadow-sm mt-10 rounded-lg border border-gray-100">
        <div className="text-center py-12">Loading product data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-8 bg-white shadow-sm mt-10 rounded-lg border border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Update Product (ID: {id})</h1>
        <button 
          onClick={() => navigate('/products')}
          className="px-4 py-2 text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="name"
            placeholder="Product name..."
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Category <span className="text-red-500">*</span></label>
          <select
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            required
          >
            <option value="">-- Select Category --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price & Sale Price */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Price <span className="text-red-500">*</span></label>
            <input
              type="number"
              name="price"
              placeholder="0"
              min="0"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Sale Price</label>
            <input
              type="number"
              name="sale_price"
              placeholder="0"
              min="0"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={formData.sale_price}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Quantity <span className="text-red-500">*</span></label>
          <input
            type="number"
            name="quantity"
            placeholder="0"
            min="0"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.quantity}
            onChange={handleChange}
            required
          />
        </div>

        {/* Short Description */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Short Description</label>
          <textarea
            name="short_description"
            rows="3"
            placeholder="Short description..."
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.short_description}
            onChange={handleChange}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
          <textarea
            name="description"
            rows="6"
            placeholder="Full description..."
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        {/* Thumbnail */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Thumbnail</label>
          <input
            type="text"
            name="thumbnail"
            placeholder="Thumbnail URL..."
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.thumbnail}
            onChange={handleChange}
          />
        </div>

        {/* Gallaries */}
        <div className="space-y-3">
          <label className="block text-sm font-bold text-gray-700 mb-1">Gallaries</label>
          {gallaries.map((url, index) => (
            <div key={index} className="flex gap-2 items-center">
              <input
                type="text"
                value={url}
                placeholder={`Gallery image ${index + 1}...`}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none"
                onChange={(e) => handleGalleryChange(index, e.target.value)}
              />
              {gallaries.length > 1 && (
                <button 
                  type="button" 
                  onClick={() => removeGalleryInput(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  🗑️
                </button>
              )}
            </div>
          ))}
          <button 
            type="button" 
            onClick={addGalleryInput}
            className="bg-blue-500 text-white px-4 py-1.5 rounded-lg text-sm mt-2"
          >
            Add Image
          </button>
        </div>

        {/* Status */}
        <div className="flex items-center space-x-3">
          <label className="text-sm font-bold text-gray-700">Status</label>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              name="status"
              className="sr-only peer" 
              checked={formData.status}
              onChange={handleChange}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Buttons */}
        <div className="pt-6 border-t flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md"
          >
            Update Product
          </button>
        </div>
      </form>
    </div>
  );
}