import React from 'react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 font-sans text-gray-800">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <span>Trang chủ</span> / <span className="text-blue-600">Chính sách bảo mật</span>
      </nav>

      <div className="flex flex-col md:flex-row gap-10">
        {/* SIDEBAR BÊN TRÁI - Đồng bộ với trang Giới thiệu */}
        <aside className="w-full md:w-1/4">
          <div className="mb-8">
            <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-2 mb-4 uppercase">Thông tin</h2>
            <ul className="space-y-2">
              <li className="hover:text-blue-600 cursor-pointer">
                <Link to={'/about'} className="flex items-center gap-2">
                Giới thiệu 
                </Link>
                </li>
              <li className="text-blue-600 font-medium">Chính Sách Bảo Mật</li>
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
          <h1 className="text-2xl font-bold text-blue-800 mb-6 uppercase">
            Chính Sách Bảo Mật Thông Tin Khách Hàng
          </h1>
          
          <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed">
            <p className="mb-6 italic text-gray-600 border-l-4 border-blue-500 pl-4">
              Cửa hàng hải sản khô Quảng Nam luôn coi trọng việc bảo vệ thông tin cá nhân của khách hàng. Chúng tôi hiểu rằng các thông tin như Email, số điện thoại hay địa chỉ IP đều rất quan trọng và cần được bảo mật tuyệt đối.
            </p>

            {/* Mục 1 */}
            <section className="mb-8">
              <h2 className="text-lg font-bold text-gray-800 mb-3 uppercase flex items-center">
                <span className="bg-blue-800 text-white w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">1</span>
                Mục đích thu thập thông tin
              </h2>
              <div className="ml-8">
                <p className="mb-2 font-semibold text-blue-700">Địa chỉ IP:</p>
                <p className="mb-4">Khi khách hàng truy cập website, hệ thống có thể tự động ghi nhận địa chỉ IP và thông tin trình duyệt. Điều này giúp chúng tôi hiểu rõ hơn về nhu cầu, hành vi mua sắm để cải thiện trải nghiệm người dùng.</p>
                
                <p className="mb-2 font-semibold text-blue-700">Số điện thoại và Email:</p>
                <p className="mb-2">Được sử dụng trong các trường hợp:</p>
                <ul className="list-disc ml-5 space-y-1">
                  <li>Xác nhận đơn hàng</li>
                  <li>Tư vấn sản phẩm, báo giá</li>
                  <li>Liên hệ giao hàng</li>
                  <li>Hỗ trợ sau bán hàng</li>
                </ul>
              </div>
            </section>

            {/* Mục 2 */}
            <section className="mb-8">
              <h2 className="text-lg font-bold text-gray-800 mb-3 uppercase flex items-center">
                <span className="bg-blue-800 text-white w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">2</span>
                Phạm vi sử dụng thông tin
              </h2>
              <div className="ml-8 bg-gray-50 p-4 rounded-lg">
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <li className="flex items-start">✔️ Tư vấn và hỗ trợ khách hàng</li>
                  <li className="flex items-start">✔️ Xử lý đơn hàng và giao hàng</li>
                  <li className="flex items-start">✔️ Chăm sóc khách hàng sau mua</li>
                  <li className="flex items-start">✔️ Thông báo ưu đãi & sản phẩm mới</li>
                  <li className="flex items-start">✔️ Khảo sát nâng cao chất lượng</li>
                </ul>
                <p className="mt-4 font-medium text-red-600 underline text-sm">
                  Chúng tôi cam kết không sử dụng thông tin ngoài các mục đích nêu trên.
                </p>
              </div>
            </section>

            {/* Mục 3 & 4 (Gộp nhóm) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <section className="border border-gray-200 p-5 rounded-xl shadow-sm">
                <h2 className="text-md font-bold mb-3 uppercase text-blue-900 border-b pb-2">3. Thời gian lưu trữ</h2>
                <p className="text-sm">Thông tin cá nhân được lưu trữ suốt quá trình hoạt động. Chúng tôi sẽ xóa, chỉnh sửa hoặc ngừng sử dụng ngay khi nhận được yêu cầu từ khách hàng.</p>
              </section>

              <section className="border border-gray-200 p-5 rounded-xl shadow-sm bg-blue-50">
                <h2 className="text-md font-bold mb-3 uppercase text-blue-900 border-b pb-2">4. Cam kết bảo mật</h2>
                <ul className="text-sm space-y-1">
                  <li>• Bảo mật tuyệt đối thông tin</li>
                  <li>• Không chia sẻ, mua bán cho bên thứ ba</li>
                  <li>• Áp dụng kỹ thuật bảo vệ dữ liệu</li>
                </ul>
              </section>
            </div>

            {/* Mục 5 & 6 */}
            <section className="mb-8">
              <h2 className="text-lg font-bold text-gray-800 mb-3 uppercase flex items-center">
                <span className="bg-blue-800 text-white w-6 h-6 rounded-full flex items-center justify-center mr-2 text-sm">5</span>
                Quyền lợi của khách hàng
              </h2>
              <p className="ml-8">Quý khách hoàn toàn có quyền kiểm tra, chỉnh sửa, yêu cầu xóa thông tin hoặc từ chối cung cấp dữ liệu nếu cảm thấy không mong muốn.</p>
            </section>

            <section className="p-6 bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold mb-4 uppercase text-center">6. Cam kết dịch vụ</h2>
              <div className="flex flex-wrap justify-around gap-4 text-center">
                <div>
                  <p className="text-2xl mb-1">🛡️</p>
                  <p className="text-sm font-semibold">An toàn tối đa</p>
                </div>
                <div>
                  <p className="text-2xl mb-1">🤝</p>
                  <p className="text-sm font-semibold">Uy tín tuyệt đối</p>
                </div>
                <div>
                  <p className="text-2xl mb-1">✨</p>
                  <p className="text-sm font-semibold">Minh bạch rõ ràng</p>
                </div>
              </div>
            </section>
          </div>

          <footer className="mt-12 text-center text-gray-400 text-sm italic">
            &copy; 2026 Hải Sản Khô Quảng Nam - Bảo mật thông tin là ưu tiên hàng đầu của chúng tôi.
          </footer>
        </main>
      </div>
    </div>
  );
};

export default PrivacyPolicy;