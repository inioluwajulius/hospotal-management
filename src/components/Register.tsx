import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Loader2, Stethoscope, ChevronRight, User, Phone, Building2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface RegisterProps {
  onRegister: (data: any) => Promise<void>;
  onToggleLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onRegister, onToggleLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DOCTOR',
    department: 'General Medicine',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await onRegister(formData);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="max-w-xl w-full">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4">
            <Stethoscope className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">MediFlow Pro</h1>
          <p className="text-slate-500 font-medium mt-2">Join our clinical network</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          <div className="p-8 md:p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
              <p className="text-sm text-slate-500 mt-1">Set up your professional profile</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="Dr. Jane Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="jane.doe@mediflow.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Professional Role</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select 
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10 appearance-none"
                    >
                      <option value="DOCTOR">Doctor / Physician</option>
                      <option value="NURSE">Nursing Staff</option>
                      <option value="PATIENT">Patient / Client</option>
                      <option value="LAB_TECHNICIAN">Lab Technician</option>
                      <option value="PHARMACIST">Pharmacist</option>
                      <option value="RADIOLOGIST">Radiologist</option>
                      <option value="RECEPTIONIST">Receptionist</option>
                      <option value="ACCOUNTANT">Accountant</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-sm transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white focus:border-primary/10"
                      placeholder="Create a secure password"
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
                    Create Professional Account
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-50 text-center">
              <p className="text-sm text-slate-500">
                Already have an account?{' '}
                <button 
                  onClick={onToggleLogin}
                  className="text-primary font-bold hover:underline"
                >
                  Sign In instead
                </button>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-slate-400 font-medium">
            &copy; 2024 MediFlow Pro. Secure Clinical Environment.
          </p>
        </div>
      </div>
    </div>
  );
};
