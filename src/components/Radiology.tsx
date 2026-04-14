import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Search, 
  Filter, 
  Plus, 
  Image as ImageIcon, 
  FileSearch, 
  CheckCircle2, 
  Clock,
  Download,
  MoreVertical,
  Loader2,
  Maximize2,
  FileText,
  BarChart3,
  AlertCircle,
  Eye,
  ChevronRight,
  Calendar,
  X
} from 'lucide-react';
import { RadiologyExam, Patient } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Radiology: React.FC<{ showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ showNotification }) => {
  const [exams, setExams] = useState<RadiologyExam[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'archive' | 'schedule'>('active');
  const [modalityFilters, setModalityFilters] = useState<string[]>(['MRI']);
  const [priorityFilter, setPriorityFilter] = useState('All');

  const handleScheduleScan = () => {
    if (showNotification) {
      showNotification('Opening radiology scheduling system...', 'info');
      setTimeout(() => {
        showNotification('Scheduling module loaded.', 'success');
      }, 1000);
    }
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    type: '',
    modality: 'MRI' as RadiologyExam['modality'],
    priority: 'Routine' as RadiologyExam['priority'],
    radiologist: 'Dr. Elena Vance',
    radiologistAvatar: 'https://images.unsplash.com/photo-1559839734-2b71f153678e?auto=format&fit=crop&q=80&w=100'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [examsData, patientsData] = await Promise.all([
          api.getRadiologyExams(),
          api.getPatients()
        ]);
        setExams(examsData);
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
    if (!formData.patientId || !formData.type) return;

    setIsSubmitting(true);
    try {
      await api.createRadiologyExam(formData);
      setSuccess(true);
      if (showNotification) {
        showNotification('Radiology exam requested successfully!', 'success');
      }
      
      const updatedExams = await api.getRadiologyExams();
      setExams(updatedExams);

      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess(false);
        setFormData({
          patientId: '',
          patientName: '',
          type: '',
          modality: 'MRI',
          priority: 'Routine',
          radiologist: 'Dr. Elena Vance',
          radiologistAvatar: 'https://images.unsplash.com/photo-1559839734-2b71f153678e?auto=format&fit=crop&q=80&w=100'
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to create imaging order:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = 
      exam.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesModality = modalityFilters.length === 0 || modalityFilters.includes(exam.modality);
    const matchesPriority = priorityFilter === 'All' || exam.priority === priorityFilter;

    return matchesSearch && matchesModality && matchesPriority;
  });

  const inProgressExam = exams.find(e => e.status === 'In-Progress');

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading radiology data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Radiology & Diagnostic Imaging</h1>
          <p className="text-slate-500 mt-1 font-medium">Coordinate imaging modalities, review scans, and generate radiological reports.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleScheduleScan}
            className="bg-slate-100 text-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Calendar size={18} />
            Schedule Scan
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <Plus size={18} />
            New Imaging Order
          </button>
        </div>
      </div>

      {/* New Imaging Order Modal */}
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
                    <h3 className="text-2xl font-bold text-slate-900">Imaging Order Created</h3>
                    <p className="text-slate-500 mt-2">The request has been sent to the radiology department.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">New Imaging Order</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Request diagnostic imaging for a patient</p>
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

                      {/* Exam Type */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Exam Type</label>
                        <input 
                          type="text"
                          name="type"
                          value={formData.type}
                          onChange={handleInputChange}
                          placeholder="e.g. Chest X-Ray, Brain MRI"
                          className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Modality */}
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Modality</label>
                          <select 
                            name="modality"
                            value={formData.modality}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          >
                            <option value="MRI">MRI</option>
                            <option value="CT Scan">CT Scan</option>
                            <option value="X-Ray">X-Ray</option>
                            <option value="Ultrasound">Ultrasound</option>
                            <option value="PET Scan">PET Scan</option>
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
                            <option value="Routine">Routine</option>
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
                            <Activity size={20} />
                            Create Order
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
        {/* Sidebar Filters */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-lg font-bold mb-4 text-slate-900">Imaging Filters</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Modality</label>
                <div className="space-y-3">
                  {['MRI', 'CT Scan', 'X-Ray', 'Ultrasound', 'PET Scan'].map((mod) => (
                    <label key={mod} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" 
                        checked={modalityFilters.includes(mod as any)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setModalityFilters(prev => [...prev, mod]);
                          } else {
                            setModalityFilters(prev => prev.filter(m => m !== mod));
                          }
                        }}
                      />
                      <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">{mod}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Priority</label>
                <div className="flex flex-wrap gap-2">
                  {['All', 'STAT', 'Urgent', 'Routine'].map((prio) => (
                    <span 
                      key={prio} 
                      onClick={() => setPriorityFilter(prio)}
                      className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all border",
                        prio === priorityFilter ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200 hover:border-primary/30"
                      )}
                    >
                      {prio}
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
                <h4 className="text-sm font-bold text-slate-900">Imaging Capacity</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Machine Availability</p>
              </div>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-primary h-full w-2/3"></div>
            </div>
            <p className="text-xs mt-2 text-slate-500 font-medium">4 of 6 machines in use</p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button 
              onClick={() => setActiveTab('active')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'active' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Active Exams
            </button>
            <button 
              onClick={() => setActiveTab('archive')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'archive' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Imaging Archive
            </button>
            <button 
              onClick={() => setActiveTab('schedule')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'schedule' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Modality Schedule
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'active' && (
              <motion.div
                key="active"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Imaging Review & Reporting (Radiologist View) */}
                {inProgressExam && (
                  <section className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                          <ImageIcon size={20} />
                        </div>
                        <div>
                          <h2 className="text-lg font-bold text-white">Imaging Review & Reporting</h2>
                          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Session: {inProgressExam.id}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 bg-slate-800 text-slate-400 rounded-lg hover:text-white transition-colors">
                          <Maximize2 size={18} />
                        </button>
                        <button className="p-2 bg-slate-800 text-slate-400 rounded-lg hover:text-white transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2">
                      {/* DICOM Viewer Placeholder */}
                      <div className="aspect-square bg-black relative group flex items-center justify-center">
                        <div className="absolute inset-0 opacity-20 pointer-events-none">
                          <div className="absolute top-4 left-4 text-[10px] font-mono text-emerald-500">
                            PATIENT: {inProgressExam.patientName.toUpperCase()}<br/>
                            ID: {inProgressExam.id}<br/>
                            MODALITY: {inProgressExam.modality}<br/>
                            SLICE: 124/256
                          </div>
                          <div className="absolute bottom-4 right-4 text-[10px] font-mono text-emerald-500 text-right">
                            WL: 40 WW: 400<br/>
                            ZOOM: 100%<br/>
                            ROT: 0°
                          </div>
                        </div>
                        <div className="text-center space-y-4">
                          <div className="w-20 h-20 border-2 border-slate-800 rounded-full flex items-center justify-center mx-auto group-hover:border-primary/50 transition-colors">
                            <Activity size={32} className="text-slate-800 group-hover:text-primary/50 transition-colors" />
                          </div>
                          <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">DICOM Stream Initialized</p>
                        </div>
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} className="w-12 h-12 bg-slate-800 rounded-lg border border-slate-700 cursor-pointer hover:border-primary transition-all"></div>
                          ))}
                        </div>
                      </div>

                      {/* Reporting Form */}
                      <div className="p-8 bg-white space-y-6">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-slate-900">Radiological Findings</h3>
                          <span className="px-2 py-1 bg-red-100 text-red-600 rounded text-[10px] font-bold uppercase tracking-wider">
                            {inProgressExam.priority}
                          </span>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Clinical Indication</label>
                            <div className="p-3 bg-slate-50 rounded-xl text-xs font-semibold text-slate-600 border border-slate-100">
                              {inProgressExam.type}
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Findings & Observations</label>
                            <textarea 
                              className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
                              placeholder="Enter detailed radiological findings..." 
                              rows={6}
                            ></textarea>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Impression</label>
                            <textarea 
                              className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
                              placeholder="Final diagnostic impression..." 
                              rows={3}
                            ></textarea>
                          </div>
                        </div>
                        <div className="pt-4 flex gap-3">
                          <button className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-200 transition-all">Save Draft</button>
                          <button className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">Finalize & Sign</button>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Exams List */}
                <section className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">Recent Imaging Exams</h3>
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input 
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border-none rounded-xl text-xs focus:ring-2 focus:ring-primary/20 outline-none" 
                        placeholder="Filter exams..." 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patient</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Modality & Type</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Radiologist</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredExams.filter(e => e.status !== 'In-Progress').map((exam) => (
                          <tr key={exam.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="text-sm font-bold text-slate-900">{exam.patientName}</div>
                              <div className="text-[10px] text-slate-400 font-bold uppercase">ID: {exam.id}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-bold">{exam.modality}</span>
                                <span className="text-sm font-bold text-slate-700">{exam.type}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                exam.priority === 'STAT' ? "bg-red-600 text-white shadow-sm" :
                                exam.priority === 'Urgent' ? "bg-red-100 text-red-600" :
                                "bg-slate-100 text-slate-500"
                              )}>
                                {exam.priority}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <img 
                                  src={exam.radiologistAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(exam.radiologist || 'Radiologist')}&background=0D9488&color=fff`} 
                                  alt="Radiologist" 
                                  className="w-6 h-6 rounded-full"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="text-xs font-bold text-slate-900">{exam.radiologist}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                                exam.status === 'Completed' ? "bg-emerald-100 text-emerald-600" :
                                exam.status === 'Pending Technician' ? "bg-amber-100 text-amber-600" :
                                "bg-slate-100 text-slate-500"
                              )}>
                                {exam.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="text-slate-300 hover:text-primary transition-colors">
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

            {activeTab === 'schedule' && (
              <motion.div
                key="schedule"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {[
                  { name: 'MRI Suite A (3.0T)', status: 'In Use', patient: 'Elena Rodriguez', next: '11:30 AM', load: 85 },
                  { name: 'CT Scanner 01', status: 'Available', patient: '-', next: '11:00 AM', load: 40 },
                  { name: 'X-Ray Room 04', status: 'Maintenance', patient: '-', next: 'Tomorrow', load: 0 },
                  { name: 'Ultrasound Unit 2', status: 'In Use', patient: 'Amara Okafor', next: '11:15 AM', load: 90 },
                ].map((mod, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className={cn(
                        "p-3 rounded-2xl",
                        mod.status === 'In Use' ? "bg-blue-50 text-blue-600" :
                        mod.status === 'Available' ? "bg-emerald-50 text-emerald-600" :
                        "bg-slate-50 text-slate-400"
                      )}>
                        <Activity size={24} />
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                        mod.status === 'In Use' ? "bg-blue-100 text-blue-600" :
                        mod.status === 'Available' ? "bg-emerald-100 text-emerald-600" :
                        "bg-slate-100 text-slate-500"
                      )}>
                        {mod.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-lg mb-1">{mod.name}</h4>
                    <div className="space-y-3 mt-6">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-bold uppercase tracking-widest">Current Patient</span>
                        <span className="text-slate-900 font-bold">{mod.patient}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-bold uppercase tracking-widest">Next Appt</span>
                        <span className="text-slate-900 font-bold">{mod.next}</span>
                      </div>
                      <div className="pt-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Daily Load</span>
                          <span className="text-[10px] font-bold text-slate-900">{mod.load}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className={cn(
                            "h-full transition-all duration-500",
                            mod.load > 80 ? "bg-red-500" : "bg-primary"
                          )} style={{ width: `${mod.load}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-8 group cursor-pointer hover:border-primary/40 transition-all">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shadow-sm mb-3">
                    <Plus size={24} />
                  </div>
                  <span className="text-sm font-bold text-slate-400 group-hover:text-primary transition-colors">Add Modality</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
