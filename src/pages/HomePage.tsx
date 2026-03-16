import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Star, Gift, Truck, ShieldCheck, CheckCircle, MapPin, Award } from 'lucide-react';
import { Product } from '../types';

export const HomePage = ({ onNavigate, onProductClick }: { onNavigate: (p: string) => void, onProductClick: (id: number) => void }) => {
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setFeatured(data.slice(0, 4)));
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/mithai/1920/1080?blur=2" 
            alt="Luxury Indian Sweets" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-maroon/60 to-maroon/90"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-gold font-serif text-xl md:text-2xl italic mb-4">Legacy of Authentic Indian Sweets & Timeless Tradition</h2>
            <h1 className="text-cream font-serif text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-8">
              Experience the Royal Taste of Traditional <span className="text-gold">Mithai</span>
            </h1>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => onNavigate('shop')}
                className="bg-gold text-maroon hover:bg-white transition-all px-10 py-4 rounded-full font-bold uppercase tracking-widest flex items-center gap-2 group shadow-2xl"
              >
                Order Sweets <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => onNavigate('branches')}
                className="border border-gold text-gold hover:bg-gold hover:text-maroon transition-all px-10 py-4 rounded-full font-bold uppercase tracking-widest"
              >
                Our Branches
              </button>
            </div>
          </motion.div>
        </div>
        
        {/* Floating elements for visual flair */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-1 h-12 bg-gold/30 rounded-full flex justify-center">
            <div className="w-1 h-4 bg-gold rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Trust Elements Section */}
      <section className="py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <Award className="text-gold" size={40} />, title: "Freshness Guarantee", desc: "Every sweet is made fresh daily with premium ingredients." },
              { icon: <Truck className="text-gold" size={40} />, title: "Daily Fresh Sweets", desc: "Direct from our kitchen to your doorstep every single day." },
              { icon: <ShieldCheck className="text-gold" size={40} />, title: "Hygienic Preparation", desc: "We follow strict hygiene protocols in our state-of-the-art kitchen." },
              { icon: <MapPin className="text-gold" size={40} />, title: "3+ Branches", desc: "Serving you across multiple locations with consistent taste." }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -10 }}
                className="text-center p-8 rounded-2xl bg-cream/30 border border-gold/10 shadow-sm"
              >
                <div className="flex justify-center mb-6">{item.icon}</div>
                <h3 className="text-lg font-serif font-bold text-maroon mb-3">{item.title}</h3>
                <p className="text-sm text-ink/70 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Sweets */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-gold font-serif text-2xl italic mb-2">Our Signature Collection</h2>
            <h3 className="text-maroon font-serif text-4xl md:text-5xl font-bold">Featured Sweets</h3>
            <div className="w-24 h-1 bg-gold mx-auto mt-6"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featured.map((product) => (
              <motion.div 
                key={product.id}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gold/10 group cursor-pointer"
                onClick={() => onProductClick(product.id)}
              >
                <div className="relative aspect-square overflow-hidden">
                  <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-maroon flex items-center gap-1">
                    <Star size={12} className="fill-gold text-gold" /> {product.rating}
                  </div>
                </div>
                <div className="p-6 text-center">
                  <p className="text-gold text-xs uppercase tracking-widest mb-2">{product.category}</p>
                  <h4 className="text-xl font-serif font-bold text-maroon mb-2">{product.name}</h4>
                  <p className="text-maroon font-bold">₹{product.price}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-16">
            <button 
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-2 text-maroon font-bold uppercase tracking-widest border-b-2 border-gold pb-1 hover:text-gold transition-colors"
            >
              View Full Menu <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Festival Specials */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/festival/1920/1080" 
            alt="Festival Background" 
            className="w-full h-full object-cover opacity-10"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-gold font-serif text-2xl italic mb-4">Make Every Occasion Special</h2>
              <h3 className="text-maroon font-serif text-5xl font-bold mb-8 leading-tight">Festival & Wedding Specials</h3>
              <p className="text-ink/70 text-lg mb-10 leading-relaxed">
                From grand weddings to intimate festivals, Annapurna Sweets brings the authentic taste of tradition to your celebrations. Our curated gift boxes and bulk orders are designed to impress.
              </p>
              <div className="space-y-6">
                {[
                  { title: "Diwali Specials", desc: "Traditional hampers filled with festive joy." },
                  { title: "Wedding Platters", desc: "Elegant sweet displays for your big day." },
                  { title: "Corporate Gifting", desc: "Premium boxes for your valued partners." }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="mt-1 bg-gold/20 p-2 rounded-lg">
                      <ShieldCheck className="text-maroon" size={20} />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xl text-maroon">{item.title}</h4>
                      <p className="text-ink/60">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => onNavigate('shop-gifts')}
                className="mt-12 bg-maroon text-gold px-10 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all"
              >
                Explore Gift Boxes
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img src="https://picsum.photos/seed/sweet1/600/800" alt="Sweet 1" className="rounded-2xl shadow-xl translate-y-8" referrerPolicy="no-referrer" />
              <img src="https://picsum.photos/seed/sweet2/600/800" alt="Sweet 2" className="rounded-2xl shadow-xl" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-maroon text-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-gold font-serif text-2xl italic mb-2">Voices of Tradition</h2>
            <h3 className="text-white font-serif text-4xl md:text-5xl font-bold">What Our Customers Say</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Rajesh Sharma", text: "The Kaju Katli is simply divine. It reminds me of the sweets my grandmother used to make. Truly authentic!" },
              { name: "Priya Kapoor", text: "Ordered a corporate gift box for my team. The packaging was so premium and everyone loved the variety." },
              { name: "Amit Verma", text: "Best Gulab Jamuns in the city. They are soft, fresh, and have just the right amount of sweetness." }
            ].map((review, i) => (
              <div key={i} className="bg-white/5 border border-gold/20 p-8 rounded-2xl">
                <div className="flex text-gold mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} className="fill-gold" />)}
                </div>
                <p className="italic mb-6 text-cream/80">"{review.text}"</p>
                <p className="font-bold text-gold">— {review.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
