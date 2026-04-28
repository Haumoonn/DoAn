import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';


export default function CreateProduct() {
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

  // 1. Lấy danh sách danh mục khi component hiển thị
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/categories');
        if (res.data.success) {
          setCategories(res.data.data);
          if (res.data.data.length > 0) {
            setFormData(prev => ({ ...prev, category_id: res.data.data[0].id }));
          }
        }
      } catch (error) {
        console.error("Lỗi khi lấy danh mục:", error);
      }
    };
    fetchCategories();
  }, []);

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
    setGallaries(newGallaries);
  };

  // ✅ HÀM SUBMIT VỚI JWT TOKEN
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // ✅ 1. Lấy token từ localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        alert('⚠️ Vui lòng đăng nhập với tài khoản Admin!');
        navigate('/login');
        return;
      }

      // ✅ 2. Chuẩn bị data
      const dataToSubmit = { 
        ...formData, 
        quantity: parseInt(formData.quantity) || 0, // ✅ Chuyển thành số
        gallaries: gallaries.filter(url => url.trim() !== '') // ✅ Lọc URL rỗng
      };

      // ✅ 3. Gửi request VỚI TOKEN
      const res = await axios.post('http://localhost:5000/api/products', dataToSubmit, {
        headers: {
          'Authorization': `Bearer ${token}`, // ✅ GỬI TOKEN
          'Content-Type': 'application/json'
        }
      });

      if (res.data.success) {
        alert('✅ Thêm sản phẩm thành công!');
        navigate('/products');
      }
    } catch (error) {
      console.error('Lỗi chi tiết:', error.response?.data);
      
      // ✅ Xử lý lỗi cụ thể
      if (error.response?.status === 401) {
        alert('❌ Token không hợp lệ! Vui lòng đăng nhập lại.');
        localStorage.removeItem('token');
        navigate('/login');
      } else if (error.response?.status === 403) {
        alert('❌ Bạn không có quyền Admin!');
      } else {
        alert('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể kết nối server'));
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 bg-white shadow-sm mt-10 rounded-lg border border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Create Product</h1>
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
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}