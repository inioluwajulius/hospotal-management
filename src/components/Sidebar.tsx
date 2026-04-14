import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  FlaskConical, 
  Pill, 
  Activity, 
  CreditCard, 
  Shield,
  Settings,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'LAB_TECHNICIAN', 'PHARMACIST', 'RADIOLOGIST', 'ACCOUNTANT'] },
  { id: 'patients', label: 'Patients', icon: Users, roles: ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
  { id: 'appointments', label: 'Appointments', icon: Calendar, roles: ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
  { id: 'records', label: 'Medical Records', icon: FileText, roles: ['ADMIN', 'DOCTOR', 'NURSE'] },
  { id: 'lab', label: 'Laboratory', icon: FlaskConical, roles: ['ADMIN', 'LAB_TECHNICIAN', 'DOCTOR'] },
  { id: 'pharmacy', label: 'Pharmacy', icon: Pill, roles: ['ADMIN', 'PHARMACIST', 'DOCTOR'] },
  { id: 'radiology', label: 'Radiology', icon: Activity, roles: ['ADMIN', 'RADIOLOGIST', 'DOCTOR'] },
  { id: 'billing', label: 'Billing', icon: CreditCard, roles: ['ADMIN', 'ACCOUNTANT', 'RECEPTIONIST'] },
  { id: 'audit', label: 'Audit Logs', icon: Shield, roles: ['ADMIN'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'LAB_TECHNICIAN', 'PHARMACIST', 'RADIOLOGIST', 'ACCOUNTANT', 'PATIENT'] },
];

export const Sidebar: React.FC<SidebarProps> = ({ role, activeTab, setActiveTab, isOpen, onClose, onLogout }) => {
  const filteredMenu = menuItems.filter(item => item.roles.includes(role));

  const SidebarContent = (
    <div className="w-64 h-full bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-slate-900">IniMed</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Hospital System</p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {filteredMenu.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onClose) onClose();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-white shadow-md shadow-primary/20" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-primary"
              )}
            >
              <Icon size={20} className={cn("transition-transform duration-200 group-hover:scale-110", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
              <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
              {isActive && <ChevronRight size={16} className="text-white/70" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
        >
          <LogOut size={20} className="text-slate-400 group-hover:text-red-600" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen sticky top-0 flex-shrink-0">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden shadow-2xl"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
