import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Users, TrendingUp, Truck, Plus, Edit, Trash2, LogOut, Image as ImageIcon, CheckCircle, AlertCircle, Check, X, XCircle, Lock, Sparkles, Loader2, Mail, Phone, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

import { generateProductDescription } from '../services/geminiService';
import { StatusBadge } from '../components/StatusBadge';

export const AdminPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingPartner, setEditingPartner] = useState<any>(null);
  const [partnerFormData, setPartnerFormData] = useState({
    name: '',
    phone: '',
    password: '',
    vehicle_type: 'Bike'
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Kaju Sweets',
    weight_options: '250g, 500g, 1kg',
    stock: '',
    ingredients: '',
    image: null as File | null
  });

  const handleGenerateDescription = async () => {
    if (!formData.name || !formData.ingredients) {
      alert("Please enter product name and ingredients first.");
      return;
    }
    setIsGeneratingDesc(true);
    try {
      const desc = await generateProductDescription(formData.name, formData.category, formData.ingredients);
      setFormData(prev => ({ ...prev, description: desc }));
    } catch (error) {
      console.error("Error generating description:", error);
    } finally {
      setIsGeneratingDesc(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchStats();
      fetchProducts();
      fetchOrders();
      fetchDeliveryPartners();
    }
  }, [isLoggedIn]);

  const fetchStats = () => fetch('/api/stats').then(res => res.json()).then(setStats);
  const fetchProducts = () => fetch('/api/products').then(res => res.json()).then(setProducts);
  const fetchOrders = () => fetch('/api/orders').then(res => res.json()).then(setOrders);
  const fetchDeliveryPartners = () => fetch('/api/admin/delivery-partners').then(res => res.json()).then(setDeliveryPartners);

  const assignOrder = async (orderId: number, partnerId: string) => {
    if (!partnerId) return;
    try {
      const res = await fetch('/api/admin/assign-order', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, partnerId: parseInt(partnerId) })
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error("Error assigning order:", err);
    }
  };

  const togglePartnerStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`/api/admin/delivery-partners/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchDeliveryPartners();
      }
    } catch (err) {
      console.error("Error toggling partner status:", err);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/delivery-partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partnerFormData)
      });
      if (res.ok) {
        setIsPartnerModalOpen(false);
        fetchDeliveryPartners();
      }
    } catch (err) {
      console.error("Error adding partner:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
        setLoginError('');
      } else {
        setLoginError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      setLoginError('Server error. Please try again later.');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'weight_options' && typeof value === 'string') {
        data.append(key, JSON.stringify(value.split(',').map(s => s.trim())));
      } else if (key !== 'image' && value !== null) {
        data.append(key, value as any);
      }
    });

    if (selectedFile) {
      data.append('image', selectedFile);
    }

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    await fetch(url, { method, body: data });
    setIsModalOpen(false);
    setEditingProduct(null);
    setSelectedFile(null);
    fetchProducts();
    fetchStats();
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      fetchProducts();
      fetchStats();
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchOrders();
  };

  const updatePaymentStatus = async (id: number, payment_status: string) => {
    await fetch(`/api/orders/${id}/payment-status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status })
    });
    fetchOrders();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword })
    });
    if (res.ok) {
      setIsPasswordModalOpen(false);
      setNewPassword('');
      alert('Password updated successfully');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-maroon flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        >
          <div className="bg-gold p-8 text-center">
            <h1 className="text-3xl font-serif font-bold text-maroon">Admin Portal</h1>
            <p className="text-maroon/60 text-sm uppercase tracking-widest font-bold mt-2">Annapurna Sweets</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {loginError && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={18} /> {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Username</label>
              <input
                required
                type="text"
                className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Password</label>
              <input
                required
                type="password"
                className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all shadow-lg"
            >
              Login to Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-maroon text-cream flex flex-col">
        <div className="p-8 border-b border-gold/20">
          <h2 className="text-2xl font-serif font-bold text-gold">Admin Panel</h2>
        </div>
        <nav className="flex-grow p-4 space-y-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'products', icon: Package, label: 'Products' },
            { id: 'orders', icon: ShoppingCart, label: 'Orders' },
            { id: 'inventory', icon: TrendingUp, label: 'Inventory' },
            { id: 'partners', icon: Truck, label: 'Delivery Partners' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-gold text-maroon' : 'hover:bg-white/10'}`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gold/20">
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-500/20 text-red-300 transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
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
              <p className="text-ink/60 mb-8">Are you sure you want to logout from the admin panel?</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs border border-gold/20 text-ink hover:bg-cream transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setIsLoggedIn(false);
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

      {/* Partner Modal */}
      <AnimatePresence>
        {isPartnerModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gold/20"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-serif font-bold text-maroon">
                  {editingPartner ? 'Edit Partner' : 'Add New Partner'}
                </h3>
                <button onClick={() => setIsPartnerModalOpen(false)} className="text-ink/40 hover:text-maroon">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handlePartnerSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-ink/40 uppercase tracking-widest mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={partnerFormData.name}
                    onChange={(e) => setPartnerFormData({ ...partnerFormData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gold/20 focus:border-gold outline-none transition-all"
                    placeholder="Enter partner name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-ink/40 uppercase tracking-widest mb-2">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={partnerFormData.phone}
                    onChange={(e) => setPartnerFormData({ ...partnerFormData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gold/20 focus:border-gold outline-none transition-all"
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-ink/40 uppercase tracking-widest mb-2">Password</label>
                  <input
                    type="password"
                    required
                    value={partnerFormData.password}
                    onChange={(e) => setPartnerFormData({ ...partnerFormData, password: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gold/20 focus:border-gold outline-none transition-all"
                    placeholder="Set login password"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-ink/40 uppercase tracking-widest mb-2">Vehicle Type</label>
                  <select
                    value={partnerFormData.vehicle_type}
                    onChange={(e) => setPartnerFormData({ ...partnerFormData, vehicle_type: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gold/20 focus:border-gold outline-none transition-all"
                  >
                    <option value="Bike">Bike</option>
                    <option value="Scooter">Scooter</option>
                    <option value="Car">Car</option>
                    <option value="Van">Van</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gold hover:text-maroon transition-all shadow-lg mt-4"
                >
                  {editingPartner ? 'Update Partner' : 'Create Partner Account'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow p-8 overflow-y-auto">
        {activeTab === 'dashboard' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <p className="text-ink/40 text-xs font-bold uppercase tracking-widest mb-2">Total Revenue</p>
                <h3 className="text-4xl font-serif font-bold text-maroon">₹{stats.totalRevenue}</h3>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <p className="text-ink/40 text-xs font-bold uppercase tracking-widest mb-2">Total Orders</p>
                <h3 className="text-4xl font-serif font-bold text-maroon">{stats.totalOrders}</h3>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <p className="text-ink/40 text-xs font-bold uppercase tracking-widest mb-2">Total Products</p>
                <h3 className="text-4xl font-serif font-bold text-maroon">{stats.totalProducts}</h3>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <p className="text-ink/40 text-xs font-bold uppercase tracking-widest mb-2">Low Stock</p>
                <h3 className={`text-4xl font-serif font-bold ${products.filter(p => p.stock < 10).length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {products.filter(p => p.stock < 10).length}
                </h3>
              </div>
            </div>

            {products.filter(p => p.stock < 10).length > 0 && (
              <div className="bg-red-50 border border-red-100 p-6 rounded-3xl">
                <div className="flex items-center gap-3 mb-4 text-red-600">
                  <AlertCircle size={20} />
                  <h3 className="font-bold uppercase tracking-widest text-sm">Inventory Alerts</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.filter(p => p.stock < 10).map(p => (
                    <div key={p.id} className="bg-white p-4 rounded-2xl border border-red-100 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-maroon text-sm">{p.name}</p>
                        <p className="text-xs text-red-500">Only {p.stock} left in stock</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('inventory')}
                        className="text-[10px] font-bold uppercase tracking-widest text-maroon hover:underline"
                      >
                        Restock
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
              <h3 className="text-xl font-serif font-bold text-maroon mb-8">Sales Overview</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.salesData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#800000" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#800000" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5F2ED" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#1A1A1A' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#1A1A1A' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#800000" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-serif font-bold text-maroon">Product Management</h2>
              <button 
                onClick={() => { setEditingProduct(null); setFormData({ name: '', description: '', price: '', category: 'Sweets', weight_options: '250g, 500g, 1kg', stock: '', ingredients: '', image: null }); setIsModalOpen(true); }}
                className="bg-maroon text-gold px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-gold hover:text-maroon transition-all"
              >
                <Plus size={18} /> Add Product
              </button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gold/10 overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead className="bg-cream border-b border-gold/10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Product</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Category</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Price</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Stock</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-cream/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-lg object-cover border border-gold/10" />
                          <span className="font-bold text-maroon">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-ink/60">{p.category}</td>
                      <td className="px-6 py-4 font-bold text-maroon">₹{p.price}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {p.stock} in stock
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { setEditingProduct(p); setFormData({ ...p, price: p.price.toString(), stock: p.stock.toString(), weight_options: p.weight_options.join(', '), image: null }); setIsModalOpen(true); }}
                            className="p-2 text-ink/40 hover:text-maroon transition-colors"
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-2 text-ink/40 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-8">
            <h2 className="text-3xl font-serif font-bold text-maroon">Order Management</h2>
            <div className="bg-white rounded-3xl shadow-sm border border-gold/10 overflow-x-auto">
              <table className="w-full text-left min-w-[1000px]">
                <thead className="bg-cream border-b border-gold/10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Order ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Payment</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Total</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Delivery Partner</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {orders.map((o) => (
                    <tr 
                      key={o.id} 
                      className="hover:bg-cream/50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedOrder(o)}
                    >
                      <td className="px-6 py-4 font-mono text-xs">#AS-{o.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-maroon group-hover:text-gold transition-colors">{o.customer_name}</span>
                          <span className="text-xs text-ink/40">{o.phone}</span>
                          <span className="text-[10px] text-ink/30 truncate max-w-[150px]">{o.address}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-fit ${o.payment_method === 'UPI' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                            {o.payment_method}
                          </span>
                          {o.payment_method === 'UPI' && (
                            <div className="flex flex-col gap-1">
                              <span className={`text-[10px] font-bold ${o.payment_status === 'Verified' ? 'text-emerald-600' : o.payment_status === 'Rejected' ? 'text-red-600' : 'text-gold'}`}>
                                {o.payment_status}
                              </span>
                              {o.payment_screenshot && (
                                <a href={o.payment_screenshot} target="_blank" rel="noreferrer" className="text-[10px] text-maroon underline flex items-center gap-1">
                                  <ImageIcon size={10} /> View Proof
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-maroon">₹{o.total}</td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <select 
                          value={o.delivery_partner_id || ''}
                          onChange={(e) => assignOrder(o.id, e.target.value)}
                          className="text-xs bg-cream border border-gold/20 rounded-lg px-2 py-1 focus:outline-none focus:border-maroon"
                        >
                          <option value="">Unassigned</option>
                          {deliveryPartners.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-col gap-2">
                          <select 
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-full border border-gold/10 focus:ring-0 cursor-pointer w-fit transition-all ${
                              o.status === 'Order Placed' ? 'bg-slate-50 text-slate-600' :
                              o.status === 'Payment Pending' ? 'bg-amber-50 text-amber-600' :
                              o.status === 'Payment Verified' ? 'bg-indigo-50 text-indigo-600' :
                              o.status === 'Preparing' ? 'bg-orange-50 text-orange-600' :
                              o.status === 'Shipped' ? 'bg-cyan-50 text-cyan-600' :
                              o.status === 'Out for Delivery' ? 'bg-blue-50 text-blue-600' :
                              o.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' :
                              'bg-red-50 text-red-600'
                            }`}
                          >
                            <option value="Order Placed">Order Placed</option>
                            <option value="Payment Pending">Payment Pending</option>
                            <option value="Payment Verified">Payment Verified</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setSelectedOrder(o)}
                            className="p-1.5 bg-cream text-ink/60 rounded-lg hover:bg-gold/20 hover:text-maroon transition-colors"
                            title="View Details"
                          >
                            <ShoppingCart size={14} />
                          </button>
                          {o.payment_method === 'UPI' && o.payment_status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => updatePaymentStatus(o.id, 'Verified')}
                                className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors"
                                title="Approve Payment"
                              >
                                <Check size={14} />
                              </button>
                              <button 
                                onClick={() => updatePaymentStatus(o.id, 'Rejected')}
                                className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                title="Reject Payment"
                              >
                                <X size={14} />
                              </button>
                            </>
                          )}
                          {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                            <button 
                              onClick={() => updateOrderStatus(o.id, 'Delivered')}
                              className="p-1.5 bg-maroon text-gold rounded-lg hover:bg-gold hover:text-maroon transition-colors"
                              title="Mark Delivered"
                            >
                              <CheckCircle size={14} />
                            </button>
                          )}
                          {o.status !== 'Cancelled' && (
                            <button 
                              onClick={() => updateOrderStatus(o.id, 'Cancelled')}
                              className="p-1.5 bg-gray-100 text-gray-400 rounded-lg hover:text-red-600 transition-colors"
                              title="Cancel Order"
                            >
                              <XCircle size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'partners' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-serif font-bold text-maroon">Delivery Partners</h2>
              <button 
                onClick={() => {
                  setEditingPartner(null);
                  setPartnerFormData({ name: '', phone: '', password: '', vehicle_type: 'Bike' });
                  setIsPartnerModalOpen(true);
                }}
                className="bg-maroon text-gold px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-gold hover:text-maroon transition-all shadow-lg"
              >
                <Plus size={18} /> Add Partner
              </button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gold/10 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-cream border-b border-gold/10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Phone</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Vehicle</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-ink uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {deliveryPartners.map((p) => (
                    <tr key={p.id} className="hover:bg-cream/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-maroon">{p.name}</td>
                      <td className="px-6 py-4 text-sm text-ink/60">{p.phone}</td>
                      <td className="px-6 py-4 text-sm text-ink/60">{p.vehicle_type}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => togglePartnerStatus(p.id, p.status)}
                          className={`text-[10px] font-bold uppercase tracking-widest ${p.status === 'Active' ? 'text-red-600' : 'text-emerald-600'} hover:underline`}
                        >
                          {p.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-serif font-bold text-maroon">Inventory Management</h2>
              <button 
                onClick={() => setIsPasswordModalOpen(true)}
                className="bg-gold text-maroon px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-maroon hover:text-gold transition-all"
              >
                <Lock size={18} /> Change Password
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-gold/10 shadow-sm">
                <h3 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Stock Overview</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-ink/60">Total Products</span>
                    <span className="font-bold text-maroon">{products.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-ink/60">Low Stock Items</span>
                    <span className="font-bold text-red-600">{products.filter(p => p.stock < 10).length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-ink/60">Out of Stock</span>
                    <span className="font-bold text-red-800">{products.filter(p => p.stock === 0).length}</span>
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-gold/10 shadow-sm">
                <h3 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Quick Stock Update</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gold/10">
                        <th className="pb-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest">Product</th>
                        <th className="pb-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest">Current Stock</th>
                        <th className="pb-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/10">
                      {products.map(p => (
                        <tr key={p.id}>
                          <td className="py-3 text-xs font-bold text-maroon">{p.name}</td>
                          <td className="py-3">
                            <span className={`text-xs font-mono ${p.stock < 10 ? 'text-red-600 font-bold' : 'text-ink/60'}`}>
                              {p.stock}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button 
                              onClick={() => { setEditingProduct(p); setFormData({ ...p, price: p.price.toString(), stock: p.stock.toString(), weight_options: p.weight_options.join(', '), image: null }); setIsModalOpen(true); }}
                              className="text-[10px] font-bold text-maroon uppercase tracking-widest hover:text-gold transition-colors"
                            >
                              Update
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-cream/30 p-8 rounded-3xl border border-gold/20">
              <h3 className="text-lg font-serif font-bold text-maroon mb-4 flex items-center gap-2">
                <AlertCircle size={20} /> About Inventory Tracking
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-4">
                Inventory management helps you track the availability of your sweets. When stock levels are low, items will be highlighted in red. 
                In a production environment, you can automate stock reduction when orders are placed to prevent overselling.
              </p>
              <ul className="text-xs text-ink/60 space-y-2 list-disc pl-5">
                <li>Keep stock updated to ensure accurate delivery estimates.</li>
                <li>Low stock alerts trigger at 10 units.</li>
                <li>Out of stock items should be replenished immediately or marked inactive.</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-maroon/80 backdrop-blur-md"
              onClick={() => setSelectedOrder(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col gold-border"
            >
              <div className="p-8 bg-maroon text-gold flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-serif font-bold">Order Details #AS-{selectedOrder.id}</h3>
                    <p className="text-xs opacity-60 uppercase tracking-widest mt-1">Placed on {new Date(selectedOrder.created_at).toLocaleString()}</p>
                  </div>
                  <StatusBadge status={selectedOrder.status} className="bg-white/10 border-white/20 text-white" />
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gold/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto space-y-8">
                {/* Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/20 pb-2">Customer Information</h4>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Users size={16} className="text-gold mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink/40 uppercase font-bold">Full Name</p>
                          <p className="text-sm font-bold text-ink">{selectedOrder.customer_name}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Mail size={16} className="text-gold mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink/40 uppercase font-bold">Email Address</p>
                          <p className="text-sm text-ink">{selectedOrder.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone size={16} className="text-gold mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink/40 uppercase font-bold">Phone Number</p>
                          <p className="text-sm text-ink">{selectedOrder.phone}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/20 pb-2">Delivery Details</h4>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="text-gold mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink/40 uppercase font-bold">Shipping Address</p>
                          <p className="text-sm text-ink leading-relaxed">{selectedOrder.address}</p>
                        </div>
                      </div>
                      {selectedOrder.location && (
                        <div className="flex items-start gap-3">
                          <TrendingUp size={16} className="text-gold mt-0.5" />
                          <div>
                            <p className="text-[10px] text-ink/40 uppercase font-bold">GPS Location</p>
                            <p className="text-sm text-ink">{selectedOrder.location}</p>
                            <a 
                              href={`https://www.google.com/maps?q=${selectedOrder.location}`} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-[10px] text-maroon font-bold underline mt-1 block"
                            >
                              Open in Google Maps
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/20 pb-2">Order Items</h4>
                  <div className="bg-cream/30 rounded-2xl border border-gold/10 overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-gold/5">
                        <tr>
                          <th className="px-4 py-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest">Item</th>
                          <th className="px-4 py-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest">Weight</th>
                          <th className="px-4 py-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest">Qty</th>
                          <th className="px-4 py-3 text-[10px] font-bold text-ink/40 uppercase tracking-widest text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gold/10">
                        {selectedOrder.items.map((item: any, idx: number) => (
                          <tr key={idx}>
                            <td className="px-4 py-3 text-sm font-bold text-maroon">{item.name}</td>
                            <td className="px-4 py-3 text-xs text-ink/60">{item.weight}</td>
                            <td className="px-4 py-3 text-xs text-ink/60">{item.quantity}</td>
                            <td className="px-4 py-3 text-sm font-bold text-maroon text-right">₹{item.price * item.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gold/5 font-bold">
                        <tr>
                          <td colSpan={3} className="px-4 py-4 text-sm text-maroon">Total Amount</td>
                          <td className="px-4 py-4 text-lg text-maroon text-right">₹{selectedOrder.total}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/20 pb-2">Payment Information</h4>
                  <div className="flex flex-wrap gap-6">
                    <div className="bg-cream/50 p-4 rounded-2xl border border-gold/10 min-w-[150px]">
                      <p className="text-[10px] text-ink/40 uppercase font-bold mb-1">Method</p>
                      <p className="text-sm font-bold text-maroon">{selectedOrder.payment_method}</p>
                    </div>
                    <div className="bg-cream/50 p-4 rounded-2xl border border-gold/10 min-w-[150px]">
                      <p className="text-[10px] text-ink/40 uppercase font-bold mb-1">Status</p>
                      <p className={`text-sm font-bold ${selectedOrder.payment_status === 'Verified' ? 'text-emerald-600' : 'text-gold'}`}>
                        {selectedOrder.payment_status}
                      </p>
                    </div>
                    {selectedOrder.payment_screenshot && (
                      <div className="flex-grow">
                        <p className="text-[10px] text-ink/40 uppercase font-bold mb-2">Payment Screenshot</p>
                        <div className="relative group cursor-pointer" onClick={() => window.open(selectedOrder.payment_screenshot, '_blank')}>
                          <img 
                            src={selectedOrder.payment_screenshot} 
                            alt="Payment Proof" 
                            className="h-32 rounded-xl border border-gold/20 object-cover hover:opacity-90 transition-opacity" 
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-maroon/20 rounded-xl">
                            <ImageIcon className="text-white" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Status Update */}
                <div className="bg-maroon/5 p-6 rounded-3xl border border-maroon/10">
                  <h4 className="text-xs font-bold text-maroon uppercase tracking-widest mb-4">Quick Actions</h4>
                  <div className="flex flex-wrap gap-3">
                    <select 
                      value={selectedOrder.status}
                      onChange={(e) => {
                        updateOrderStatus(selectedOrder.id, e.target.value);
                        setSelectedOrder({...selectedOrder, status: e.target.value as any});
                      }}
                      className="bg-white border border-gold/20 rounded-xl px-4 py-2 text-xs font-bold text-maroon focus:outline-none focus:border-maroon"
                    >
                      <option value="Order Placed">Order Placed</option>
                      <option value="Preparing">Preparing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    
                    {selectedOrder.payment_status === 'Pending' && selectedOrder.payment_method === 'UPI' && (
                      <button 
                        onClick={() => {
                          updatePaymentStatus(selectedOrder.id, 'Verified');
                          setSelectedOrder({...selectedOrder, payment_status: 'Verified', status: 'Payment Verified'});
                        }}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-emerald-700 transition-colors"
                      >
                        Verify Payment
                      </button>
                    )}
                    
                    {selectedOrder.status !== 'Delivered' && (
                      <button 
                        onClick={() => {
                          updateOrderStatus(selectedOrder.id, 'Delivered');
                          setSelectedOrder({...selectedOrder, status: 'Delivered'});
                        }}
                        className="bg-maroon text-gold px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-colors"
                      >
                        Mark as Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Password Change Modal */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-maroon/60 backdrop-blur-sm"
              onClick={() => setIsPasswordModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 gold-border"
            >
              <h3 className="text-2xl font-serif font-bold text-maroon mb-6">Change Admin Password</h3>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">New Password</label>
                  <input
                    required
                    type="password"
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="flex-1 bg-cream text-ink py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gold/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gold hover:text-maroon transition-all shadow-lg"
                  >
                    Update
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-maroon/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 border-b border-gold/10 flex justify-between items-center">
                <h3 className="text-2xl font-serif font-bold text-maroon">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-ink/40 hover:text-maroon transition-colors"><AlertCircle size={24} /></button>
              </div>
              <form onSubmit={handleProductSubmit} className="p-8 space-y-6 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Product Name</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Category</label>
                    <select
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option>Sweets</option>
                      <option>Gift Boxes</option>
                      <option>Festival Specials</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Price (₹)</label>
                    <input
                      required
                      type="number"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Stock Quantity</label>
                    <input
                      required
                      type="number"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="in-stock" 
                        checked={parseInt(formData.stock) > 0} 
                        onChange={(e) => setFormData({ ...formData, stock: e.target.checked ? '100' : '0' })}
                        className="accent-maroon"
                      />
                      <label htmlFor="in-stock" className="text-[10px] font-bold text-ink uppercase tracking-widest">In Stock</label>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Weight Options (comma separated)</label>
                  <input
                    required
                    type="text"
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    value={formData.weight_options}
                    onChange={(e) => setFormData({ ...formData, weight_options: e.target.value })}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-ink uppercase tracking-widest">Description</label>
                    <button 
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={isGeneratingDesc}
                      className="text-[10px] font-bold text-maroon uppercase tracking-widest flex items-center gap-1 hover:text-gold transition-colors disabled:opacity-50"
                    >
                      {isGeneratingDesc ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      Generate with Gemini
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Ingredients</label>
                  <input
                    type="text"
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    value={formData.ingredients}
                    onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Product Image</label>
                  <div className="flex items-center gap-4">
                    <label className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-gold/30 rounded-2xl p-6 cursor-pointer hover:border-maroon transition-all">
                      <ImageIcon size={32} className="text-gold mb-2" />
                      <span className="text-xs font-bold text-ink/40 uppercase tracking-widest">
                        {selectedFile ? selectedFile.name : 'Upload from device'}
                      </span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {(selectedFile || (editingProduct && editingProduct.image_url)) && (
                      <div className="w-24 h-24 rounded-xl overflow-hidden border border-gold/20">
                        <img 
                          src={selectedFile ? URL.createObjectURL(selectedFile) : editingProduct.image_url} 
                          alt="Preview" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all shadow-lg"
                >
                  {editingProduct ? 'Update Product' : 'Save Product'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
