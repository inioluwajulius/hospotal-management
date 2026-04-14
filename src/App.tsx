import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Patients } from './components/Patients';
import { Appointments } from './components/Appointments';
import { MedicalRecords } from './components/MedicalRecords';
import { Laboratory } from './components/Laboratory';
import { Pharmacy } from './components/Pharmacy';
import { Radiology } from './components/Radiology';
import { Billing } from './components/Billing';
import { AuditLogs } from './components/AuditLogs';
import { Settings } from './components/Settings';
import { Footer } from './components/Footer';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { AdminSetup } from './components/AdminSetup';
import { User } from './types';
import { api } from './services/api';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, Info } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin-setup'>('login');

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await api.getMe();
        setUser(userData);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogin = async (email: string, password: string) => {
    // Mock login logic
    return new Promise<void>((resolve, reject) => {
      setTimeout(async () => {
        try {
          // In a real app, we'd send credentials to the server
          // For now, we just fetch the mock user
          const userData = await api.getMe();
          setUser(userData);
          showNotification('Welcome back, ' + userData.name, 'success');
          resolve();
        } catch (error) {
          reject(new Error('Invalid email or password'));
        }
      }, 1500);
    });
  };

  const handleRegister = async (data: any) => {
    // Mock register logic
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const newUser: User = {
          id: Math.random().toString(36).substr(2, 9),
          name: data.name,
          email: data.email,
          role: data.role,
          staffId: 'STAFF' + Math.floor(Math.random() * 1000),
          department: data.department,
          phone: data.phone
        };
        setUser(newUser);
        showNotification('Account created successfully!', 'success');
        resolve();
      }, 1500);
    });
  };

  const handleLogout = () => {
    setUser(null);
    setAuthMode('login');
    showNotification('Logged out successfully', 'info');
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (!user) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <h3 className="text-xl font-bold text-slate-900">Session Expired</h3>
          <p className="text-sm mt-2">Please refresh the page to log in again.</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} setActiveTab={setActiveTab} />;
      case 'patients':
        return <Patients setActiveTab={setActiveTab} showNotification={showNotification} />;
      case 'appointments':
        return <Appointments showNotification={showNotification} />;
      case 'records':
        return <MedicalRecords showNotification={showNotification} />;
      case 'lab':
        return <Laboratory showNotification={showNotification} />;
      case 'pharmacy':
        return <Pharmacy showNotification={showNotification} />;
      case 'radiology':
        return <Radiology showNotification={showNotification} />;
      case 'billing':
        return <Billing showNotification={showNotification} />;
      case 'audit':
        return <AuditLogs showNotification={showNotification} />;
      case 'settings':
        return <Settings user={user} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">🚧</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">Module Under Construction</h3>
            <p className="text-sm mt-2">The {activeTab} module is currently being developed.</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    if (authMode === 'login') {
      return (
        <Login 
          onLogin={handleLogin} 
          onToggleRegister={() => setAuthMode('register')} 
          onToggleAdminSetup={() => setAuthMode('admin-setup')}
        />
      );
    } else if (authMode === 'register') {
      return (
        <Register 
          onRegister={handleRegister} 
          onToggleLogin={() => setAuthMode('login')} 
        />
      );
    } else {
      return (
        <AdminSetup 
          onRegister={handleRegister} 
          onCancel={() => setAuthMode('login')} 
        />
      );
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        role={user?.role || 'PATIENT'} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
      />
      
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <Header 
          user={user || { id: '', name: 'Guest', email: '', role: 'PATIENT' }} 
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        <main className="flex-1 overflow-y-auto relative flex flex-col">
          <div className="flex-1 p-4 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
          <Footer />
        </main>

        {/* Global Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: 50, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 50, x: '-50%' }}
              className={cn(
                "fixed bottom-8 left-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-3",
                notification.type === 'success' ? "bg-emerald-600 text-white" : "bg-slate-900 text-white"
              )}
            >
              {notification.type === 'success' ? <CheckCircle size={18} /> : <Info size={18} />}
              {notification.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
