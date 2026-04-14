import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Search, 
  Filter, 
  Plus, 
  Package, 
  AlertTriangle, 
  ShoppingCart,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Loader2,
  FileText,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Calendar,
  ChevronRight,
  X
} from 'lucide-react';
import { Drug } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Pharmacy: React.FC<{ showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ showNotification }) => {
  const [inventory, setInventory] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilters, setCategoryFilters] = useState<string[]>(['Tablet']);
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'inventory' | 'prescriptions' | 'dispensing'>('inventory');

  const handlePurchaseOrder = () => {
    if (showNotification) {
      showNotification('Initiating purchase order for low stock items...', 'info');
      setTimeout(() => {
        showNotification('Purchase order submitted successfully!', 'success');
      }, 2000);
    }
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Tablet' as Drug['category'],
    stock: 0,
    unit: 'Tablets',
    price: 0,
    manufacturer: '',
    expiryDate: '',
    batch: '',
    status: 'Stable' as Drug['status']
  });

  useEffect(() => {
    const fetchDrugs = async () => {
      try {
        const data = await api.getDrugs();
        setInventory(data);
      } catch (error) {
        console.error('Error fetching drugs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDrugs();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'stock' || name === 'price' ? Number(value) : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.manufacturer) return;

    setIsSubmitting(true);
    try {
      await api.createDrug(formData);
      setSuccess(true);
      if (showNotification) {
        showNotification('Drug added to inventory successfully!', 'success');
      }
      
      const updatedInventory = await api.getDrugs();
      setInventory(updatedInventory);

      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess(false);
        setFormData({
          name: '',
          category: 'Tablet',
          stock: 0,
          unit: 'Tablets',
          price: 0,
          manufacturer: '',
          expiryDate: '',
          batch: '',
          status: 'Stable'
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to add medication:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilters.length === 0 || categoryFilters.includes(item.category);
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const lowStockCount = inventory.filter(item => item.status === 'Low Stock').length;
  const outOfStockCount = inventory.filter(item => item.status === 'Out of Stock').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading pharmacy inventory...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pharmacy & Medication Management</h1>
          <p className="text-slate-500 mt-1 font-medium">Monitor drug inventory, verify prescriptions, and manage pharmaceutical dispensing.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePurchaseOrder}
            className="bg-slate-100 text-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <ShoppingCart size={18} />
            Purchase Order
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <Plus size={18} />
            Add Medication
          </button>
        </div>
      </div>

      {/* Add Medication Modal */}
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
                    <h3 className="text-2xl font-bold text-slate-900">Medication Added</h3>
                    <p className="text-slate-500 mt-2">The drug has been successfully added to the pharmacy inventory.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Add New Medication</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Register a new drug in the system</p>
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
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Drug Name</label>
                          <input 
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="e.g. Amoxicillin"
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Manufacturer</label>
                          <input 
                            type="text"
                            name="manufacturer"
                            value={formData.manufacturer}
                            onChange={handleInputChange}
                            placeholder="e.g. Pfizer"
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Category</label>
                          <select 
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          >
                            <option value="Tablet">Tablet</option>
                            <option value="Syrup">Syrup</option>
                            <option value="Injection">Injection</option>
                            <option value="Ointment">Ointment</option>
                            <option value="Inhaler">Inhaler</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Unit</label>
                          <input 
                            type="text"
                            name="unit"
                            value={formData.unit}
                            onChange={handleInputChange}
                            placeholder="e.g. Tablets, ml"
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Stock Level</label>
                          <input 
                            type="number"
                            name="stock"
                            value={formData.stock}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Unit Price ($)</label>
                          <input 
                            type="number"
                            step="0.01"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Batch Number</label>
                          <input 
                            type="text"
                            name="batch"
                            value={formData.batch}
                            onChange={handleInputChange}
                            placeholder="e.g. B-2024-001"
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Expiry Date</label>
                          <input 
                            type="text"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleInputChange}
                            placeholder="e.g. Dec 2025"
                            className="w-full bg-slate-50 border-transparent rounded-xl p-3 text-sm transition-all outline-none focus:ring-primary/20 focus:bg-white border"
                          />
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
                            <Pill size={20} />
                            Add to Inventory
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
            <h3 className="text-lg font-bold mb-4 text-slate-900">Inventory Filters</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Category</label>
                <div className="space-y-3">
                  {['Tablet', 'Syrup', 'Injection', 'Ointment', 'Inhaler'].map((cat) => (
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
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Stock Status</label>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Stable', 'Low Stock', 'Out of Stock'].map((status) => (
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

          {/* Quick Stats */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Package size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">Total SKUs</div>
                  <div className="text-xl font-bold text-slate-900">{inventory.length}</div>
                </div>
              </div>
              <ArrowUpRight size={20} className="text-emerald-500" />
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">Low Stock</div>
                  <div className="text-xl font-bold text-slate-900">{lowStockCount}</div>
                </div>
              </div>
              <ArrowDownRight size={20} className="text-red-500" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button 
              onClick={() => setActiveTab('inventory')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'inventory' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Inventory
            </button>
            <button 
              onClick={() => setActiveTab('prescriptions')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'prescriptions' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Prescriptions
            </button>
            <button 
              onClick={() => setActiveTab('dispensing')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'dispensing' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Dispensing
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'inventory' && (
              <motion.div
                key="inventory"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                  <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
                        placeholder="Search by drug name, batch, or manufacturer..." 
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
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Medication</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Batch & Expiry</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock Level</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit Price</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredInventory.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
                                  <Pill size={20} />
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-slate-900">{item.name}</div>
                                  <div className="text-[10px] text-slate-400 font-medium">{item.manufacturer}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-xs font-bold text-slate-700">{item.batch || 'N/A'}</div>
                              <div className={cn(
                                "text-[10px] font-bold",
                                item.expiryDate === 'EXPIRED' ? "text-red-500" : "text-slate-400"
                              )}>
                                Exp: {item.expiryDate}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-bold text-slate-900">{item.stock}</div>
                              <div className="text-[10px] text-slate-400 font-medium uppercase">{item.unit}</div>
                            </td>
                            <td className="px-6 py-4 text-sm font-bold text-primary">${item.price.toFixed(2)}</td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                                item.status === 'Stable' ? "bg-emerald-100 text-emerald-600" :
                                item.status === 'Low Stock' ? "bg-amber-100 text-amber-600" :
                                item.status === 'Expired' ? "bg-red-100 text-red-600" :
                                "bg-slate-100 text-slate-500"
                              )}>
                                {item.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="text-slate-300 hover:text-primary transition-colors">
                                <Plus size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'prescriptions' && (
              <motion.div
                key="prescriptions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {[
                  { patient: 'Sarah J. Miller', id: 'PR-99201', doctor: 'Dr. Elena Rodriguez', date: 'Today, 10:45 AM', drugs: ['Amoxicillin 500mg', 'Paracetamol 500mg'], status: 'Pending Verification' },
                  { patient: 'Julianna Davis', id: 'PR-99202', doctor: 'Dr. Marcus Thorne', date: 'Today, 09:30 AM', drugs: ['Lisinopril 10mg'], status: 'Verified' },
                  { patient: 'Robert Kim', id: 'PR-99203', doctor: 'Dr. Elena Vance', date: 'Yesterday', drugs: ['Metformin 500mg', 'Atorvastatin 20mg'], status: 'Dispensed' },
                ].map((presc, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{presc.patient}</h4>
                          <span className="text-[10px] text-slate-400 font-bold uppercase">ID: {presc.id}</span>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                        presc.status === 'Verified' ? "bg-blue-100 text-blue-600" :
                        presc.status === 'Dispensed' ? "bg-emerald-100 text-emerald-600" :
                        "bg-amber-100 text-amber-600"
                      )}>
                        {presc.status}
                      </span>
                    </div>
                    <div className="space-y-3 mb-6">
                      {presc.drugs.map((drug, j) => (
                        <div key={j} className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <CheckCircle2 size={14} className="text-primary" />
                          {drug}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                      <div className="text-[10px] text-slate-400">
                        <div className="font-bold text-slate-900">{presc.doctor}</div>
                        <div>{presc.date}</div>
                      </div>
                      <button className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                        Review Prescription
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'dispensing' && (
              <motion.div
                key="dispensing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
              >
                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                      <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Dispensing Verification</h2>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Scan prescription barcode or enter ID to begin dispensing workflow.</p>
                  </div>

                  <div className="relative">
                    <input 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 text-lg font-bold text-slate-900 focus:border-primary/30 focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                      placeholder="Enter Prescription ID (e.g. PR-99201)" 
                      type="text" 
                    />
                    <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary text-white p-3 rounded-xl shadow-lg shadow-primary/20">
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Pending', count: 12, icon: Clock, color: 'text-amber-500' },
                      { label: 'In Transit', count: 4, icon: Truck, color: 'text-blue-500' },
                      { label: 'Completed', count: 85, icon: CheckCircle2, color: 'text-emerald-500' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                        <stat.icon size={20} className={cn("mx-auto mb-2", stat.color)} />
                        <div className="text-xl font-bold text-slate-900">{stat.count}</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase">{stat.label}</div>
                      </div>
                    ))}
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
