import React from 'react';
import { Link } from 'react-router-dom';

const OrderingGuide = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 font-sans text-gray-800">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <span>Trang chủ</span> / <span className="text-blue-600">Hướng dẫn đặt hàng</span>
      </nav>

      <div className="flex flex-col md:flex-row gap-10">
        {/* SIDEBAR BÊN TRÁI */}
        <aside className="w-full md:w-1/4">
          <div className="mb-8">
            <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-2 mb-4 uppercase text-gray-700">Thông tin</h2>
            <ul className="space-y-2">
              <li className="hover:text-blue-600 cursor-pointer">
                <Link to={'/about'} className="flex items-center gap-2">
                Giới thiệu 
                </Link>
                </li>
                <li className="hover:text-blue-600 cursor-pointer">
                <Link to={'/privacy-policy'} className="flex items-center gap-2">
                Chính Sách Bảo Mật
                </Link>
                </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-2 mb-4 uppercase text-gray-700">Chính sách</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="hover:text-blue-600 cursor-pointer">Giao nhận hàng</li>
              <li className="text-blue-600 font-medium">Hướng dẫn đặt hàng</li>
              <li className="hover:text-blue-600 cursor-pointer">Chính sách đổi trả hàng</li>
              <li className="hover:text-blue-600 cursor-pointer">Cam kết chất lượng</li>
            </ul>
          </div>
        </aside>

        {/* NỘI DUNG CHÍNH BÊN PHẢI */}
        <main className="w-full md:w-3/4 border-l border-gray-200 pl-0 md:pl-10">
          <h1 className="text-2xl font-bold text-blue-800 mb-4 uppercase">Hướng Dẫn Đặt Hàng</h1>
          <p className="mb-8 text-gray-600 italic">
            Để giúp khách hàng mua sắm nhanh chóng và thuận tiện, cửa hàng hải sản khô Quảng Nam cung cấp nhiều hình thức đặt hàng đơn giản như sau:
          </p>

          {/* CÁCH 1: QUA ĐIỆN THOẠI */}
          <section className="mb-12">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 border-l-4 border-orange-500 pl-3">
              1. Đặt hàng qua điện thoại & Mạng xã hội
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-orange-50 p-6 rounded-xl text-center border border-orange-100 shadow-sm">
                <div className="text-3xl mb-2">📞</div>
                <h3 className="font-bold mb-1">Hotline</h3>
                <p className="text-red-600 font-bold text-lg">0123 456 789</p>
                <p className="text-xs text-gray-500">(Hỗ trợ 24/7)</p>
              </div>
              <div className="bg-blue-50 p-6 rounded-xl text-center border border-blue-100 shadow-sm">
                <div className="text-3xl mb-2">💬</div>
                <h3 className="font-bold mb-1">Zalo</h3>
                <p className="text-blue-600 font-medium">Hải Sản Quảng Nam</p>
              </div>
              <div className="bg-indigo-50 p-6 rounded-xl text-center border border-indigo-100 shadow-sm">
                <div className="text-3xl mb-2">🌐</div>
                <h3 className="font-bold mb-1">Facebook</h3>
                <p className="text-indigo-700 font-medium font-sm italic">Hải Sản Khô Quảng Nam</p>
              </div>
            </div>
            <p className="mt-4 text-gray-700">Đội ngũ tư vấn sẽ hỗ trợ lựa chọn sản phẩm phù hợp, báo giá và xác nhận đơn hàng trong thời gian sớm nhất.</p>
          </section>

          {/* CÁCH 2: QUA WEBSITE */}
          <section className="mb-12">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 border-l-4 border-blue-600 pl-3 uppercase">
              2. Đặt hàng trực tuyến qua Website
            </h2>
            
            <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              {/* Bước 1 */}
              <div className="relative pl-10">
                <span className="absolute left-0 top-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</span>
                <h3 className="font-bold text-lg text-blue-800">Tìm kiếm sản phẩm</h3>
                <p className="text-gray-600 mt-1">Truy cập website và tìm kiếm sản phẩm thông qua thanh tìm kiếm hoặc các danh mục sản phẩm (Mực khô, Tôm khô, Cá khô...).</p>
              </div>

              {/* Bước 2 */}
              <div className="relative pl-10">
                <span className="absolute left-0 top-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</span>
                <h3 className="font-bold text-lg text-blue-800">Chọn sản phẩm & Mua hàng</h3>
                <p className="text-gray-600 mt-1 mb-3">Xem chi tiết thông tin (giá, quy cách, mô tả) sau đó chọn:</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-4 py-1 bg-red-600 text-white rounded text-sm font-semibold italic">"Mua ngay"</span>
                  <span className="text-gray-400">hoặc</span>
                  <span className="px-4 py-1 bg-blue-100 text-blue-800 border border-blue-300 rounded text-sm font-semibold italic">"Thêm vào giỏ hàng"</span>
                </div>
              </div>

              {/* Bước 3 */}
              <div className="relative pl-10">
                <span className="absolute left-0 top-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</span>
                <h3 className="font-bold text-lg text-blue-800">Kiểm tra thông tin & Đặt hàng</h3>
                <div className="bg-gray-50 p-4 rounded-lg mt-2 border-l-4 border-gray-300">
                  <p className="font-medium text-gray-700 mb-2 italic">Cung cấp các thông tin:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-gray-600">
                    <li>• Họ tên</li>
                    <li>• Số điện thoại</li>
                    <li>• Địa chỉ nhận hàng</li>
                  </ul>
                  <p className="mt-3 text-sm">Nhấn <span className="font-bold">“Tiến hành đặt hàng”</span> để hoàn tất quy trình.</p>
                </div>
              </div>

              {/* Bước 4 */}
              <div className="relative pl-10">
                <span className="absolute left-0 top-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">4</span>
                <h3 className="font-bold text-lg text-blue-800">Xác nhận & Giao hàng</h3>
                <p className="text-gray-600 mt-1 text-sm">Hệ thống sẽ ghi nhận và nhân viên cửa hàng sẽ gọi điện xác nhận đơn hàng, tiến hành đóng gói và giao đến tay quý khách.</p>
              </div>
            </div>
          </section>

          {/* LƯU Ý QUAN TRỌNG */}
          <div className="bg-red-50 border border-red-100 p-6 rounded-2xl">
            <h4 className="text-red-700 font-bold mb-3 flex items-center gap-2">
              ⚠️ LƯU Ý QUAN TRỌNG:
            </h4>
            <ul className="space-y-2 text-gray-700 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                Vui lòng cung cấp thông tin chính xác để đảm bảo giao hàng nhanh chóng.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                Kiểm tra kỹ sản phẩm khi nhận hàng trước khi thanh toán.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                Liên hệ ngay với cửa hàng qua hotline nếu có vấn đề phát sinh.
              </li>
            </ul>
          </div>

          <div className="mt-10 text-center font-semibold text-blue-900 italic">
            "Sự hài lòng của quý khách là niềm tự hào của Hải Sản Quảng Nam!"
          </div>
        </main>
      </div>
    </div>
  );
};

export default OrderingGuide;