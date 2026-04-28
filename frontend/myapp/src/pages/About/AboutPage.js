import React from 'react';
import { Link } from 'react-router-dom';
const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 font-sans text-gray-800">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <span>Trang chủ</span> / <span className="text-blue-600">Giới thiệu</span>
      </nav>

      <div className="flex flex-col md:flex-row gap-10">
        {/* SIDEBAR BÊN TRÁI */}
        <aside className="w-full md:w-1/4">
          <div className="mb-8">
            <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-2 mb-4 uppercase">Thông tin</h2>
            <ul className="space-y-2">
              <li className="text-blue-600 font-medium">Giới thiệu</li>
              <li className="hover:text-blue-600 cursor-pointer"> 
                <Link to={'/privacy-policy'} className="flex items-center gap-2">
                Chính Sách Bảo Mật
                </Link>
                </li>
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-2 mb-4 uppercase">Chính sách</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="hover:text-blue-600 cursor-pointer">Giao nhận hàng</li>
              <li className="hover:text-blue-600 cursor-pointer">
                <Link to={'/ordering-guide'} className="flex items-center gap-2">
                  Hướng dẫn đặt hàng
                </Link>
              </li>
              <li className="hover:text-blue-600 cursor-pointer">Chính sách đổi trả hàng</li>
              <li className="hover:text-blue-600 cursor-pointer">Cam kết chất lượng</li>
            </ul>
          </div>
        </aside>

        {/* NỘI DUNG CHÍNH BÊN PHẢI */}
        <main className="w-full md:w-3/4 border-l border-gray-200 pl-0 md:pl-10">
          <h1 className="text-2xl font-bold text-blue-800 mb-6 uppercase">Giới Thiệu Cửa Hàng Hải Sản Khô</h1>
          
          <section className="mb-8 leading-relaxed">
            <p className="mb-4">
              Cửa hàng hải sản khô của chúng tôi được thành lập với mong muốn mang đến cho khách hàng những sản phẩm hải sản chất lượng cao, đậm đà hương vị biển cả. Dù là một đơn vị còn khá trẻ, nhưng chúng tôi luôn không ngừng nỗ lực để khẳng định uy tín và vị thế trên thị trường.
            </p>
            <p className="font-semibold">Địa chỉ cơ sở duy nhất: <span className="font-normal">Điện Dương, Điện Bàn, Quảng Nam</span></p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4 uppercase text-gray-700">Định hướng phát triển</h2>
            <p className="mb-4 italic">"Trở thành địa chỉ tin cậy chuyên cung cấp hải sản khô ngon – sạch – chất lượng tại khu vực miền Trung và trên toàn quốc."</p>
            <ul className="list-disc ml-5 space-y-2">
              <li>Tuyển chọn kỹ lưỡng từ nguồn nguyên liệu tươi ngon.</li>
              <li>Chế biến và bảo quản đảm bảo an toàn vệ sinh thực phẩm.</li>
              <li>Giữ trọn hương vị tự nhiên, không hóa chất độc hại.</li>
              <li>Giá cả hợp lý, phù hợp với mọi đối tượng khách hàng.</li>
            </ul>
          </section>

          <section className="mb-8 bg-blue-50 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4 uppercase text-blue-900">Sản phẩm cung cấp</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">✅ Mực khô, mực một nắng</div>
              <div className="flex items-center gap-2">✅ Tôm khô</div>
              <div className="flex items-center gap-2">✅ Cá khô các loại</div>
              <div className="flex items-center gap-2">✅ Khô mực rim, cá tẩm gia vị</div>
              <div className="flex items-center gap-2">✅ Đặc sản biển đóng gói</div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4 uppercase text-gray-700">Cam kết & Sứ mệnh</h2>
            <p className="mb-4">Chúng tôi mong muốn mang hương vị biển cả đến gần hơn với mọi gia đình Việt, góp phần làm phong phú bữa ăn hàng ngày bằng những sản phẩm <strong>ngon – tiện lợi – giàu dinh dưỡng</strong>.</p>
          </section>

          <footer className="mt-10 pt-6 border-t border-dashed border-gray-300">
            <h3 className="font-bold text-lg mb-2">THÔNG TIN LIÊN HỆ</h3>
            <p>📍 Địa chỉ: Điện Dương, Điện Bàn, Quảng Nam</p>
            <p>📞 Hotline: <span className="text-red-600 font-bold">0123 456 789</span></p>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default AboutPage;