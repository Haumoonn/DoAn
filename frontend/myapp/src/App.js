import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { publicRoutes } from './route/index'; // Tự động tìm đến file index.js trong thư mục routes
// import Header from './components/layout/Header';
import Layout from './components/layout/Layout';
import { CartProvider } from './context/CartContext';

function App() {
  return (
    <CartProvider>
        <Router>
      <div className="App">
        <Layout>
          
          <Routes>
            {publicRoutes.map((route, index) => {
              const Page = route.component;
              return (
              <Route 
                key={index} 
                path={route.path} 
                element={
                    // Nếu component là null thì hiện chữ tạm thời, ngược lại hiện Page
                    Page ? <Page /> : <div className="p-10 text-center text-2xl font-bold">Trang chủ (Coming Soon)</div>
                } 
              />
            );
          })}
        </Routes>
        </Layout>

      </div>
    </Router>
    </CartProvider>
    
  );
}

export default App;