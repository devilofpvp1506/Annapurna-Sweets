import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, Lock, ArrowRight, CheckCircle } from 'lucide-react';

export const LoginPage = ({ onLoginSuccess }: { onLoginSuccess: (user: any) => void }) => {
  const [step, setStep] = useState(1); // 1: Info, 2: OTP
  const [formData, setFormData] = useState({ email: '', phone: '' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate sending OTP
    setTimeout(() => {
      setLoading(false);
      setStep(2);
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate verification
    setTimeout(() => {
      setLoading(false);
      onLoginSuccess({ ...formData });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gold/10"
      >
        <div className="bg-maroon p-8 text-center">
          <h1 className="text-3xl font-serif font-bold text-gold">Welcome Back</h1>
          <p className="text-gold/60 text-xs uppercase tracking-widest font-bold mt-2">Annapurna Sweets</p>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form 
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSendOtp} 
                className="space-y-6"
              >
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" size={18} />
                    <input
                      required
                      type="email"
                      className="w-full bg-cream border border-gold/20 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" size={18} />
                    <input
                      required
                      type="tel"
                      className="w-full bg-cream border border-gold/20 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending...' : 'Send OTP'} <ArrowRight size={18} />
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleVerifyOtp} 
                className="space-y-6"
              >
                <div className="text-center mb-6">
                  <p className="text-sm text-ink/60">We've sent a 4-digit code to</p>
                  <p className="font-bold text-maroon">{formData.phone}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-widest mb-2 text-center">Enter OTP</label>
                  <div className="flex justify-center gap-4">
                    <input
                      required
                      maxLength={4}
                      type="text"
                      className="w-32 text-center text-2xl tracking-[0.5em] font-bold bg-cream border border-gold/20 rounded-xl px-4 py-3 focus:outline-none focus:border-maroon"
                      placeholder="0000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-maroon text-gold py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold hover:text-maroon transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {loading ? 'Verifying...' : 'Verify & Login'} <CheckCircle size={18} />
                </button>
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full text-xs text-ink/40 uppercase tracking-widest font-bold hover:text-maroon transition-colors"
                >
                  Change Number
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
