import React, { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, User, Heart, Search, MapPin, Phone, Mail, Instagram, Facebook, Twitter, LogOut, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart, CartProvider } from './CartContext';
import { auth, signInWithGoogle, logout } from './firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

// Pages
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { BranchesPage } from './pages/BranchesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { PartnerPage } from './pages/PartnerPage';
import { LoginPage } from './pages/LoginPage';

// Components
import { ChatBot } from './components/ChatBot';

const Navbar = ({ onNavigate, onLogoutRequest }: { onNavigate: (page: string) => void, onLogoutRequest: () => void }) => {
  const { cart } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user] = useAuthState(auth);

  const navItems = [
    { name: 'Home', id: 'home' },
    { name: 'Sweets', id: 'shop' },
    { name: 'Gift Boxes', id: 'shop-gifts' },
    { name: 'Branches', id: 'branches' },
    { name: 'About', id: 'about' },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-cream/90 backdrop-blur-md border-b border-gold/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="text-center">
              <h1 className="text-2xl font-serif font-bold text-maroon tracking-widest">ANNAPURNA</h1>
              <p className="text-[10px] font-bold text-maroon uppercase tracking-[0.1em] mt-0.5">
                Legacy of Authentic Indian Sweets & Timeless Tradition
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="text-sm font-medium text-ink hover:text-gold transition-colors uppercase tracking-widest"
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-ink hover:text-gold transition-colors">
              <Search size={20} />
            </button>
            {user ? (
              <div className="flex items-center gap-2">
                <img src={user.photoURL || ''} alt="Profile" className="w-8 h-8 rounded-full border border-gold/20" />
                <button onClick={onLogoutRequest} className="p-2 text-maroon hover:text-gold transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button className="p-2 text-ink hover:text-gold transition-colors" onClick={signInWithGoogle}>
                <User size={20} />
              </button>
            )}
            <button className="p-2 text-ink hover:text-gold transition-colors relative" onClick={() => onNavigate('cart')}>
              <ShoppingBag size={20} />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 bg-maroon text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
            <button className="md:hidden p-2 text-ink" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-cream border-b border-gold/20 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-ink hover:text-gold uppercase tracking-widest"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  return (
    <footer className="bg-maroon text-cream pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <h2 className="text-2xl font-serif font-bold text-gold mb-4">ANNAPURNA</h2>
            <p className="text-sm text-cream/70 leading-relaxed mb-6">
              Celebrating the Legacy and Tradition of Authentic Indian Sweets since 1975. Crafted with love and pure ghee.
            </p>
            <div className="flex space-x-4">
              <Facebook size={20} className="text-gold cursor-pointer hover:text-white transition-colors" />
              <Instagram size={20} className="text-gold cursor-pointer hover:text-white transition-colors" />
              <Twitter size={20} className="text-gold cursor-pointer hover:text-white transition-colors" />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-serif font-bold text-gold mb-6 uppercase tracking-widest">Quick Links</h3>
            <ul className="space-y-4 text-sm">
              <li><button onClick={() => onNavigate('home')} className="hover:text-gold transition-colors">Home</button></li>
              <li><button onClick={() => onNavigate('shop')} className="hover:text-gold transition-colors">Sweets</button></li>
              <li><button onClick={() => onNavigate('branches')} className="hover:text-gold transition-colors">Branches</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-gold transition-colors">About Us</button></li>
              <li><button onClick={() => onNavigate('partner')} className="hover:text-gold transition-colors">Partner Login</button></li>
              <li><button onClick={() => onNavigate('admin')} className="hover:text-gold transition-colors">Admin Login</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-serif font-bold text-gold mb-6 uppercase tracking-widest">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="text-gold shrink-0" />
                <span>123 Royal Palace Road, Jaipur, Rajasthan</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-gold shrink-0" />
                <span>+91 141 2345678</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-gold shrink-0" />
                <span>info@annapurnasweets.com</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-serif font-bold text-gold mb-6 uppercase tracking-widest">Newsletter</h3>
            <p className="text-sm text-cream/70 mb-4">Subscribe to receive updates on festival specials and new arrivals.</p>
            <div className="flex">
              <input
                type="email"
                placeholder="Your Email"
                className="bg-white/10 border border-gold/30 px-4 py-2 text-sm w-full focus:outline-none focus:border-gold"
              />
              <button className="bg-gold text-maroon px-4 py-2 text-sm font-bold uppercase tracking-widest">Join</button>
            </div>
          </div>
        </div>

        <div className="border-t border-gold/20 pt-8 text-center text-xs text-cream/50">
          <p>&copy; 2026 Annapurna Sweets. All Rights Reserved. Crafted with Tradition.</p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [user] = useAuthState(auth);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleProductClick = (id: number) => {
    setSelectedProductId(id);
    setCurrentPage('product-details');
    window.scrollTo(0, 0);
  };

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar onNavigate={handleNavigate} onLogoutRequest={() => setShowLogoutConfirm(true)} />
        <main className="flex-grow pt-20">
          {currentPage === 'home' && <HomePage onNavigate={handleNavigate} onProductClick={handleProductClick} />}
          {currentPage === 'shop' && <ShopPage onProductClick={handleProductClick} />}
          {currentPage === 'shop-gifts' && <ShopPage category="Gift Boxes" onProductClick={handleProductClick} />}
          {currentPage === 'product-details' && <ProductDetailsPage productId={selectedProductId} onNavigate={handleNavigate} />}
          {currentPage === 'cart' && <CartPage onNavigate={handleNavigate} />}
          {currentPage === 'checkout' && <CheckoutPage onNavigate={handleNavigate} user={user} />}
          {currentPage === 'branches' && <BranchesPage />}
          {currentPage === 'about' && <AboutPage />}
          {currentPage === 'contact' && <ContactPage />}
          {currentPage === 'admin' && <AdminPage />}
          {currentPage === 'partner' && <PartnerPage />}
        </main>
        <Footer onNavigate={handleNavigate} />
        <ChatBot />

        {/* Logout Confirmation Modal */}
        <AnimatePresence>
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gold/20 text-center"
              >
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <LogOut className="text-red-600" size={32} />
                </div>
                <h3 className="text-2xl font-serif font-bold text-maroon mb-2">Confirm Logout</h3>
                <p className="text-ink/60 mb-8">Are you sure you want to logout from your account?</p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs border border-gold/20 text-ink hover:bg-cream transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setShowLogoutConfirm(false);
                    }}
                    className="flex-1 px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg"
                  >
                    Logout
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </CartProvider>
  );
}
