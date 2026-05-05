// Import các trang (pages)
import HomePage from '../pages/Home';
import LoginPage from '../pages/Login';
import RegisterPage from '../pages/Register';
import ProfilePage from '../pages/Profile';
import NewProducts from '../pages/Product/newProducts';
import AllProducts from '../pages/Product/products'; // Trang sản phẩm, bạn có thể đổi tên file nếu muốn
import ProductDetail from '../pages/Product/ProductDetail ';
import CategoryProducts from '../pages/Product/Product_Category';
import Cart from '../pages/Cart';
import UserOrders from '../pages/order/UserOrders';
import OrderDetail from '../pages/order/OrderDetail';
import SaleProducts from '../pages/Product/SaleProducts ';
import SearchProducts from '../pages/Product/SearchProducts';
// Bạn có thể thêm các trang khác vào đây sau này
// import ProductDetail from '../pages/ProductDetail';



// Các route AboutPage, ContactPage, v.v... nếu có
import AboutPage from '../pages/About/AboutPage';
import PrivacyPolicy from '../pages/About/PrivacyPolicy';
import OrderingGuide from '../pages/About/OrderingGuide';
// import ContactPage from '../pages/ContactPage'; 

// 1. Những đường dẫn ai cũng xem được (Public Routes)
const publicRoutes = [
    { 
        path: '/', 
        component: HomePage 
    },
    { 
        path: '/login', 
        component: LoginPage, 
        layout: null // Nếu bạn muốn trang login không hiện Header/Footer chung
    },
    { path: '/register', component: RegisterPage },
    { path: '/profile', component: ProfilePage },
    { path: '/about', component: AboutPage },
    { path: '/privacy-policy', component: PrivacyPolicy },
    { path: '/ordering-guide', component: OrderingGuide },
    { path: '/products', component: AllProducts },
    { path: '/new-products', component: NewProducts },
    { path: '/sale-products', component: SaleProducts},
    { path: 'search', component :SearchProducts},
    { path: '/products/:id', component: ProductDetail },
    { path: '/category/:slug/:id', component: CategoryProducts },
    { path: '/cart', component: Cart },
    { path: '/orders', component: UserOrders },
    { path: '/orders/:id', component: OrderDetail}
];

// 2. Những đường dẫn bảo mật, phải đăng nhập (Private Routes)
const privateRoutes = [
    { path: '/orders', component: UserOrders } ,
    { path: '/cart', component: Cart },
    { path: '/profile', component: ProfilePage },
    { path: 'orders/:id', component: OrderDetail}

];

export { publicRoutes, privateRoutes };