import React, { useState, useEffect } from 'react';
import { CreditCard, Truck, MapPin, CheckCircle, Smartphone, Wallet, Map as MapIcon, QrCode, Clock, Upload, AlertCircle } from 'lucide-react';
import { useCart } from '../CartContext';
import { motion, AnimatePresence } from 'motion/react';

export const CheckoutPage = ({ onNavigate, user }: { onNavigate: (p: string) => void, user?: any }) => {
  const { cart, total, clearCart } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [isFirstOrder, setIsFirstOrder] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    zip: '',
    payment: 'UPI'
  });

  useEffect(() => {
    if (formData.payment === 'UPI' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [formData.payment, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setScreenshot(file);
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    if (formData.phone.length >= 10) {
      const timer = setTimeout(() => {
        fetch(`/api/check-first-order/${formData.phone}`)
          .then(res => res.json())
          .then(data => {
            if (data.isFirstOrder) {
              setIsFirstOrder(true);
              setDiscountApplied(total * 0.1);
            } else {
              setIsFirstOrder(false);
              setDiscountApplied(0);
            }
          });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [formData.phone, total]);

  const finalTotal = total - discountApplied;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({ ...prev, address: `${prev.address} (Loc: ${latitude.toFixed(4)}, ${longitude.toFixed(4)})` }));
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsOrdering(true);
    
    const orderData = new FormData();
    orderData.append('customer_name', formData.name);
    orderData.append('email', formData.email);
    orderData.append('phone', formData.phone);
    orderData.append('address', `${formData.address}, ${formData.city}, ${formData.zip}`);
    orderData.append('total', finalTotal.toString());
    orderData.append('items', JSON.stringify(cart));
    orderData.append('payment_method', formData.payment);
    orderData.append('location', formData.address.includes('Loc:') ? formData.address.split('Loc:')[1].replace(')', '').trim() : '');
    if (screenshot) {
      orderData.append('screenshot', screenshot);
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        body: orderData
      });
      
      if (response.ok) {
        setOrderSuccess(true);
        clearCart();
      }
    } catch (error) {
      console.error('Order failed', error);
    } finally {
      setIsOrdering(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="bg-cream min-h-screen py-20">
        <div className="max-w-xl mx-auto px-4 text-center">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 mb-8"
          >
            <CheckCircle size={48} />
          </motion.div>
          <h1 className="text-4xl font-serif font-bold text-maroon mb-4">Order Placed Successfully!</h1>
          <p className="text-ink/60 mb-10">Thank you for choosing Annapurna Sweets. Your order is being prepared with love and tradition. You will receive a confirmation SMS shortly.</p>
          <div className="bg-white p-8 rounded-2xl border border-gold/20 mb-10 text-left">
            <h3 className="font-bold text-maroon uppercase tracking-widest text-sm mb-4">Order Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink/50">Order ID:</span> <span className="font-bold">#AS-{Math.floor(Math.random() * 10000)}</span></div>
              <div className="flex justify-between"><span className="text-ink/50">Total Amount:</span> <span className="font-bold">₹{finalTotal}</span></div>
              <div className="flex justify-between"><span className="text-ink/50">Estimated Delivery:</span> <span className="font-bold">45-60 Minutes</span></div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="bg-maroon text-gold px-10 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-serif font-bold text-maroon mb-12">Secure Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Customer Info */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <h2 className="text-2xl font-serif font-bold text-maroon mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-maroon text-gold text-sm flex items-center justify-center">1</span>
                  Customer Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Full Name</label>
                    <input
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      type="text"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Email Address</label>
                    <input
                      required
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      type="email"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Mobile Number</label>
                    <input
                      required
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      type="tel"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="+91 98765 43210"
                    />
                    {isFirstOrder && (
                      <p className="text-xs text-emerald-600 font-bold mt-2 animate-pulse">
                        ✨ First order detected! 10% discount applied.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Delivery Address */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-serif font-bold text-maroon flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-maroon text-gold text-sm flex items-center justify-center">2</span>
                    Delivery Address
                  </h2>
                  <button 
                    type="button"
                    onClick={requestLocation}
                    className="text-xs font-bold text-maroon uppercase tracking-widest flex items-center gap-2 hover:text-gold transition-colors"
                  >
                    <MapIcon size={14} /> Use Current Location
                  </button>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Street Address</label>
                    <textarea
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="Flat No, Building, Street Name"
                    ></textarea>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">City</label>
                      <input
                        required
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        type="text"
                        className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                        placeholder="Jaipur"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Zip Code</label>
                      <input
                        required
                        name="zip"
                        value={formData.zip}
                        onChange={handleInputChange}
                        type="text"
                        className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                        placeholder="302001"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Payment Method */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gold/10">
                <h2 className="text-2xl font-serif font-bold text-maroon mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-maroon text-gold text-sm flex items-center justify-center">3</span>
                  Payment Method
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: 'UPI', icon: QrCode, label: 'UPI QR Payment' },
                    { id: 'COD', icon: Wallet, label: 'Cash on Delivery' }
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, payment: method.id })}
                      className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${formData.payment === method.id ? 'border-maroon bg-maroon/5 text-maroon' : 'border-gold/10 text-ink/40 hover:border-gold'}`}
                    >
                      <method.icon size={24} />
                      <span className="text-sm font-bold uppercase tracking-widest">{method.label}</span>
                    </button>
                  ))}
                </div>

                {formData.payment === 'UPI' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 p-6 bg-cream rounded-2xl border border-gold/20 text-center space-y-6 overflow-hidden"
                  >
                    <h3 className="font-serif font-bold text-maroon">Scan to Pay</h3>
                    <div className="bg-white p-4 rounded-xl gold-border gold-shadow inline-block relative">
                      {timeLeft <= 0 ? (
                        <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center p-4 rounded-xl z-10">
                          <AlertCircle className="text-red-500 mb-2" size={32} />
                          <p className="text-red-500 font-bold text-xs">QR Expired</p>
                          <button type="button" onClick={() => setTimeLeft(600)} className="text-[10px] text-maroon underline mt-1">Refresh QR</button>
                        </div>
                      ) : null}
                      <img 
                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=annapurnasweets@upi&pn=Annapurna%20Sweets&am=1.00&cu=INR" 
                        alt="UPI QR Code"
                        className={`w-32 h-32 mx-auto ${timeLeft <= 0 ? 'blur-sm' : ''}`}
                      />
                    </div>
                    <div className="flex items-center justify-center gap-2 text-maroon font-bold text-sm">
                      <Clock size={16} />
                      <span>Expires in: {formatTime(timeLeft)}</span>
                    </div>
                    <div className="space-y-4 text-left">
                      <label className="block text-[10px] font-bold text-ink uppercase tracking-widest">Upload Payment Screenshot</label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          id="screenshot-upload"
                          required={formData.payment === 'UPI'}
                        />
                        <label
                          htmlFor="screenshot-upload"
                          className="w-full h-24 border-2 border-dashed border-gold/30 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gold/5 transition-all"
                        >
                          {screenshotPreview ? (
                            <img src={screenshotPreview} alt="Preview" className="h-full w-full object-contain p-2" />
                          ) : (
                            <>
                              <Upload className="text-gold mb-1" size={24} />
                              <p className="text-[10px] text-ink/60 font-bold uppercase tracking-widest">Click to Upload</p>
                            </>
                          )}
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <button
                disabled={isOrdering || (formData.payment === 'UPI' && !screenshot) || (formData.payment === 'UPI' && timeLeft <= 0)}
                type="submit"
                className="w-full bg-maroon text-gold py-5 rounded-full font-bold uppercase tracking-widest text-lg hover:bg-gold hover:text-maroon transition-all shadow-xl disabled:opacity-50"
              >
                {isOrdering ? 'Processing Order...' : `Place Order - ₹${finalTotal}`}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gold/20 sticky top-24">
              <h2 className="text-2xl font-serif font-bold text-maroon mb-8">Your Order</h2>
              <div className="space-y-4 mb-8 max-h-60 overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.selectedWeight}`} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-bold text-maroon">{item.name} x {item.quantity}</p>
                      <p className="text-xs text-ink/40">{item.selectedWeight}</p>
                    </div>
                    <p className="font-bold text-maroon">₹{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gold/10 pt-6 space-y-4">
                <div className="flex justify-between text-ink/60 text-sm">
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>
                {discountApplied > 0 && (
                  <div className="flex justify-between text-emerald-600 text-sm font-bold">
                    <span>First Order Discount (10%)</span>
                    <span>- ₹{discountApplied}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink/60 text-sm">
                  <span>Delivery</span>
                  <span className="text-emerald-600">FREE</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-maroon pt-2">
                  <span>Total</span>
                  <span>₹{finalTotal}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

