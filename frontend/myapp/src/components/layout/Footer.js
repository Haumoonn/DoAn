import { Link } from 'react-router-dom';
// import {Messenger} from '../../assets/Messenger.png'

const Footer = () => {
    return (
        <footer className="bg-white pt-12 pb-8 border-t border-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Footer links Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                    {/* Column 1 */}
                    <div>
                        <h4 className="font-bold text-gray-900 uppercase mb-4 text-sm tracking-wider">CHÍNH SÁCH</h4>
                        <ul className="space-y-2">
                            <li><Link to="/giao-nhan-hang" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Giao nhận hàng</Link></li>
                            <li><Link to="/ordering-guide" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Hướng dẫn đặt hàng</Link></li>
                            <li><Link to="/chinh-sach-doi-tra-hang" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Chính sách đổi trả hàng</Link></li>
                            <li><Link to="/cam-ket-chat-luong" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Cam kết chất lượng</Link></li>
                            <li><Link to="/chinh-sach-giai-quyet-khieu-nai" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Giải quyết khiếu nại</Link></li>
                        </ul>
                    </div>

                    {/* Column 2 */}
                    <div>
                        <h4 className="font-bold text-gray-900 uppercase mb-4 text-sm tracking-wider">GIỚI THIỆU</h4>
                        <ul className="space-y-2">
                            <li><Link to="/about" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Về Chúng tôi</Link></li>
                            <li><Link to="/lien-he" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Liên hệ</Link></li>
                            <li><Link to="/privacy-policy" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Chính Sách Bảo Mật</Link></li>
                            <li><Link to="/chinh-sach-quy-dinh" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Chính sách & Quy định Chung</Link></li>
                        </ul>
                    </div>

                    {/* Column 3 */}
                    <div>
                        <h4 className="font-bold text-gray-900 uppercase mb-4 text-sm tracking-wider">SẢN PHẨM BÁN CHẠY</h4>
                        <ul className="space-y-2">
                            <li><Link to="/tom-hum-xanh" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Mực A2</Link></li>
                            <li><Link to="/cua-ghe" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Mực rim tỏi ớt</Link></li>
                            <li><Link to="/ca-song" className="text-gray-600 hover:text-blue-600 transition-colors text-sm">Cá bò</Link></li>
                        </ul>
                    </div>

                    {/* Column 4 - Contact */}
                    <div>
                        <h4 className="font-bold text-gray-900 uppercase mb-4 text-sm tracking-wider">LIÊN HỆ</h4>
                        <div className="text-gray-600 text-sm space-y-3">
                            <div className="flex items-start">
                                <span className="font-semibold mr-2 shrink-0">Địa chỉ:</span>
                                <p>Điện Dương- Điện Bàn- Quảng Nam</p>
                            </div>
                           
                            <div className="flex items-start">
                                <span className="font-semibold mr-2 shrink-0">Hotline:</span>
                                <p>
                                    <a href="tel:0928667555" className="hover:text-blue-600 transition-colors">0928.667.555</a> - 
                                    <a href="tel:0909270555" className="hover:text-blue-600 transition-colors"> 0909.270.555</a>
                                </p>
                            </div>
                            <div className="flex items-start">
                                <span className="font-semibold mr-2 shrink-0">Email:</span>
                                <a href="mailto:locnguyenvan88@gmail.com" className="hover:text-blue-600 transition-colors break-all">locnguyenvan88@gmail.com</a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="text-center md:text-left">
                            <h3 className="text-sm font-bold text-gray-900 tracking-tight uppercase">CỬA HÀNG BUÔN BÁN LẺ HẢI SẢN KHÔ QUẢNG NAM</h3>
                        </div>
                        <div className="flex gap-4">
                            <a href="/" className="text-gray-400 hover:text-blue-600 transition-all transform hover:scale-110">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" /></svg>
                            </a>
                            <a href="/" className="text-gray-400 hover:text-pink-600 transition-all transform hover:scale-110">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
                            </a>
                        </div>
                    </div>
                    <p className="text-center text-gray-500 text-xs mt-8">
                        © {new Date().getFullYear()} Hải Sản Lộc Biển. Thiết kế bởi Hậu
                    </p>
                </div>

                {/* Floating Contact Buttons */}
                <div className="fixed right-5 bottom-20 flex flex-col gap-4 z-50">
                    <a href="https://m.me/" target="_blank" rel="noopener noreferrer" 
                       className="flex justify-center items-center w-12 h-12 bg-white rounded-full shadow-lg hover:scale-110 transition-transform">
                        <img src='https://upload.wikimedia.org/wikipedia/commons/b/be/Facebook_Messenger_logo_2020.svg'
                             alt="Messenger" className="w-6 h-6" />
                    </a>
                    <a href="https://zalo.me/" target="_blank" rel="noopener noreferrer" 
                       className="flex justify-center items-center w-12 h-12 bg-blue-600 rounded-full shadow-lg hover:scale-110 transition-transform overflow-hidden">
                        <img src="https://i.pinimg.com/564x/97/a7/e7/97a7e7a2d1efb06920d51c91d5a5d192.jpg" 
                             alt="Zalo" className="w-full h-full object-cover" />
                    </a>
                    <a href="tel:0928667555" 
                       className="flex justify-center items-center w-12 h-12 bg-cyan-400 text-white rounded-full shadow-lg hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;