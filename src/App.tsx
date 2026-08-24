import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Orders from './pages/Orders';
import AdminDashboard from './pages/AdminDashboard';
import { supabase } from './supabaseClient';

import { CartProvider } from './context/CartContext';

function App() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdminAuthenticated(!!session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-offwhite text-crimson font-cinzel text-xl">Loading...</div>;
  }

  return (
    <CartProvider>
      <Router>
        <Layout onAdminAuth={() => setIsAdminAuthenticated(true)} isAdminAuthenticated={isAdminAuthenticated}>
          <Routes>
            <Route path="/" element={<Home />} />
            {/* Redirect old routes to the unified home page */}
            <Route path="/menu" element={<Navigate to="/#menu" replace />} />
            <Route path="/orders" element={<Navigate to="/#orders" replace />} />
            <Route 
              path="/admin" 
              element={isAdminAuthenticated ? <AdminDashboard /> : <Navigate to="/" replace />} 
            />
          </Routes>
        </Layout>
      </Router>
    </CartProvider>
  );
}

export default App;
