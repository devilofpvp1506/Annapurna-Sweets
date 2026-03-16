import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Heart, Award, Users } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="bg-cream min-h-screen">
      {/* Hero */}
      <section className="py-24 bg-maroon text-cream relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img src="https://picsum.photos/seed/heritage/1920/1080" alt="Heritage" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-6xl md:text-7xl font-serif font-bold mb-6">Our Heritage</h1>
          <p className="text-gold font-serif text-2xl italic">Crafting Sweet Memories Since 1975</p>
        </div>
      </section>

      {/* Story */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <img src="https://picsum.photos/seed/founder/800/1000" alt="Our Founder" className="rounded-3xl shadow-2xl border-8 border-white" referrerPolicy="no-referrer" />
              <div className="absolute -bottom-10 -right-10 bg-gold p-8 rounded-3xl shadow-xl hidden md:block">
                <p className="text-maroon font-serif text-4xl font-bold">50+</p>
                <p className="text-maroon/70 text-xs font-bold uppercase tracking-widest">Years of Legacy</p>
              </div>
            </div>
            <div className="space-y-8">
              <h2 className="text-4xl font-serif font-bold text-maroon">A Legacy of Pure Taste</h2>
              <p className="text-ink/70 text-lg leading-relaxed">
                Annapurna Sweets began as a small family-owned shop in the heart of Jaipur. Our founder, Shri Ram Prasad, had a simple vision: to serve the most authentic Indian sweets made with the purest ingredients.
              </p>
              <p className="text-ink/70 text-lg leading-relaxed">
                Today, we have grown into a beloved brand with multiple branches, but our core values remain the same. Every piece of mithai is still handcrafted using traditional recipes passed down through generations, ensuring that every bite is a celebration of our culture.
              </p>
              <div className="grid grid-cols-2 gap-8 pt-8">
                <div className="flex flex-col items-center text-center p-6 bg-white rounded-2xl border border-gold/10">
                  <ShieldCheck size={32} className="text-gold mb-4" />
                  <h4 className="font-serif font-bold text-maroon">100% Pure</h4>
                  <p className="text-xs text-ink/50">Desi Ghee & Natural Ingredients</p>
                </div>
                <div className="flex flex-col items-center text-center p-6 bg-white rounded-2xl border border-gold/10">
                  <Heart size={32} className="text-gold mb-4" />
                  <h4 className="font-serif font-bold text-maroon">Handcrafted</h4>
                  <p className="text-xs text-ink/50">Made with Love & Tradition</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-serif font-bold text-maroon mb-16">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Award, title: "Excellence", desc: "We never compromise on quality. Only the finest nuts, milk, and saffron make it into our sweets." },
              { icon: Users, title: "Community", desc: "Our customers are our family. We strive to make every celebration special for you." },
              { icon: Heart, title: "Tradition", desc: "We preserve the authentic recipes of India while embracing modern standards of hygiene." }
            ].map((value, i) => (
              <div key={i} className="p-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cream text-gold mb-6">
                  <value.icon size={32} />
                </div>
                <h3 className="text-2xl font-serif font-bold text-maroon mb-4">{value.title}</h3>
                <p className="text-ink/60 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
