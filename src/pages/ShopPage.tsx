import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../CartContext';

export const ShopPage = ({ category: initialCategory, onProductClick }: { category?: string, onProductClick: (id: number) => void }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory || 'All');
  const [priceRange, setPriceRange] = useState(2000);
  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setFilteredProducts(data);
      });
  }, []);

  useEffect(() => {
    let result = products;
    if (category !== 'All') {
      result = result.filter(p => p.category === category);
    }
    if (search) {
      result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    }
    result = result.filter(p => p.price <= priceRange);
    setFilteredProducts(result);
  }, [search, category, priceRange, products]);

  const categories = ['All', 'Kaju Sweets', 'Milk Sweets', 'Bengali Sweets', 'Festival Specials', 'Namkeen'];

  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-serif font-bold text-maroon mb-4">Our Mithai Collection</h1>
          <p className="text-ink/60 max-w-2xl mx-auto">Legacy of Authentic Indian Sweets & Timeless Tradition</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-64 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gold/10">
              <h3 className="text-lg font-serif font-bold text-maroon mb-6 flex items-center gap-2">
                <Filter size={18} /> Filters
              </h3>
              
              <div className="mb-8">
                <h4 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Categories</h4>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === cat ? 'bg-maroon text-gold font-bold' : 'hover:bg-cream text-ink/70'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Price Range (Up to ₹{priceRange})</h4>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="50"
                  value={priceRange}
                  onChange={(e) => setPriceRange(parseInt(e.target.value))}
                  className="w-full accent-maroon"
                />
                <div className="flex justify-between text-xs text-ink/50 mt-2">
                  <span>₹100</span>
                  <span>₹2000</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-grow">
            <div className="mb-8 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/30" size={20} />
              <input
                type="text"
                placeholder="Search for your favorite sweets..."
                className="w-full bg-white border border-gold/20 rounded-full py-4 pl-12 pr-6 focus:outline-none focus:border-maroon shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gold/30">
                <p className="text-ink/50 italic">No sweets found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredProducts.map((product) => (
                  <motion.div
                    layout
                    key={product.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gold/10 group"
                  >
                    <div className="relative aspect-square overflow-hidden cursor-pointer" onClick={() => onProductClick(product.id)}>
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      {product.rating >= 4.8 && (
                        <div className="absolute top-4 left-4 bg-gold text-maroon text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                          <Star size={10} className="fill-maroon" /> BEST SELLER
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-maroon flex items-center gap-1">
                        <Star size={12} className="fill-gold text-gold" /> {product.rating}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-gold text-[10px] uppercase tracking-widest mb-1">{product.category}</p>
                          <h4 className="text-xl font-serif font-bold text-maroon cursor-pointer" onClick={() => onProductClick(product.id)}>{product.name}</h4>
                        </div>
                        <p className="text-maroon font-bold">₹{product.price}</p>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-6">
                        <span className="text-xs text-ink/50">Weight:</span>
                        <div className="flex gap-1">
                          {product.weight_options.map(w => (
                            <span key={w} className="text-[10px] px-2 py-1 bg-cream rounded border border-gold/10 text-maroon font-medium">{w}</span>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(product, product.weight_options[0])}
                        className="w-full bg-maroon text-gold py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-gold hover:text-maroon transition-all"
                      >
                        <ShoppingCart size={16} /> Add to Cart
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
