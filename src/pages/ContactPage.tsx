import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export const ContactPage = () => {
  return (
    <div className="bg-cream min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-serif font-bold text-maroon mb-4">Contact Us</h1>
          <p className="text-ink/60 max-w-2xl mx-auto">Have a question or want to place a bulk order? We'd love to hear from you. Reach out to us through any of the channels below.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gold/10">
              <h3 className="text-2xl font-serif font-bold text-maroon mb-8">Get in Touch</h3>
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="bg-maroon/5 p-3 rounded-xl">
                    <MapPin className="text-maroon" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-maroon text-sm uppercase tracking-widest mb-1">Our Head Office</h4>
                    <p className="text-ink/60 text-sm leading-relaxed">123 Royal Palace Road, Jaipur, Rajasthan 302001</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-maroon/5 p-3 rounded-xl">
                    <Phone className="text-maroon" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-maroon text-sm uppercase tracking-widest mb-1">Phone Number</h4>
                    <p className="text-ink/60 text-sm">+91 141 2345678</p>
                    <p className="text-ink/60 text-sm">+91 141 8765432</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-maroon/5 p-3 rounded-xl">
                    <Mail className="text-maroon" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-maroon text-sm uppercase tracking-widest mb-1">Email Address</h4>
                    <p className="text-ink/60 text-sm">info@annapurnasweets.com</p>
                    <p className="text-ink/60 text-sm">orders@annapurnasweets.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-maroon p-8 rounded-3xl shadow-lg text-cream">
              <h3 className="text-2xl font-serif font-bold text-gold mb-4">Bulk Orders</h3>
              <p className="text-sm text-cream/70 leading-relaxed mb-6">
                Planning a wedding or corporate event? We specialize in bulk orders and customized gift boxes.
              </p>
              <button className="w-full bg-gold text-maroon py-3 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all">
                Inquire Now
              </button>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white p-10 rounded-3xl shadow-lg border border-gold/10">
              <h3 className="text-3xl font-serif font-bold text-maroon mb-8">Send us a Message</h3>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Your Name</label>
                    <input
                      type="text"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Email Address</label>
                    <input
                      type="email"
                      className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Subject</label>
                  <input
                    type="text"
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    placeholder="Inquiry about..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Message</label>
                  <textarea
                    rows={6}
                    className="w-full bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-maroon text-gold px-10 py-4 rounded-full font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-gold hover:text-maroon transition-all shadow-lg"
                >
                  Send Message <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
