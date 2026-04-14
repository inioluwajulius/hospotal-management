import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Activity, 
  TrendingUp, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  MoreVertical,
  Loader2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { cn } from '../lib/utils';
import { api } from '../services/api';
import { Patient, Appointment, Invoice, User } from '../types';
import { 
  Heart, 
  Droplets, 
  Thermometer, 
  Weight,
  FileText,
  ShieldCheck,
  CalendarDays,
  Stethoscope
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-xl", color)}>
        <Icon size={24} className="text-white" />
      </div>
      <button className="text-slate-400 hover:text-slate-600">
        <MoreVertical size={20} />
      </button>
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      <div className="flex items-center gap-1 mt-2">
        {trend === 'up' ? (
          <ArrowUpRight size={16} className="text-emerald-500" />
        ) : (
          <ArrowDownRight size={16} className="text-red-500" />
        )}
        <span className={cn("text-xs font-semibold", trend === 'up' ? "text-emerald-500" : "text-red-500")}>
          {trendValue}
        </span>
        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider ml-1">vs last month</span>
      </div>
    </div>
  </div>
);

export const Dashboard: React.FC<{ user: User; setActiveTab: (tab: string) => void }> = ({ user, setActiveTab }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [p, a, i] = await Promise.all([
          api.getPatients(),
          api.getAppointments(),
          api.getInvoices()
        ]);
        setPatients(p);
        setAppointments(a);
        setInvoices(i);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const upcomingAppointments = appointments
    .filter(a => a.status === 'Scheduled')
    .slice(0, 5);

  const chartData = [
    { name: 'Mon', patients: 45, appointments: 32 },
    { name: 'Tue', patients: 52, appointments: 40 },
    { name: 'Wed', patients: 48, appointments: 35 },
    { name: 'Thu', patients: 61, appointments: 45 },
    { name: 'Fri', patients: 55, appointments: 38 },
    { name: 'Sat', patients: 30, appointments: 20 },
    { name: 'Sun', patients: 25, appointments: 15 },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading dashboard overview...</p>
      </div>
    );
  }

  // Patient Dashboard View
  if (user.role === 'PATIENT') {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Patient Portal</h2>
            <p className="text-slate-500 text-sm mt-1">Welcome back, {user.name}. Here's your health summary.</p>
          </div>
          <div className="hidden md:block">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Last Sync: Today, 08:45 AM</span>
          </div>
        </div>

        {/* Health Vitals */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-50 text-red-500 rounded-lg">
                <Heart size={20} />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Heart Rate</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">72</span>
              <span className="text-sm text-slate-400 font-medium">bpm</span>
            </div>
            <div className="mt-2 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded w-fit">NORMAL</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                <Droplets size={20} />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Blood Pressure</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">120/80</span>
              <span className="text-sm text-slate-400 font-medium">mmHg</span>
            </div>
            <div className="mt-2 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded w-fit">OPTIMAL</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
                <Thermometer size={20} />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Body Temp</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">98.6</span>
              <span className="text-sm text-slate-400 font-medium">°F</span>
            </div>
            <div className="mt-2 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded w-fit">STABLE</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
                <Weight size={20} />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Weight</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">165</span>
              <span className="text-sm text-slate-400 font-medium">lbs</span>
            </div>
            <div className="mt-2 text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded w-fit">NO CHANGE</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upcoming Appointments */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold text-slate-900">My Appointments</h3>
                <button 
                  onClick={() => setActiveTab('appointments')}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Book New Visit
                </button>
              </div>
              <div className="space-y-4">
                {appointments.filter(a => a.patientId === '1').length > 0 ? (
                  appointments.filter(a => a.patientId === '1').map((apt, i) => (
                    <div key={i} className="flex items-center gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/20 transition-all group">
                      <div className="w-14 h-14 bg-white rounded-xl flex flex-col items-center justify-center shadow-sm border border-slate-100 group-hover:bg-primary group-hover:text-white transition-all">
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">APR</span>
                        <span className="text-lg font-extrabold leading-none">10</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-slate-900">{apt.type}</h4>
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded text-[9px] font-bold uppercase tracking-wider">{apt.status}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Clock size={14} className="text-slate-400" />
                            {apt.time}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Stethoscope size={14} className="text-slate-400" />
                            {apt.doctorName}
                          </div>
                        </div>
                      </div>
                      <button className="p-2 text-slate-400 hover:text-primary hover:bg-white rounded-lg transition-all">
                        <ArrowUpRight size={20} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <CalendarDays className="mx-auto text-slate-300 mb-2" size={32} />
                    <p className="text-sm text-slate-400 font-medium">No upcoming appointments scheduled.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Medical Records */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-8">Recent Health Records</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'Annual Checkup Report', date: 'Mar 15, 2024', type: 'PDF', size: '1.2 MB' },
                  { title: 'Blood Work Results', date: 'Feb 28, 2024', type: 'PDF', size: '840 KB' },
                  { title: 'Cardiology Summary', date: 'Jan 12, 2024', type: 'PDF', size: '2.4 MB' },
                  { title: 'Vaccination Record', date: 'Dec 05, 2023', type: 'PDF', size: '450 KB' },
                ].map((doc, i) => (
                  <div key={i} className="p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-4 group">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all">
                      <FileText size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{doc.title}</h4>
                      <p className="text-[10px] text-slate-400 font-medium">{doc.date} • {doc.size}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-900/20 relative overflow-hidden">
              <div className="relative z-10">
                <ShieldCheck className="text-emerald-400 mb-4" size={32} />
                <h3 className="text-xl font-bold mb-2">Health Insurance</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">Your BlueCross PPO plan is active and up to date.</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Deductible</span>
                    <span className="font-bold">$1,200 / $2,500</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="w-[48%] h-full bg-emerald-500"></div>
                  </div>
                </div>
              </div>
              <Activity className="absolute -right-8 -bottom-8 text-white/5 w-40 h-40" />
            </div>

            <div className="bg-primary/5 border border-primary/10 p-6 rounded-3xl">
              <h4 className="text-sm font-bold text-primary mb-3">Health Tip of the Day</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Drinking at least 8 glasses of water a day can significantly improve your energy levels and skin health.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {user.role === 'ADMIN' ? 'Hospital Administration' : 'Clinical Dashboard'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {user.role === 'ADMIN' 
              ? "Welcome back, Admin. Here's the hospital performance overview." 
              : `Welcome back, ${user.name}. You have ${upcomingAppointments.length} appointments today.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Patients" 
          value={patients.length.toLocaleString()} 
          icon={Users} 
          trend="up" 
          trendValue="+12.5%" 
          color="bg-blue-500"
        />
        <StatCard 
          title="Appointments" 
          value={appointments.length.toLocaleString()} 
          icon={Calendar} 
          trend="up" 
          trendValue="+8.2%" 
          color="bg-primary"
        />
        <StatCard 
          title="Surgeries" 
          value="12" 
          icon={Activity} 
          trend="down" 
          trendValue="-2.4%" 
          color="bg-purple-500"
        />
        <StatCard 
          title="Total Revenue" 
          value={`$${totalRevenue.toLocaleString()}`} 
          icon={TrendingUp} 
          trend="up" 
          trendValue="+15.3%" 
          color="bg-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-slate-900">Patient Statistics</h3>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">Weekly activity report</p>
            </div>
            <select className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '12px', 
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="patients" 
                  stroke="#14b8a6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPatients)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">Upcoming Appointments</h3>
          <div className="space-y-6">
            {upcomingAppointments.length > 0 ? upcomingAppointments.map((appointment, i) => (
              <div key={i} className="flex items-center gap-4 group cursor-pointer">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex flex-col items-center justify-center border border-slate-100 group-hover:bg-primary/5 group-hover:border-primary/20 transition-colors">
                  <Clock size={16} className="text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">{appointment.patientName}</p>
                  <p className="text-xs text-slate-500 font-medium">{appointment.time}</p>
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  appointment.type === 'Surgery' ? 'bg-purple-100 text-purple-600' :
                  appointment.type === 'Emergency' ? 'bg-red-100 text-red-600' :
                  appointment.type === 'Follow-up' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-blue-100 text-blue-600'
                )}>
                  {appointment.type}
                </span>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-sm text-slate-400">No upcoming appointments</p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setActiveTab('appointments')}
            className="w-full mt-8 py-3 bg-slate-50 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-100 transition-colors"
          >
            View All Appointments
          </button>
        </div>
      </div>
    </div>
  );
};
