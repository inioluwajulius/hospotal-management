import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Loader2, Stethoscope, ChevronRight, UserPlus } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onToggleRegister: () => void;
  onToggleAdminSetup: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onToggleRegister, onToggleAdminSetup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await onLogin(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4">
            <Stethoscope className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">MediFlow Pro</h1>
          <p className="text-slate-500 font-medium mt-2">Clinical Management System</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          <div className="p-8 md:p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
              <p className="text-sm text-slate-500 mt-1">Sign in to access your medical dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="doctor@mediflow.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Password</label>
                    <button type="button" className="text-[11px] font-bold text-primary hover:underline uppercase tracking-widest">Forgot?</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-50 text-red-600 text-xs font-bold p-4 rounded-xl border border-red-100"
                >
                  {error}
                </motion.div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-50 text-center">
              <p className="text-sm text-slate-500">
                Don't have an account?{' '}
                <button 
                  onClick={onToggleRegister}
                  className="text-primary font-bold hover:underline inline-flex items-center gap-1"
                >
                  <UserPlus size={16} />
                  Create Account
                </button>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer info */}
        <div className="mt-8 text-center space-y-4">
          <p className="text-xs text-slate-400 font-medium">
            &copy; 2024 MediFlow Pro. Secure Clinical Environment.
          </p>
          <button 
            onClick={onToggleAdminSetup}
            className="text-[10px] font-bold text-slate-300 hover:text-primary transition-colors uppercase tracking-widest"
          >
            System Administrator Setup
          </button>
        </div>
      </div>
    </div>
  );
};
