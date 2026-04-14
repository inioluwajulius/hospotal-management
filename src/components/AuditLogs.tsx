import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Search, 
  Filter, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  User, 
  Monitor, 
  Globe, 
  Lock,
  Loader2,
  ChevronRight,
  Download,
  Calendar,
  Activity,
  MoreHorizontal
} from 'lucide-react';
import { AuditLog } from '../types';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const AuditLogs: React.FC<{ showNotification?: (msg: string, type?: 'success' | 'info') => void }> = ({ showNotification }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'security' | 'access'>('all');

  const handleExport = () => {
    if (showNotification) {
      showNotification('Exporting system audit logs...', 'info');
      setTimeout(() => {
        showNotification('Logs exported successfully!', 'success');
      }, 2000);
    }
  };

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await api.getAuditLogs();
        setLogs(data);
      } catch (error) {
        console.error('Error fetching audit logs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.module.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading system audit trail...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Audit & Security Logs</h1>
          <p className="text-slate-500 mt-1 font-medium">Monitor administrative actions, data access, and security-critical events.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="bg-slate-100 text-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Download size={18} />
            Export Logs
          </button>
          <button className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
            <Shield size={18} />
            Security Audit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-lg font-bold mb-4 text-slate-900">Audit Filters</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Action Type</label>
                <div className="space-y-3">
                  {['Create', 'Update', 'Delete', 'Login', 'Export'].map((action) => (
                    <label key={action} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" defaultChecked={action === 'Update'} />
                      <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">{action}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Module</label>
                <div className="space-y-3">
                  {['Patients', 'Records', 'Billing', 'Laboratory', 'Pharmacy'].map((mod) => (
                    <label key={mod} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" className="w-4 h-4 rounded text-primary border-slate-300 focus:ring-primary" defaultChecked />
                      <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">{mod}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-2 bg-emerald-500 text-white rounded-lg">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-emerald-900">Security Health</h4>
                <p className="text-[10px] text-emerald-600 font-bold uppercase">All Systems Normal</p>
              </div>
            </div>
            <p className="text-xs text-emerald-700 font-medium">No unauthorized access attempts detected in the last 24 hours.</p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl inline-flex gap-1">
            <button 
              onClick={() => setActiveTab('all')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'all' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              All Logs
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'security' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Security Alerts
            </button>
            <button 
              onClick={() => setActiveTab('access')}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                activeTab === 'access' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Access History
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'all' && (
              <motion.div
                key="all"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Security Event Timeline */}
                <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-lg font-bold text-slate-900">Security Event Timeline</h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                      <Calendar size={14} />
                      Last 24 Hours
                    </div>
                  </div>
                  <div className="flex items-end gap-1 h-32">
                    {Array.from({ length: 24 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "flex-1 rounded-t-sm transition-all hover:bg-primary/40",
                          i % 4 === 0 ? "bg-primary/20 h-16" : 
                          i % 7 === 0 ? "bg-primary/60 h-24" : "bg-primary/10 h-12"
                        )}
                        title={`${i}:00 - ${Math.floor(Math.random() * 50)} events`}
                      ></div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>12:00 AM</span>
                    <span>12:00 PM</span>
                    <span>11:59 PM</span>
                  </div>
                </section>

                {/* Audit Table */}
                <section className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                  <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
                        placeholder="Search logs by action, user, or module..." 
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
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Timestamp</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">User</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Action</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Module</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">IP Address</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="text-xs font-bold text-slate-900">{log.timestamp.split('T')[0]}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{log.timestamp.split('T')[1].split('.')[0]}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                  <User size={14} />
                                </div>
                                <span className="text-sm font-bold text-slate-900">{log.user}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                log.action.includes('Delete') ? "bg-red-100 text-red-600" :
                                log.action.includes('Create') ? "bg-emerald-100 text-emerald-600" :
                                log.action.includes('Login') ? "bg-blue-100 text-blue-600" :
                                "bg-slate-100 text-slate-500"
                              )}>
                                {log.action}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-slate-700">{log.module}</span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                                <Globe size={12} />
                                {log.ipAddress}
                              </div>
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
                </section>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {[
                  { title: 'Multiple Failed Login Attempts', user: 'Unknown', ip: '192.168.1.45', severity: 'High', time: '10 mins ago', details: '5 failed attempts detected for account admin@inimed.com' },
                  { title: 'Sensitive Data Export', user: 'Dr. Elena Rodriguez', ip: '10.0.0.12', severity: 'Medium', time: '2 hours ago', details: 'Patient medical records exported as PDF (124 records)' },
                  { title: 'New Administrative User Created', user: 'System Admin', ip: 'Localhost', severity: 'Low', time: 'Yesterday', details: 'User "pharmacy_manager" granted ADMIN privileges' },
                ].map((alert, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex gap-6 items-start">
                    <div className={cn(
                      "p-3 rounded-2xl shrink-0",
                      alert.severity === 'High' ? "bg-red-50 text-red-600" :
                      alert.severity === 'Medium' ? "bg-amber-50 text-amber-600" :
                      "bg-blue-50 text-blue-600"
                    )}>
                      <AlertCircle size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-900 text-lg">{alert.title}</h4>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                          alert.severity === 'High' ? "bg-red-100 text-red-600" :
                          alert.severity === 'Medium' ? "bg-amber-100 text-amber-600" :
                          "bg-blue-100 text-blue-600"
                        )}>
                          {alert.severity} Priority
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mb-4">{alert.details}</p>
                      <div className="flex items-center gap-6 pt-4 border-t border-slate-50">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">{alert.user}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Globe size={14} className="text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{alert.ip}</span>
                        </div>
                        <div className="flex items-center gap-2 ml-auto">
                          <Clock size={14} className="text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'access' && (
              <motion.div
                key="access"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {[
                  { user: 'Dr. Elena Rodriguez', role: 'DOCTOR', device: 'MacBook Pro', location: 'London, UK', status: 'Active Now' },
                  { user: 'Julianna Davis', role: 'NURSE', device: 'iPad Air', location: 'London, UK', status: 'Active 5m ago' },
                  { user: 'Marcus Thorne', role: 'ADMIN', device: 'Windows PC', location: 'Manchester, UK', status: 'Active 12m ago' },
                  { user: 'Elena Vance', role: 'DOCTOR', device: 'iPhone 15', location: 'London, UK', status: 'Active 45m ago' },
                ].map((session, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <User size={24} />
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                        session.status === 'Active Now' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                      )}>
                        {session.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-lg mb-1">{session.user}</h4>
                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-6">{session.role}</div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                        <Monitor size={14} className="text-slate-400" />
                        {session.device}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                        <Globe size={14} className="text-slate-400" />
                        {session.location}
                      </div>
                    </div>
                    <button className="w-full mt-6 py-2 bg-slate-50 text-slate-600 font-bold rounded-xl text-xs hover:bg-red-50 hover:text-red-600 transition-all border border-transparent hover:border-red-100">
                      Revoke Session
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
