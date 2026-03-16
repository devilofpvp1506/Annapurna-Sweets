import React, { useState, useEffect } from 'react';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, RefreshCw, Info, Truck, Sparkles, Loader2 } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { getSweetInsight } from '../services/geminiService';

export const ProductDetailsPage = ({ productId, onNavigate }: { productId: number | null, onNavigate: (p: string) => void }) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedWeight, setSelectedWeight] = useState('');
  const [related, setRelated] = useState<Product[]>([]);
  const [insight, setInsight] = useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!productId) return;
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        const p = data.find((item: Product) => item.id === productId);
        setProduct(p);
        setSelectedWeight(p.weight_options[0]);
        setRelated(data.filter((item: Product) => item.category === p.category && item.id !== productId).slice(0, 4));
        setInsight(null); // Reset insight
      });
  }, [productId]);

  const fetchInsight = async () => {
    if (!product) return;
    setIsInsightLoading(true);
    try {
      const text = await getSweetInsight(product.name);
      setInsight(text);
    } catch (error) {
      console.error("Error fetching insight:", error);
    } finally {
      setIsInsightLoading(false);
    }
  };

  if (!product) return <div className="py-20 text-center">Loading...</div>;

  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => onNavigate('shop')}
          className="flex items-center gap-2 text-maroon font-bold uppercase tracking-widest text-sm mb-8 hover:text-gold transition-colors"
        >
          <ArrowLeft size={18} /> Back to Shop
        </button>

        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gold/10">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Image Gallery */}
            <div className="p-8 lg:p-12 bg-cream/30">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="aspect-square rounded-2xl overflow-hidden shadow-lg border border-gold/20"
              >
                <img 
                  src={product.image_url} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div className="grid grid-cols-4 gap-4 mt-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden border border-gold/10 cursor-pointer hover:border-gold transition-colors">
                    <img src={`https://picsum.photos/seed/${product.name}${i}/200/200`} alt="Gallery" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="p-8 lg:p-12 flex flex-col">
              <div className="mb-6">
                <p className="text-gold font-bold uppercase tracking-[0.2em] text-xs mb-2">{product.category}</p>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-maroon mb-4">{product.name}</h1>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex text-gold">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={18} className={i < Math.floor(product.rating) ? "fill-gold" : ""} />
                    ))}
                  </div>
                  <span className="text-ink/40 text-sm">({product.rating} Rating)</span>
                </div>
                <p className="text-3xl font-bold text-maroon">₹{product.price}</p>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Select Weight</h3>
                <div className="flex flex-wrap gap-3">
                  {product.weight_options.map(w => (
                    <button
                      key={w}
                      onClick={() => setSelectedWeight(w)}
                      className={`px-6 py-2 rounded-full border-2 transition-all font-bold text-sm ${selectedWeight === w ? 'border-maroon bg-maroon text-gold' : 'border-gold/20 text-ink/60 hover:border-gold'}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8 p-6 bg-cream/50 rounded-2xl border border-gold/10">
                <h3 className="text-sm font-bold text-maroon uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Info size={16} /> Ingredients
                </h3>
                <p className="text-ink/70 text-sm leading-relaxed">{product.ingredients}</p>
              </div>

              <div className="mb-10">
                <h3 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Description</h3>
                <p className="text-ink/70 leading-relaxed mb-6">{product.description}</p>
                
                {/* Gemini Insight */}
                <div className="bg-gold/5 border border-gold/20 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-10">
                    <Sparkles size={64} className="text-maroon" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-maroon font-serif font-bold flex items-center gap-2">
                        <Sparkles size={18} className="text-gold" /> Gemini Insight
                      </h4>
                      {!insight && !isInsightLoading && (
                        <button 
                          onClick={fetchInsight}
                          className="text-[10px] font-bold text-maroon uppercase tracking-widest border border-maroon/20 px-3 py-1 rounded-full hover:bg-maroon hover:text-gold transition-all"
                        >
                          Learn More
                        </button>
                      )}
                    </div>
                    
                    <AnimatePresence mode="wait">
                      {isInsightLoading ? (
                        <motion.div 
                          key="loading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2 text-ink/40 text-sm italic"
                        >
                          <Loader2 size={14} className="animate-spin" /> Gathering historical facts...
                        </motion.div>
                      ) : insight ? (
                        <motion.p 
                          key="content"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-ink/70 text-sm leading-relaxed italic"
                        >
                          {insight}
                        </motion.p>
                      ) : (
                        <p className="text-ink/40 text-xs italic">Click "Learn More" to discover the history and tradition behind this sweet.</p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => addToCart(product, selectedWeight)}
                  className="flex-grow bg-maroon text-gold hover:bg-gold hover:text-maroon transition-all py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={20} /> Add to Cart
                </button>
                <button className="p-4 rounded-full border border-gold/30 text-maroon hover:bg-gold/10 transition-colors">
                  <RefreshCw size={20} />
                </button>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-xs text-ink/50">
                  <ShieldCheck size={16} className="text-gold" /> 100% Pure Ghee
                </div>
                <div className="flex items-center gap-2 text-xs text-ink/50">
                  <Truck size={16} className="text-gold" /> Fresh Delivery
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-20">
          <h2 className="text-3xl font-serif font-bold text-maroon mb-10 text-center">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map(p => (
              <div 
                key={p.id} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gold/10 group cursor-pointer"
                onClick={() => {
                  setProduct(p);
                  setSelectedWeight(p.weight_options[0]);
                  window.scrollTo(0, 0);
                }}
              >
                <div className="aspect-square overflow-hidden">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                </div>
                <div className="p-4 text-center">
                  <h4 className="font-serif font-bold text-maroon">{p.name}</h4>
                  <p className="text-gold font-bold">₹{p.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
