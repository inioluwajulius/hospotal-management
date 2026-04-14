import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal, 
  ExternalLink,
  Mail,
  Phone,
  Loader2,
  Users,
  UserPlus,
  Activity,
  Calendar,
  ChevronRight,
  Heart,
  Droplets,
  MapPin,
  Clock,
  Download
} from 'lucide-react';
import { Patient } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle } from 'lucide-react';

export const Patients: React.FC<{ setActiveTab: (tab: string) => void; showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ setActiveTab, showNotification }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePatientTab, setActivePatientTab] = useState<'all' | 'admitted' | 'outpatients'>('all');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilters, setStatusFilters] = useState<string[]>(['Active']);
  
  const handleExport = () => {
    if (showNotification) {
      showNotification('Exporting patient directory...', 'info');
      setTimeout(() => {
        showNotification('Directory exported successfully!', 'success');
      }, 2000);
    }
  };
  
  // Registration Form State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '' as 'Male' | 'Female' | 'Other' | '',
    bloodGroup: '',
    address: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = (name: string, value: string) => {
    let error = '';
    switch (name) {
      case 'name':
        if (!value) error = 'Full name is required';
        else if (value.length < 3) error = 'Name must be at least 3 characters';
        break;
      case 'email':
        if (!value) error = 'Email address is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email format';
        break;
      case 'phone':
        if (!value) error = 'Phone number is required';
        else if (!/^\+?[\d\s-]{10,}$/.test(value)) error = 'Invalid phone format';
        break;
      case 'age':
        if (!value) error = 'Age is required';
        else if (isNaN(Number(value)) || Number(value) <= 0) error = 'Age must be a positive number';
        break;
      case 'gender':
        if (!value) error = 'Gender selection is required';
        break;
      case 'address':
        if (!value) error = 'Residential address is required';
        break;
    }
    return error;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Real-time validation
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation check
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createPatient({
        ...formData,
        age: Number(formData.age)
      });
      setRegistrationSuccess(true);
      
      // Refresh patient list
      const updatedPatients = await api.getPatients();
      setPatients(updatedPatients);

      setTimeout(() => {
        setIsRegisterModalOpen(false);
        setRegistrationSuccess(false);
        setFormData({
          name: '',
          email: '',
          phone: '',
          age: '',
          gender: '',
          bloodGroup: '',
          address: ''
        });
      }, 2000);
    } catch (error) {
      console.error('Registration failed:', error);
      setErrors({ submit: 'Failed to register patient. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const data = await api.getPatients();
        setPatients(data);
      } catch (error) {
        console.error('Error fetching patients:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.id.includes(searchQuery);
    
    const matchesGender = genderFilter === 'All' || patient.gender === genderFilter;
    const matchesStatus = statusFilters.length === 0 || statusFilters.includes(patient.status);
    
    // Tab filtering (mock logic for admitted/outpatients)
    const matchesTab = 
      activePatientTab === 'all' || 
      (activePatientTab === 'admitted' && patient.status === 'Active') || // Assuming active means admitted for demo
      (activePatientTab === 'outpatients' && patient.status === 'Inactive');

    return matchesSearch && matchesGender && matchesStatus && matchesTab;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading patient directory...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Patient Information Management</h1>
          <p className="text-slate-500 mt-1 font-medium">Access comprehensive patient records, demographics, and clinical history.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="bg-slate-100 text-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Download size={18} />
            Export Directory
          </button>
          <button 
            onClick={() => setIsRegisterModalOpen(true)}
            className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <UserPlus size={18} />
            Register Patient
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-lg font-bold mb-4 text-slate-900">Directory Filters</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Gender</label>
                <div className="flex gap-2">
                  {['All', 'Male', 'Female'].map((g) => (
                    <button 
                      key={g} 
                      onClick={() => setGenderFilter(g)}
                      className={cn(
                        "flex-1 py-2 rounded-xl text-xs font-bold transition-all border",
                        g === genderFilter ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200 hover:border-primary/30"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Status</label>
                <div className="space-y-3">
                  {['Active', 'Inactive'].map((status) => (
                    <label key={status} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" 
                        checked={statusFilters.includes(status)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setStatusFilters(prev => [...prev, status]);
                          } else {
                            setStatusFilters(prev => prev.filter(s => s !== status));
                          }
                        }}
                      />
                      <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">{status}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Patient Stats */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 mb-4">Demographics Summary</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Pediatric</span>
                <span className="text-xs font-bold text-slate-900">12%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-400 h-full w-[12%]"></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Adult</span>
                <span className="text-xs font-bold text-slate-900">68%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-[68%]"></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Geriatric</span>
                <span className="text-xs font-bold text-slate-900">20%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full w-[20%]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button 
              onClick={() => setActivePatientTab('all')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activePatientTab === 'all' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              All Patients
            </button>
            <button 
              onClick={() => setActivePatientTab('admitted')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activePatientTab === 'admitted' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Admitted
            </button>
            <button 
              onClick={() => setActivePatientTab('outpatients')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activePatientTab === 'outpatients' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Outpatients
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activePatientTab === 'all' && (
              <motion.div
                key="all"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Search and Table */}
                <section className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                  <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
                        placeholder="Search by name, ID, phone, or email..." 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2.5 bg-slate-50 text-slate-500 rounded-xl hover:bg-slate-100 transition-all">
                        <Filter size={18} />
                      </button>
                      <button className="p-2.5 bg-slate-50 text-slate-500 rounded-xl hover:bg-slate-100 transition-all">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patient</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Age / Gender</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vitals Summary</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Visit</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredPatients.map((patient) => (
                          <tr key={patient.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary font-bold text-xs border border-primary/10">
                                  {patient.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-slate-900">{patient.name}</div>
                                  <div className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">ID: PAT-{patient.id.padStart(4, '0')}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-bold text-slate-700">{patient.age} yrs</div>
                              <div className="text-[10px] text-slate-400 font-bold uppercase">{patient.gender}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded">
                                  <Heart size={10} />
                                  72
                                </div>
                                <div className="flex items-center gap-1 text-[10px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">
                                  <Droplets size={10} />
                                  {patient.bloodGroup}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-xs font-bold text-slate-700">{patient.lastVisit}</div>
                              <div className="text-[10px] text-slate-400 font-medium">Routine Checkup</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                                patient.status === 'Active' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                              )}>
                                {patient.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="text-slate-300 hover:text-primary transition-colors">
                                <ChevronRight size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-6 border-t border-slate-50 flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Showing {filteredPatients.length} of {patients.length} patients
                    </p>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-slate-50 text-slate-400 rounded-xl text-xs font-bold cursor-not-allowed">Previous</button>
                      <button className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all">Next</button>
                    </div>
                  </div>
                </section>

                {/* Patient Detail Preview (Mini Profile) */}
                {filteredPatients.length > 0 && (
                  <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="col-span-1 border-r border-slate-50 pr-8">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center text-xl font-bold">
                          {filteredPatients[0].name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{filteredPatients[0].name}</h3>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Patient Profile</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                          <Phone size={16} className="text-slate-400" />
                          {filteredPatients[0].phone}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                          <Mail size={16} className="text-slate-400" />
                          {filteredPatients[0].email}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                          <MapPin size={16} className="text-slate-400" />
                          123 Medical Way, London
                        </div>
                      </div>
                    </div>
                    <div className="col-span-2 space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-xs">Clinical Summary</h4>
                        <button 
                          onClick={() => setActiveTab('records')}
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          View Full History
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Known Allergies</div>
                          <div className="text-sm font-bold text-red-500">Penicillin, Peanuts</div>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Ongoing Medications</div>
                          <div className="text-sm font-bold text-slate-700">Metformin 500mg</div>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Recent Diagnosis</div>
                          <div className="text-sm font-bold text-slate-700">Type 2 Diabetes</div>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Next Appointment</div>
                          <div className="text-sm font-bold text-primary">April 15, 2026</div>
                        </div>
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Registration Modal */}
      <AnimatePresence>
        {isRegisterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmitting && setIsRegisterModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
            >
              {registrationSuccess ? (
                <div className="p-12 text-center space-y-6">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={40} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">Registration Successful</h3>
                    <p className="text-slate-500 mt-2">Patient record has been committed to the secure database.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Register New Patient</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Enter clinical and demographic details</p>
                    </div>
                    <button 
                      onClick={() => setIsRegisterModalOpen(false)}
                      className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Name Field */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                          Full Name
                          {errors.name && <span className="text-red-500 normal-case tracking-normal font-medium">{errors.name}</span>}
                        </label>
                        <input 
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className={cn(
                            "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none",
                            errors.name ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                          )}
                          placeholder="e.g. John Doe"
                        />
                      </div>

                      {/* Email Field */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                          Email Address
                          {errors.email && <span className="text-red-500 normal-case tracking-normal font-medium">{errors.email}</span>}
                        </label>
                        <input 
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={cn(
                            "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none",
                            errors.email ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                          )}
                          placeholder="john@example.com"
                        />
                      </div>

                      {/* Phone Field */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                          Phone Number
                          {errors.phone && <span className="text-red-500 normal-case tracking-normal font-medium">{errors.phone}</span>}
                        </label>
                        <input 
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={cn(
                            "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none",
                            errors.phone ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                          )}
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>

                      {/* Age & Gender Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                            Age
                            {errors.age && <span className="text-red-500 normal-case tracking-normal font-medium">!</span>}
                          </label>
                          <input 
                            name="age"
                            type="number"
                            value={formData.age}
                            onChange={handleInputChange}
                            className={cn(
                              "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none",
                              errors.age ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                            )}
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                            Gender
                            {errors.gender && <span className="text-red-500 normal-case tracking-normal font-medium">!</span>}
                          </label>
                          <select 
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            className={cn(
                              "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none appearance-none",
                              errors.gender ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                            )}
                          >
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Address Field */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                        Residential Address
                        {errors.address && <span className="text-red-500 normal-case tracking-normal font-medium">{errors.address}</span>}
                      </label>
                      <textarea 
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows={3}
                        className={cn(
                          "w-full bg-slate-50 border rounded-xl p-3 text-sm transition-all outline-none resize-none",
                          errors.address ? "border-red-200 focus:ring-red-100" : "border-transparent focus:ring-primary/20 focus:bg-white"
                        )}
                        placeholder="Street, City, Country"
                      />
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button 
                        type="button"
                        onClick={() => setIsRegisterModalOpen(false)}
                        disabled={isSubmitting}
                        className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-[2] py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:translate-y-0"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <UserPlus size={20} />
                            Register Patient
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
