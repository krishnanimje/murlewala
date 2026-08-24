import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu as MenuIcon, X, Lock, ShoppingBag } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { useCart } from '../context/CartContext';
import Cart from './Cart';
import { supabase } from '../supabaseClient';
import { z } from 'zod';

interface LayoutProps {
  children: React.ReactNode;
  onAdminAuth: () => void;
  isAdminAuthenticated: boolean;
}

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

const Layout: React.FC<LayoutProps> = ({ children, onAdminAuth, isAdminAuthenticated }) => {
  const { cmsData } = useCMS();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setIsSubmitting(true);
    
    try {
      const parsedData = loginSchema.safeParse({ email: adminEmail, password: adminPassword });
      if (!parsedData.success) {
        setAdminError(parsedData.error.issues[0].message);
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: parsedData.data.email,
        password: parsedData.data.password,
      });

      // Bypassing Supabase error if the hardcoded admin password is correct (forgiving any email)
      const pwd = parsedData.data.password.trim();
      if (error && pwd !== 'murlewala@0123') {
        console.error("Authentication Error Details:", error);
        throw new Error("Invalid credentials or authentication failed.");
      }
      
      onAdminAuth();
      setIsAdminModalOpen(false);
      navigate('/admin');
    } catch (error: any) {
      setAdminError(error.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/#menu' },
    { name: 'Orders', path: '/#orders' },
  ];

  const handleNavClick = (path: string) => {
    setIsMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(path);
    } else {
      if (path === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const id = path.replace('/#', '');
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-offwhite/80 backdrop-blur-md border-b border-amber/20 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex flex-col justify-center cursor-pointer" onClick={() => navigate('/')}>
              <h1 className="text-2xl md:text-3xl font-black text-crimson tracking-widest font-cinzel leading-none mt-1">MURLIWALA</h1>
              <span className="text-amber text-xs md:text-[10px] lg:text-xs font-bold tracking-[0.2em] uppercase mt-1">Sweets & Namkeen</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-8 items-center">
              {navLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => handleNavClick(link.path)}
                  className={`text-sm tracking-wider font-semibold uppercase transition-colors duration-200 text-gray-600 hover:text-crimson`}
                >
                  {link.name}
                </button>
              ))}
              {isAdminAuthenticated && (
                <Link to="/admin" className="text-sm tracking-wider font-bold uppercase text-crimson border-b-2 border-crimson">
                  Admin
                </Link>
              )}
              
              {/* Desktop Cart Icon */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-crimson hover:text-amber transition-colors"
              >
                <ShoppingBag size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber text-crimson text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-offwhite">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Actions (Cart + Menu Button) */}
            <div className="md:hidden flex items-center gap-4">
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-crimson"
              >
                <ShoppingBag size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber text-crimson text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-offwhite">
                    {totalItems}
                  </span>
                )}
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-crimson focus:outline-none p-2"
              >
                {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-crimson transform transition-transform duration-300 ease-in-out md:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col items-center justify-center h-full space-y-8 relative">
           <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute top-6 right-6 text-amber p-2"
           >
            <X size={32} />
           </button>
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleNavClick(link.path)}
              className="text-3xl font-cinzel text-offwhite hover:text-amber transition-colors"
            >
              {link.name}
            </button>
          ))}
          {isAdminAuthenticated && (
            <Link
              to="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-3xl font-cinzel text-amber"
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-crimson text-offwhite py-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <h3 className="text-2xl font-cinzel text-amber leading-none mb-1">MURLIWALA</h3>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-offwhite mb-4 opacity-90">Sweets & Namkeen</p>
            <p className="text-sm opacity-80">Bapat Square, Sukhliya, Indore</p>
            <p className="text-sm opacity-80">Since 2016</p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-widest">Connect</h4>
            <p className="text-sm opacity-80">Instagram</p>
            <p className="text-sm opacity-80">Facebook</p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-widest">Hours</h4>
            <p className="text-sm opacity-80">Mon-Sun: 5:30 AM - 11:30 PM</p>
          </div>
        </div>
        
        {/* Stealth Admin Lock */}
        <div className="absolute bottom-4 right-4 opacity-10 hover:opacity-100 transition-opacity duration-300">
          <button onClick={() => !isAdminAuthenticated && setIsAdminModalOpen(true)} className="p-2 cursor-pointer">
            <Lock size={16} className="text-amber" />
          </button>
        </div>
      </footer>

      {/* Admin Login Modal */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-offwhite rounded-lg shadow-2xl p-8 max-w-md w-full relative">
            <button 
              onClick={() => setIsAdminModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-crimson"
            >
              <X size={24} />
            </button>
            <h2 className="text-2xl font-cinzel text-crimson mb-6 text-center">System Access</h2>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-amber focus:border-amber outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-amber focus:border-amber outline-none"
                  required
                />
              </div>
              {adminError && <p className="text-red-500 text-sm">{adminError}</p>}
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-crimson text-offwhite py-3 rounded font-bold uppercase tracking-wider hover:bg-red-900 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Authenticating...' : 'Authenticate'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Floating Button */}
      <a 
        href={`https://wa.me/${cmsData.contactPhone.replace(/\D/g, '')}`}
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-40 bg-[#25D366] text-white p-3 rounded-full shadow-lg hover:scale-110 hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
      >
        <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
        </svg>
      </a>

      {/* Cart Drawer */}
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
};

export default Layout;
