import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Clock, ExternalLink } from 'lucide-react';
import { Branch } from '../types';

export const BranchesPage = () => {
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    fetch('/api/branches')
      .then(res => res.json())
      .then(data => setBranches(data));
  }, []);

  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-serif font-bold text-maroon mb-4">Our Branches</h1>
          <p className="text-ink/60 max-w-2xl mx-auto">Visit us at any of our locations to experience the authentic taste of Annapurna Sweets fresh from our kitchens.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {branches.map((branch) => (
            <div key={branch.id} className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gold/10 flex flex-col">
              <div className="h-48 bg-gold/10 relative overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/branch${branch.id}/600/400`} 
                  alt={branch.name} 
                  className="w-full h-full object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-maroon/20"></div>
                <div className="absolute bottom-4 left-6">
                  <h3 className="text-2xl font-serif font-bold text-white drop-shadow-md">{branch.name}</h3>
                </div>
              </div>
              <div className="p-8 flex-grow space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="text-gold shrink-0" size={20} />
                  <p className="text-sm text-ink/70 leading-relaxed">{branch.address}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Phone className="text-gold shrink-0" size={20} />
                  <p className="text-sm text-ink/70">{branch.phone}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Clock className="text-gold shrink-0" size={20} />
                  <p className="text-sm text-ink/70">{branch.hours}</p>
                </div>
                <button className="w-full border border-gold text-maroon py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-gold hover:text-maroon transition-all">
                  Get Directions <ExternalLink size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Map Placeholder */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gold/10 h-[500px] relative">
          <div className="absolute inset-0 bg-cream flex items-center justify-center">
            <div className="text-center">
              <MapPin size={48} className="text-gold mx-auto mb-4 animate-bounce" />
              <h3 className="text-2xl font-serif font-bold text-maroon mb-2">Interactive Map</h3>
              <p className="text-ink/50">Google Maps Integration would appear here.</p>
            </div>
          </div>
          {/* In a real app, you'd use Google Maps API here */}
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d113874.28932782766!2d75.7205179124442!3d26.88544791796718!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396c4adf4c57e281%3A0xce1c63d0cf22e0a1!2sJaipur%2C%20Rajasthan!5e0!3m2!1sen!2sin!4v1709720000000!5m2!1sen!2sin" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </div>
  );
};
