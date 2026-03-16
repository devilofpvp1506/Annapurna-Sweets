import React from 'react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../CartContext';
import { motion } from 'motion/react';

export const CartPage = ({ onNavigate }: { onNavigate: (p: string) => void }) => {
  const { cart, removeFromCart, updateQuantity, total } = useCart();

  if (cart.length === 0) {
    return (
      <div className="bg-cream min-h-screen py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white shadow-sm border border-gold/20 mb-8">
            <ShoppingBag size={40} className="text-gold" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-maroon mb-4">Your Cart is Empty</h1>
          <p className="text-ink/60 mb-10">Looks like you haven't added any sweets to your cart yet. Let's explore our delicious collection!</p>
          <button
            onClick={() => onNavigate('shop')}
            className="bg-maroon text-gold px-10 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-serif font-bold text-maroon mb-12">Your Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {cart.map((item) => (
              <motion.div
                layout
                key={`${item.id}-${item.selectedWeight}`}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gold/10 flex flex-col sm:flex-row items-center gap-6"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden border border-gold/10 shrink-0">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                
                <div className="flex-grow text-center sm:text-left">
                  <p className="text-gold text-[10px] uppercase tracking-widest mb-1">{item.category}</p>
                  <h3 className="text-xl font-serif font-bold text-maroon mb-1">{item.name}</h3>
                  <p className="text-sm text-ink/50 mb-2">Weight: {item.selectedWeight}</p>
                  <p className="text-maroon font-bold">₹{item.price}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gold/30 rounded-full overflow-hidden">
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedWeight, -1)}
                      className="p-2 hover:bg-cream text-maroon transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center font-bold text-maroon">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedWeight, 1)}
                      className="p-2 hover:bg-cream text-maroon transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id, item.selectedWeight)}
                    className="p-2 text-ink/30 hover:text-maroon transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="text-right min-w-[100px]">
                  <p className="text-xs text-ink/40 uppercase tracking-widest mb-1">Subtotal</p>
                  <p className="text-lg font-bold text-maroon">₹{item.price * item.quantity}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gold/20 sticky top-24">
              <h2 className="text-2xl font-serif font-bold text-maroon mb-8">Order Summary</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-ink/60">
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>
                <div className="flex justify-between text-ink/60">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-medium">FREE</span>
                </div>
                <div className="border-t border-gold/10 pt-4 flex justify-between text-xl font-bold text-maroon">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Promo Code</label>
                <div className="flex">
                  <input
                    type="text"
                    placeholder="Enter code"
                    className="bg-cream border border-gold/30 px-4 py-2 text-sm w-full focus:outline-none focus:border-gold rounded-l-lg"
                  />
                  <button className="bg-gold text-maroon px-4 py-2 text-sm font-bold uppercase tracking-widest rounded-r-lg">Apply</button>
                </div>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full bg-maroon text-gold py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gold hover:text-maroon transition-all shadow-lg"
              >
                Proceed to Checkout <ArrowRight size={20} />
              </button>
              
              <p className="text-[10px] text-center text-ink/40 mt-6 uppercase tracking-widest">
                Secure checkout powered by Razorpay
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
