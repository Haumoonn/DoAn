import React, { useEffect, useState } from 'react';
import ProfileSidebar from '../components/ui/ProfileSidebar';
const ProfilePage = () => {
  // ✅ States
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    lastName: '',
    firstName: '',
    phone: '',
    address: '',
    skype: '',
    gender: 'Nam',
    dob: '',
    city: '',
    district: ''
  });

  const [selectedProvinceCode, setSelectedProvinceCode] = useState('');
  const [selectedDistrictCode, setSelectedDistrictCode] = useState('');

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  // ✅ 1. LOAD TỈNH
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const res = await fetch("https://provinces.open-api.vn/api/p/");
        if (!res.ok) throw new Error('Lỗi tải tỉnh');
        const data = await res.json();
        setProvinces(data);
      } catch (error) {
        console.error('❌ Lỗi provinces:', error);
      }
    };
    fetchProvinces();
  }, []);

  // ✅ 2. LOAD HUYỆN khi chọn tỉnh
  useEffect(() => {
  if (!selectedProvinceCode) {
    setDistricts([]);
    setSelectedDistrictCode('');
    return;
  }

  const fetchDistricts = async () => {
    try {
      const res = await fetch(`https://provinces.open-api.vn/api/p/${selectedProvinceCode}?depth=2`);
      if (!res.ok) throw new Error('Lỗi tải huyện');
      const data = await res.json();
      const newDistricts = data.districts || [];
      setDistricts(newDistricts);

      // ✅ AUTO SET DISTRICT CODE nếu có formData.district
      if (formData.district && newDistricts.length > 0) {
        const district = newDistricts.find(d => d.name.includes(formData.district));
        if (district) {
          setSelectedDistrictCode(district.code);
        }
      }
    } catch (error) {
      console.error('❌ Lỗi districts:', error);
    }
  };
  fetchDistricts();
}, [selectedProvinceCode, formData.district]);

  // ✅ 3. LOAD USER DATA - SỬA ĐỂ HIỂN THỊ HUYỆN SAU UPDATE
  useEffect(() => {
  const fetchUser = async () => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) {
        setMessage('❌ Vui lòng đăng nhập');
        return;
      }

      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/users/customers/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `HTTP ${res.status}`);
      }

      const response = await res.json();
      const data = response.data;


      // Parse tên
      const nameParts = data.username?.trim().split(/\s+/) || [];
      const lastName = nameParts[0] || '';
      const firstName = nameParts.slice(1).join(' ') || '';

      // ✅ DÙNG TRỰC TIẾP từ backend (đã parse sẵn)
      setFormData({
        email: data.email || user.email || '',
        username: data.username || user.username || '',
        lastName,
        firstName,
        phone: data.phone || '',
        address: data.dia_chi_chi_tiet || '',  // ✅ Từ backend
        skype: '',
        gender: data.gioi_tinh || 'Nam',
        dob: data.ngay_sinh ? new Date(data.ngay_sinh).toISOString().slice(0, 10) : '',
        city: data.tinh || '',                 // ✅ Từ backend
        district: data.huyen || ''             // ✅ Từ backend
      });

      // ✅ Set province → districts tự load qua useEffect
      if (data.tinh && provinces.length > 0) {
        const province = provinces.find(p => p.name.includes(data.tinh));
        if (province) {
          setSelectedProvinceCode(province.code);
        }
      }

    } catch (error) {
      setMessage('❌ ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (provinces.length > 0) {
    fetchUser();
  }
}, [provinces]);

  // ✅ 4. HANDLE CHANGES
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenderChange = (e) => {
    setFormData(prev => ({ ...prev, gender: e.target.value }));
  };

  // ✅ 5. HANDLE PROVINCE - RESET DISTRICT
  const handleProvinceChange = (e) => {
    const code = e.target.value;
    const province = provinces.find(p => p.code === Number(code));
    setSelectedProvinceCode(code);
    setSelectedDistrictCode(''); // ✅ Reset district
    setFormData(prev => ({
      ...prev,
      city: province?.name || '',
      district: ''
    }));
  };

  // ✅ 6. HANDLE DISTRICT
  const handleDistrictChange = (e) => {
    const code = e.target.value;
    const district = districts.find(d => d.code === Number(code));
    setSelectedDistrictCode(code);
    setFormData(prev => ({
      ...prev,
      district: district?.name || ''
    }));
  };

  // ✅ 7. SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.id) {
      setMessage('❌ Vui lòng đăng nhập');
      return;
    }

    if (!formData.lastName.trim() || !formData.firstName.trim() || !formData.phone.trim()) {
      setMessage('❌ Vui lòng điền họ, tên, số điện thoại');
      return;
    }

    try {
      setUpdating(true);
      const token = localStorage.getItem('token');

      const updateData = {
        ho: formData.lastName.trim(),
        ten: formData.firstName.trim(),
        phone: formData.phone.trim(),
        gioi_tinh: formData.gender,
        ngay_sinh: formData.dob,
        dia_chi_chi_tiet: formData.address,
        huyen: formData.district,
        tinh: formData.city
      };


      const res = await fetch(`http://localhost:5000/api/users/customers/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const data = await res.json();

      if (data.success) {
        setMessage('✅ Cập nhật thành công!');
        const updatedUser = { ...user, name: `${formData.lastName} ${formData.firstName}` };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // ✅ RELOAD để hiển thị dữ liệu mới
        setTimeout(() => window.location.reload(), 1000);
      } else {
        throw new Error(data.message || 'Lỗi server');
      }
    } catch (error) {
      setMessage('❌ ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-10">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4 text-sm text-gray-500">
        Trang chủ / <span className="text-gray-800">Thông tin tài khoản</span>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-center uppercase my-8 tracking-wider">
          Thiết lập tài khoản
        </h1>
        {/* Message */}
        {message && (
          <div className={`max-w-2xl mx-auto p-4 mb-6 rounded text-center font-medium ${
            message.includes('thành công') 
              ? 'bg-green-100 text-green-800 border border-green-300' 
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}>
            {message}
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Navigation */}
          <ProfileSidebar />
          {/* Main Form Content */}
          <main className="flex-1 bg-white p-8 rounded shadow-sm border border-gray-100">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Row 1 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded focus:outline-none text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
                <input
                  type="text"
                  disabled
                  value={formData.username}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded focus:outline-none text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Row 2 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ của bạn</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên của bạn</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Row 3 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Điện thoại:</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
                <div className="flex items-center gap-4 py-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="gender" 
                      value="Nam" 
                      checked={formData.gender === 'Nam'}
                      onChange={handleGenderChange}
                      className="accent-blue-600" 
                    /> 
                    Nam
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="gender" 
                      value="Nữ" 
                      checked={formData.gender === 'Nữ'}
                      onChange={handleGenderChange}
                      className="accent-blue-600" 
                    /> 
                    Nữ
                  </label>
                </div>
              </div>

              {/* Row 4 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ chi tiết:</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Số nhà, tên đường..."
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Row 5 - TỈNH & HUYỆN */}
              <div className="md:col-start-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Quận/Huyện</label>
                <select 
                  value={selectedDistrictCode}
                  onChange={handleDistrictChange}
                  disabled={!selectedProvinceCode}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">Chọn quận/huyện</option>
                  {districts.map(d => (
                    <option key={d.code} value={d.code}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div >
                <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
                <select 
                  value={selectedProvinceCode}
                  onChange={handleProvinceChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="">Chọn tỉnh/thành phố</option>
                  {provinces.map(p => (
                    <option key={p.code} value={p.code}>{p.name}</option>
                  ))}
                </select>
              </div>
              
              

              {/* Submit Button */}
              <div className="md:col-span-2 pt-4">
                <button 
                  type="submit" 
                  disabled={updating}
                  className={`w-full ${updating ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white px-8 py-2 rounded transition-colors font-medium`}
                >
                  {updating ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;