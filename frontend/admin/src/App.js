import './App.css';
import React from 'react';
import AdminRoutes from './routes/route';
import { AuthProvider } from './hooks/useAuth';
function App() {
  return (
      <AuthProvider>
          <AdminRoutes />
      </AuthProvider>
  );
}


export default App;
