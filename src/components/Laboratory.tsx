import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  MoreVertical, 
  Loader2,
  Activity,
  Paperclip,
  Eye,
  FileEdit,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  X
} from 'lucide-react';
import { LabTest, LabParameter, Patient } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Laboratory: React.FC<{ showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ showNotification }) => {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'latest' | 'pending' | 'catalog'>('latest');
  const [categoryFilters, setCategoryFilters] = useState<string[]>(['Blood']);
  const [statusFilter, setStatusFilter] = useState('All');

  const handleExport = () => {
    if (showNotification) {
      showNotification('Exporting laboratory report...', 'info');
      setTimeout(() => {
        showNotification('Report exported successfully!', 'success');
      }, 2000);
    }
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    testName: '',
    category: 'Blood' as LabTest['category'],
    requestedBy: 'Dr. Julius Ini',
    priority: 'Normal' as 'Normal' | 'Urgent' | 'STAT'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [testsData, patientsData] = await Promise.all([
          api.getLabTests(),
          api.getPatients()
        ]);
        setTests(testsData);
        setPatients(patientsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'patientId') {
      const selectedPatient = patients.find(p => p.id === value);
      setFormData(prev => ({ 
        ...prev, 
        patientId: value, 
        patientName: selectedPatient ? selectedPatient.name : '' 
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId || !formData.testName) return;

    setIsSubmitting(true);
    try {
      await api.createLabTest(formData);
      setSuccess(true);
      if (showNotification) {
        showNotification('Lab test request created successfully!', 'success');
      }
      
      const updatedTests = await api.getLabTests();
      setTests(updatedTests);

      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess(false);
        setFormData({
          patientId: '',
          patientName: '',
          testName: '',
          category: 'Blood',
          requestedBy: 'Dr. Julius Ini',
          priority: 'Normal'
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to create lab test:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTests = tests.filter(test => {
    const matchesSearch = 
      test.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilters.length === 0 || categoryFilters.includes(test.category);
    const matchesStatus = statusFilter === 'All' || test.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const inProgressTest = tests.find(t => t.status === 'In-Progress');

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading laboratory data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Lab Results & Diagnostic Tests</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage pathology workflows, review parameters, and catalog clinical diagnostics.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="bg-slate-100 text-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Download size={18} />
            Export Report
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <Plus size={18} />
            Create New Result
          </button>
        </div>
      </div>

      {/* Create Result Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmitting && setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
            >
              {success ? (
                <div className="p-12 text-center space-y-6">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={40} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">Lab Test Created</h3>
                    <p className="text-slate-500 mt-2">The test request has been added to the laboratory queue.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Request Lab Test</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Order new diagnostics for a patient</p>
                    </div>
                    <button 
                      onClick={() => setIsModalOpen(false)}
                      className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-4">
                      {/* Patient Selection */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Patient</label>
                        <select 
                          name="patientId"
                          value={formData.patientId}
                          onChange={handleInputChange}
                          className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                        >
                          <option value="">Select Patient</option>
                          {patients.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Test Name */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Test Name</label>
                        <input 
                          type="text"
                          name="testName"
                          value={formData.testName}
                          onChange={handleInputChange}
                          placeholder="e.g. Complete Blood Count"
                          className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Category */}
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Category</label>
                          <select 
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          >
                            <option value="Blood">Blood</option>
                            <option value="Urine">Urine</option>
                            <option value="Biochemistry">Biochemistry</option>
                            <option value="Microbiology">Microbiology</option>
                            <option value="Imaging">Imaging</option>
                          </select>
                        </div>
                        {/* Priority */}
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Priority</label>
                          <select 
                            name="priority"
                            value={formData.priority}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          >
                            <option value="Normal">Normal</option>
                            <option value="Urgent">Urgent</option>
                            <option value="STAT">STAT</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        disabled={isSubmitting}
                        className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-[2] py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <FlaskConical size={20} />
                            Create Request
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

      <div className="grid grid-cols-12 gap-8">
        {/* Filters and Category Sidebar */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-lg font-bold mb-4 text-slate-900">Filters</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Category</label>
                <div className="space-y-3">
                  {['Blood', 'Urine', 'Biochemistry', 'Microbiology', 'Imaging'].map((cat) => (
                    <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" 
                        checked={categoryFilters.includes(cat)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCategoryFilters(prev => [...prev, cat]);
                          } else {
                            setCategoryFilters(prev => prev.filter(c => c !== cat));
                          }
                        }}
                      />
                      <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Result Status</label>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Pending', 'In-Progress', 'Completed'].map((status) => (
                    <span 
                      key={status} 
                      onClick={() => setStatusFilter(status)}
                      className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all border",
                        status === statusFilter ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200 hover:border-primary/30"
                      )}
                    >
                      {status}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-2 bg-secondary-container rounded-lg text-primary">
                <BarChart3 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Lab Capacity</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Resource Utilization</p>
              </div>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-primary h-full w-3/4"></div>
            </div>
            <p className="text-xs mt-2 text-slate-500 font-medium">75% of machines active</p>
          </div>
        </div>

        {/* Main Data Area */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Tabbed Interface */}
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button 
              onClick={() => setActiveTab('latest')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'latest' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Latest Results
            </button>
            <button 
              onClick={() => setActiveTab('pending')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'pending' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Pending Review
            </button>
            <button 
              onClick={() => setActiveTab('catalog')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'catalog' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Test Catalog
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'latest' && (
              <motion.div
                key="latest"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Create Result Form (Lab Tech View) */}
                {inProgressTest && (
                  <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                          <Activity size={24} />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-slate-900">Input Diagnostic Result</h2>
                          <p className="text-xs text-slate-400 font-mono">Session ID: #{inProgressTest.id}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-amber-100 text-amber-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        IN PROGRESS
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Patient Information</label>
                        <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 border border-slate-100">
                          <img 
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDWgY8yAHbtgW8ekk9bfcp6c9BQbwCwsNnAHoVi73gVscEjZ-J5BVAFrsip855Tqu7VaQhG_X6Iuq7UHBqoeQsHsYwTML0tnMdP7gjTwj4Cv9VaFWU0kzGJXx1ZYiWSiRwY_bV78z3nBqSrZ0IGyxF_r9_34H3LYa6e8LnuqppyLzT-lFc_3aITJ-Ue-bcRnp8z3gNhIGPh8FP5wZT88l7l3BuYvYJMnnDS4RS1tLGi3Fx_Jpkq7g1BQeCEEiqefRZrasRCpiEJYzw" 
                            alt="Patient" 
                            className="w-12 h-12 rounded-xl object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="text-sm font-bold text-slate-900">{inProgressTest.patientName}</div>
                            <div className="text-[10px] text-slate-500 font-medium">MRN: 882-991 • Age: 42 • Male</div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Lab Category</label>
                        <select className="w-full bg-slate-50 border-slate-200 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none appearance-none">
                          <option>{inProgressTest.testName}</option>
                          <option>Lipid Profile</option>
                          <option>Liver Function Test</option>
                        </select>
                      </div>
                    </div>

                    {/* Dynamic Parameter Rows */}
                    <div className="space-y-4">
                      <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <div className="col-span-4">Parameter Name</div>
                        <div className="col-span-2 text-center">Value</div>
                        <div className="col-span-2 text-center">Unit</div>
                        <div className="col-span-2 text-center">Reference</div>
                        <div className="col-span-2 text-right">Status</div>
                      </div>

                      {inProgressTest.parameters?.map((param, i) => (
                        <div key={i} className={cn(
                          "flex flex-col md:grid md:grid-cols-12 gap-4 items-center p-4 rounded-2xl transition-all border",
                          param.status === 'Critical' ? "bg-red-50 border-red-100" : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                        )}>
                          <div className={cn("md:col-span-4 font-bold text-sm w-full", param.status === 'Critical' ? "text-red-600" : "text-slate-900")}>
                            <span className="md:hidden text-[10px] text-slate-400 block mb-1">Parameter</span>
                            {param.name}
                          </div>
                          <div className="md:col-span-2 w-full">
                            <span className="md:hidden text-[10px] text-slate-400 block mb-1">Value</span>
                            <input 
                              className={cn(
                                "w-full text-center bg-white border border-slate-200 rounded-lg py-2 text-sm font-bold focus:ring-2 focus:ring-primary/20",
                                param.status === 'Critical' || param.status === 'Abnormal' ? "text-red-600 border-red-200" : "text-slate-900"
                              )} 
                              type="text" 
                              defaultValue={param.value} 
                            />
                          </div>
                          <div className="md:col-span-2 text-center text-xs text-slate-500 font-medium w-full">
                            <span className="md:hidden text-[10px] text-slate-400 block mb-1">Unit</span>
                            {param.unit}
                          </div>
                          <div className="md:col-span-2 text-center text-xs text-slate-500 font-medium w-full">
                            <span className="md:hidden text-[10px] text-slate-400 block mb-1">Reference</span>
                            {param.referenceRange}
                          </div>
                          <div className="md:col-span-2 text-right w-full">
                            <span className="md:hidden text-[10px] text-slate-400 block mb-1 text-left">Status</span>
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                              param.status === 'Critical' ? "bg-red-600 text-white" :
                              param.status === 'Abnormal' ? "bg-red-100 text-red-600" :
                              "bg-emerald-100 text-emerald-600"
                            )}>
                              {param.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button className="p-3 bg-slate-50 rounded-xl text-slate-500 hover:text-primary transition-all flex items-center gap-2 text-xs font-bold border border-slate-100">
                          <Paperclip size={16} />
                          Attach Scan/Document
                        </button>
                        <p className="text-[10px] text-slate-400 italic font-medium">No files attached yet.</p>
                      </div>
                      <div className="flex gap-4">
                        <button className="px-8 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm transition-all hover:bg-slate-200">Draft Save</button>
                        <button className="px-8 py-3 bg-primary text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-primary/20 active:scale-95">Finalize Result</button>
                      </div>
                    </div>
                  </section>
                )}

                {/* Lab Results List */}
                <section className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">Recent Lab Records</h3>
                    <button className="text-primary text-xs font-bold hover:underline">View All Records</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patient</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Test Name</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Requested By</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredTests.filter(t => t.status !== 'In-Progress').map((test) => (
                          <tr key={test.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                                  {test.patientName.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div className="text-sm font-bold text-slate-900">{test.patientName}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className={cn("text-sm font-bold", test.status === 'Urgent' ? "text-red-600" : "text-slate-700")}>
                                {test.testName}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-500 font-medium">{test.requestedBy}</td>
                            <td className="px-6 py-4 text-sm text-slate-500 font-medium">{test.date}</td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                                test.status === 'Completed' ? "bg-emerald-100 text-emerald-600" :
                                test.status === 'Urgent' ? "bg-red-100 text-red-600" :
                                "bg-slate-100 text-slate-500"
                              )}>
                                {test.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="text-slate-400 hover:text-primary transition-colors">
                                <Eye size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'catalog' && (
              <motion.div
                key="catalog"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Test Catalog Management</h2>
                    <p className="text-xs text-slate-500 font-medium">Configure parameters, pricing, and reference ranges.</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input 
                        className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-primary/20 shadow-sm outline-none" 
                        placeholder="Search tests..." 
                        type="text" 
                      />
                    </div>
                    <button className="p-2 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: 'C-Reactive Protein (CRP)', code: 'PATH-CRP-002', turnaround: '24h', price: 45.00, category: 'BLOOD', status: 'Active' },
                    { name: 'Chest X-Ray (AP View)', code: 'RAD-XRY-049', turnaround: '2h', price: 120.00, category: 'IMAGING', status: 'Active' },
                    { name: 'Electrolytes (Na, K, Cl)', code: 'BIOC-ELE-011', turnaround: '4h', price: 32.00, category: 'BIOCHEMISTRY', status: 'Maintenance' },
                  ].map((item, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 hover:shadow-md transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold",
                          item.category === 'BLOOD' ? "bg-blue-100 text-blue-700" :
                          item.category === 'IMAGING' ? "bg-purple-100 text-purple-700" :
                          "bg-amber-100 text-amber-700"
                        )}>
                          {item.category}
                        </span>
                        <button className="text-slate-300 hover:text-slate-600 transition-colors">
                          <FileEdit size={14} />
                        </button>
                      </div>
                      <h4 className="font-bold text-slate-900 mb-1">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 font-medium mb-4">Code: {item.code} • Turnaround: {item.turnaround}</p>
                      <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                        <div className="text-xs font-bold text-primary">${item.price.toFixed(2)}</div>
                        <div className="flex items-center gap-1.5">
                          <div className={cn("w-1.5 h-1.5 rounded-full", item.status === 'Active' ? "bg-emerald-500" : "bg-red-500")}></div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase">{item.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-5 rounded-2xl flex flex-col items-center justify-center group cursor-pointer hover:border-primary/40 transition-all">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shadow-sm">
                      <Plus size={20} />
                    </div>
                    <span className="text-xs font-bold mt-2 text-slate-400 group-hover:text-primary transition-colors">Add New Catalog Entry</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
