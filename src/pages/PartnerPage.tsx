import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Truck, 
  Package, 
  MapPin, 
  Phone, 
  CheckCircle, 
  Clock, 
  LogOut, 
  ChevronRight, 
  Navigation, 
  Smartphone,
  AlertCircle,
  Loader2,
  Users,
  X
} from 'lucide-react';
import { Order } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const PartnerPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [partner, setPartner] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({ phone: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const savedPartner = localStorage.getItem('deliveryPartner');
    if (savedPartner) {
      const p = JSON.parse(savedPartner);
      setPartner(p);
      setIsLoggedIn(true);
      fetchOrders(p.id);
    }
  }, []);

  const fetchOrders = async (partnerId: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/partner/orders/${partnerId}`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/partner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (data.success) {
        setPartner(data.partner);
        setIsLoggedIn(true);
        localStorage.setItem('deliveryPartner', JSON.stringify(data.partner));
        fetchOrders(data.partner.id);
        setLoginError('');
      } else {
        setLoginError('Invalid phone number or password.');
      }
    } catch (err) {
      setLoginError('Server error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('deliveryPartner');
    setIsLoggedIn(false);
    setPartner(null);
    setOrders([]);
  };

  const updateStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/partner/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchOrders(partner.id);
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(prev => prev ? { ...prev, status: status as any } : null);
        }
      }
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gold/10"
        >
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-maroon rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Truck className="text-gold" size={40} />
            </div>
            <h1 className="text-3xl font-serif font-bold text-maroon">Partner Login</h1>
            <p className="text-ink/60 mt-2">Welcome back, Delivery Partner!</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Phone Number</label>
              <div className="relative">
                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" size={18} />
                <input
                  required
                  type="tel"
                  className="w-full bg-cream border border-gold/20 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-maroon transition-all"
                  placeholder="Enter your registered phone"
                  value={loginData.phone}
                  onChange={(e) => setLoginData({ ...loginData, phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Password</label>
              <input
                required
                type="password"
                className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon transition-all"
                placeholder="••••••••"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              />
            </div>
            
            {loginError && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                {loginError}
              </div>
            )}

            <button
              disabled={isLoading}
              type="submit"
              className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Login to Dashboard'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-maroon text-cream p-6 sticky top-0 z-30 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
              <Truck className="text-gold" size={24} />
            </div>
            <div>
              <h2 className="font-serif font-bold text-gold text-lg">{partner.name}</h2>
              <p className="text-xs text-gold/60">Delivery Partner</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-3 rounded-full hover:bg-white/10 transition-all text-gold"
          >
            <LogOut size={24} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gold/10 text-center">
            <p className="text-ink/40 text-[10px] font-bold uppercase tracking-widest mb-1">Assigned</p>
            <h3 className="text-2xl font-serif font-bold text-maroon">{orders.filter(o => o.status !== 'Delivered').length}</h3>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gold/10 text-center">
            <p className="text-ink/40 text-[10px] font-bold uppercase tracking-widest mb-1">Delivered</p>
            <h3 className="text-2xl font-serif font-bold text-emerald-600">{orders.filter(o => o.status === 'Delivered').length}</h3>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          <h3 className="text-xl font-serif font-bold text-maroon flex items-center gap-2">
            <Package size={20} />
            Your Deliveries
          </h3>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-ink/40">
              <Loader2 className="animate-spin mb-4" size={40} />
              <p className="font-bold uppercase tracking-widest text-xs">Loading Orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl text-center border border-gold/10">
              <Package className="mx-auto text-gold/20 mb-4" size={48} />
              <p className="text-ink/40 font-bold uppercase tracking-widest text-sm">No orders assigned yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <motion.div
                  layoutId={`order-${order.id}`}
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-gold/10 hover:border-gold transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] font-bold text-ink/40 uppercase tracking-widest">Order #AS-{order.id}</span>
                      <h4 className="text-lg font-serif font-bold text-maroon mt-1">{order.customer_name}</h4>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  
                  <div className="flex items-center gap-2 text-ink/60 text-sm mb-4">
                    <MapPin size={16} className="text-gold flex-shrink-0" />
                    <p className="truncate">{order.address}</p>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gold/10">
                    <div className="flex items-center gap-2 text-xs font-bold text-maroon">
                      <Clock size={14} />
                      {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <ChevronRight className="text-gold group-hover:translate-x-1 transition-transform" size={20} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-maroon/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative bg-white w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 overflow-y-auto">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex flex-col gap-2">
                    <div>
                      <span className="text-xs font-bold text-ink/40 uppercase tracking-widest">Order Details</span>
                      <h2 className="text-3xl font-serif font-bold text-maroon mt-1">#AS-{selectedOrder.id}</h2>
                    </div>
                    <StatusBadge status={selectedOrder.status} />
                  </div>
                  <button 
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 hover:bg-cream rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-8">
                  {/* Customer Section */}
                  <div className="bg-cream p-6 rounded-3xl border border-gold/10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-maroon text-gold rounded-full flex items-center justify-center shadow-md">
                        <Users size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-maroon">{selectedOrder.customer_name}</h4>
                        <p className="text-xs text-ink/60">Customer</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <a href={`tel:${selectedOrder.phone}`} className="flex items-center gap-3 text-sm font-bold text-maroon hover:text-gold transition-colors">
                        <Phone size={16} />
                        {selectedOrder.phone}
                      </a>
                      <div className="flex items-start gap-3 text-sm text-ink/60">
                        <MapPin size={16} className="text-gold mt-1 flex-shrink-0" />
                        <p>{selectedOrder.address}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-ink uppercase tracking-widest text-center">Update Status</h4>
                    <div className="grid grid-cols-1 gap-3">
                      {selectedOrder.status !== 'Delivered' && (
                        <>
                          {selectedOrder.status !== 'Out for Delivery' && (
                            <button
                              onClick={() => updateStatus(selectedOrder.id, 'Out for Delivery')}
                              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg hover:bg-blue-700 transition-all"
                            >
                              <Navigation size={18} />
                              Mark Out for Delivery
                            </button>
                          )}
                          <button
                            onClick={() => updateStatus(selectedOrder.id, 'Delivered')}
                            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg hover:bg-emerald-700 transition-all"
                          >
                            <CheckCircle size={18} />
                            Mark as Delivered
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-ink uppercase tracking-widest">Order Items</h4>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 bg-gold/10 text-maroon text-[10px] font-bold rounded-full flex items-center justify-center">
                              {item.quantity}
                            </span>
                            <div>
                              <p className="font-bold text-maroon">{item.name}</p>
                              <p className="text-[10px] text-ink/40">{item.selectedWeight}</p>
                            </div>
                          </div>
                          <p className="font-bold text-maroon">₹{item.price * item.quantity}</p>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-gold/10 flex justify-between items-center">
                      <span className="font-bold text-maroon uppercase tracking-widest text-xs">Total Amount</span>
                      <span className="text-xl font-serif font-bold text-maroon">₹{selectedOrder.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
