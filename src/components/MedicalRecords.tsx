import React, { useState, useEffect } from 'react';
import { 
  FileDown, 
  Plus, 
  Search, 
  ChevronRight, 
  Lock, 
  Paperclip, 
  CloudUpload, 
  Info,
  Loader2,
  FileEdit,
  CheckCircle2
} from 'lucide-react';
import { MedicalRecord, Patient } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const MedicalRecords: React.FC<{ showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ showNotification }) => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recordSuccess, setRecordSuccess] = useState(false);

  const formRef = React.useRef<HTMLFormElement>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstInput = formRef.current?.querySelector('input');
    if (firstInput) (firstInput as HTMLInputElement).focus();
  };

  const handleExport = () => {
    if (showNotification) {
      showNotification('Generating medical history PDF...', 'info');
      setTimeout(() => {
        showNotification('PDF exported successfully!', 'success');
      }, 2000);
    }
  };

  const [formData, setFormData] = useState({
    patientId: '1', // Defaulting to Sarah for demo
    patientName: 'Sarah J. Miller',
    diagnosis: '',
    treatment: '',
    notes: '',
    chiefComplaint: '',
    type: 'General' as MedicalRecord['type'],
    doctorId: '1',
    doctorName: 'Dr. Julius Ini',
    doctorSpecialization: 'Chief Medical Officer'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recordsData, patientsData] = await Promise.all([
          api.getRecords(),
          api.getPatients()
        ]);
        setRecords(recordsData);
        setPatients(patientsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
    if (!formData.diagnosis || !formData.treatment) return;

    setIsSubmitting(true);
    try {
      await api.createRecord(formData);
      setRecordSuccess(true);
      if (showNotification) {
        showNotification('Medical record committed successfully!', 'success');
      }
      
      const updatedRecords = await api.getRecords();
      setRecords(updatedRecords);

      setTimeout(() => {
        setRecordSuccess(false);
        setFormData({
          patientId: '1',
          patientName: 'Sarah J. Miller',
          diagnosis: '',
          treatment: '',
          notes: '',
          chiefComplaint: '',
          type: 'General',
          doctorId: '1',
          doctorName: 'Dr. Julius Ini',
          doctorSpecialization: 'Chief Medical Officer'
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to create record:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRecords = records.filter(record => 
    record.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.patientName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading clinical history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">
            <span>Patients</span>
            <ChevronRight size={10} />
            <span>Sarah J. Miller</span>
            <ChevronRight size={10} />
            <span className="text-primary">Clinical History</span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Medical Records</h1>
          <p className="text-slate-500 mt-2 font-medium">Comprehensive chronological encounter logs for <span className="text-primary font-bold">#PAT-88022-SM</span></p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-primary font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-colors"
          >
            <FileDown size={18} />
            Export PDF
          </button>
          <button 
            onClick={scrollToForm}
            className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <FileEdit size={18} />
            Add Record
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Column: Chronological Timeline */}
        <div className="col-span-12 lg:col-span-8">
          <div className="relative pl-10 space-y-12 before:content-[''] before:absolute before:left-[1.25rem] before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-primary/20 before:via-primary/20 before:to-transparent">
            <AnimatePresence mode="popLayout">
              {filteredRecords.map((record, index) => (
                <motion.div 
                  key={record.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative group"
                >
                  <div className={cn(
                    "absolute -left-[1.85rem] top-0 h-6 w-6 rounded-full border-4 border-white z-10 shadow-sm transition-colors",
                    index === 0 ? "bg-primary" : "bg-slate-300 group-hover:bg-primary"
                  )}></div>
                  
                  <div className={cn(
                    "bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow",
                    index !== 0 && "opacity-80 hover:opacity-100"
                  )}>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className={cn(
                          "text-[10px] font-bold mb-1 uppercase tracking-wider",
                          index === 0 ? "text-primary" : "text-slate-400"
                        )}>
                          Encounter • {record.type || 'General'}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">{record.diagnosis}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">{record.date}</div>
                        <div className="text-xs text-slate-400">{record.time || '00:00 AM'}</div>
                      </div>
                    </div>

                    {record.chiefComplaint && (
                      <div className="bg-slate-50 p-4 rounded-xl mb-4">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Chief Complaint</label>
                        <p className="text-sm font-semibold text-slate-600 italic">"{record.chiefComplaint}"</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8">
                      <div className="bg-slate-50 p-4 rounded-xl">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Diagnosis</label>
                        <p className="text-sm font-semibold text-slate-900">{record.diagnosis}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Treatment</label>
                        <p className="text-sm font-semibold text-slate-900">{record.treatment}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="border-l-2 border-primary/20 pl-4 py-1">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-2">Clinical Notes</label>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {record.notes}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-50">
                      <div className="flex items-center gap-3">
                        <img 
                          src={record.doctorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(record.doctorName || 'Doctor')}&background=0D9488&color=fff`} 
                          alt="Physician" 
                          className="h-8 w-8 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900">{record.doctorName || 'Dr. Unknown'}</div>
                          <div className="text-[10px] text-slate-400">{record.doctorSpecialization || 'Physician'}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {record.isImmutable && (
                          <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-bold text-primary flex items-center gap-1">
                            <Lock size={12} fill="currentColor" />
                            IMMUTABLE RECORD
                          </span>
                        )}
                        <button className="text-xs font-bold text-primary hover:underline">View Detail</button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Form & Summary */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          {/* Add Record Form */}
          <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 relative overflow-hidden border border-slate-100">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <FileEdit size={64} className="text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-6 text-slate-900">New Encounter</h2>
            
            {recordSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center space-y-4"
              >
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <p className="font-bold text-slate-900">Record Committed Successfully</p>
              </motion.div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Patient</label>
                  <select 
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20 appearance-none"
                  >
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Primary Symptoms</label>
                  <input 
                    name="chiefComplaint"
                    value={formData.chiefComplaint}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20" 
                    placeholder="e.g. Migraine, hypertension" 
                    type="text"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Diagnosis</label>
                  <input 
                    name="diagnosis"
                    value={formData.diagnosis}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20" 
                    placeholder="Enter diagnosis..." 
                    type="text"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Treatment Plan</label>
                  <textarea 
                    name="treatment"
                    value={formData.treatment}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20" 
                    placeholder="Medications, lifestyle changes, follow-ups..." 
                    rows={3}
                  ></textarea>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Clinical Notes</label>
                  <textarea 
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary/20" 
                    placeholder="Detailed observations and findings..." 
                    rows={5}
                  ></textarea>
                </div>
                <div className="pt-2">
                  <button 
                    className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 hover:translate-y-[-2px] active:scale-95 transition-all disabled:opacity-70" 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CloudUpload size={18} />
                    )}
                    Commit Record
                  </button>
                  <p className="text-[10px] text-center text-slate-400 mt-4 font-medium italic">
                    By committing, you certify these notes are accurate and final under HIPPA guidelines.
                  </p>
                </div>
              </form>
            )}
          </section>

          {/* Patient Summary Card */}
          <section className="bg-slate-50 p-8 rounded-3xl space-y-6">
            <div className="flex items-center gap-4">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8EOn1txiQPE3aMcM_HxXXhrcl_reFSWteRQC-76LfNqFtmnripvhxxLqP_3Uyd2F70hZ8DOCz1fM_71XhqKHTOBvTT6Pq6DWw2te_c0MwasPapmH10quqm2_MGHmUTe0SWp8BOxqfBem4Ard58ojYAmwZzgWYCS8zclPX6007abENXsYUHDzEjiDiDabjBvLt1Ww47QsZvE8yVFuP6v1MO-7PWO216Kp8niP_Z8XpQcqk5heR_rnlqzvsHgeWZdxfnlCXcBw7rOI" 
                alt="Patient Profile" 
                className="h-14 w-14 rounded-2xl object-cover ring-4 ring-white shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div>
                <h4 className="font-bold text-lg leading-none text-slate-900">Sarah J. Miller</h4>
                <span className="text-xs text-slate-400 font-semibold tracking-tighter">DOB: 05/12/1963 (60y)</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Blood Type</label>
                <span className="text-lg font-bold text-red-600">O+</span>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Allergies</label>
                <span className="text-sm font-bold text-slate-900">Penicillin</span>
              </div>
            </div>
            <div className="bg-medical-50 p-4 rounded-2xl border border-medical-100">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-bold text-primary uppercase">Critical Info</label>
                <Info size={14} className="text-primary" />
              </div>
              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                Recent aortic valve replacement (Sep 2023). Requires careful monitoring of BP and sodium intake.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
