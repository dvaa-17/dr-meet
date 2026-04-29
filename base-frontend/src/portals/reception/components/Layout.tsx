import React, { useState, useEffect } from 'react';
import {
  LogOut,
  BarChart3,
  ChevronLeft,
  Users,
  Calendar,
  History as HistoryIcon,
  Activity,
  Sparkles,
  ChevronDown,
  User
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import PortalFrame from '../../pre-examiner/components/PortalFrame';
import { useView } from '../../../contexts/ViewContext';
import { api } from '../../../shared/lib/api';

interface LayoutProps {
  children: React.ReactNode;
}

const ReceptionLayout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const { isFullScreen } = useView();

  useEffect(() => {
    const loadUser = () => {
      try {
        const u = JSON.parse(localStorage.getItem('dr_meet_user') || 'null');
        setCurrentUser(u);
      } catch {
        setCurrentUser(null);
      }
    };

    loadUser();
    window.addEventListener('user-profile-updated', loadUser);
    return () => window.removeEventListener('user-profile-updated', loadUser);
  }, []);

  const [analytics, setAnalytics] = useState({ booked: 0, checkedIn: 0 });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.getTodayAppointments();
        // Handle both direct array or object format safely
        const appointments = Array.isArray(res) ? res : (res && (res as any).appointments ? (res as any).appointments : []);
        
        const booked = appointments.length;
        const checkedIn = appointments.filter((a: any) => {
          const s = String(a.status || '').toLowerCase().trim().replace('-', '_');
          return ['checked_in', 'arrived', 'confirmed', 'processing', 'in_service', 'completed'].includes(s);
        }).length;
        
        setAnalytics({ booked, checkedIn });
      } catch (err) {
        console.error("Layout Analytics sync failed:", err);
      }
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 3000); // 3s real-time synchronization pulse
    return () => clearInterval(interval);
  }, []);

  // Live Stats for Reception desk metrics
  const stats = [
    {
      label: 'Total Booked',
      value: String(analytics.booked).padStart(2, '0'),
      icon: Calendar,
      color: '#3B82F6',
      bg: 'bg-blue-50',
      data: [18, 22, 20, 25, 24]
    },
    {
      label: 'Check-ins',
      value: String(analytics.checkedIn).padStart(2, '0'),
      icon: Users,
      color: '#10B981',
      bg: 'bg-green-50',
      data: [5, 12, 8, 10, 8]
    }
  ];

  const StatGraph: React.FC<{ data: number[], color: string }> = ({ data, color }) => (
    <div className="w-20 h-10">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data.map(v => ({ v }))}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={color}
            fillOpacity={0.1}
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <PortalFrame>
      <div className="flex-1 bg-white flex flex-col overflow-hidden relative">
        {/* Top Navigation */}
        <header className="px-6 py-4 flex items-center justify-between shrink-0 bg-white border-b border-gray-50 z-40">
          <div className="flex items-center gap-4">
            <img src="/common/drlogo.svg" alt="Doctor Meet" className="w-24 sm:w-32" />
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 sm:gap-4 pr-4 sm:pr-6 border-r border-gray-100">
              <button
                onClick={() => navigate('/reception/history')}
                className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary hover:bg-white transition-all group"
                title="Appointment History"
              >
                <HistoryIcon size={18} className="group-hover:rotate-[-45deg] transition-transform" />
              </button>

              <button
                onClick={() => navigate('/reception/predictions')}
                className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 hover:text-white hover:bg-blue-600 transition-all group"
                title="AI Predictions"
              >
                <Sparkles size={18} className="group-hover:scale-125 transition-transform" />
              </button>

              <button
                onClick={() => setIsSidebarOpen(true)}
                className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary hover:bg-white transition-all"
                title="Analytics"
              >
                <BarChart3 size={18} />
              </button>
            </div>

            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`flex items-center gap-3 p-1.5 pr-4 rounded-full transition-all duration-300 ${isProfileOpen ? 'bg-gray-100 shadow-inner' : 'bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-md'
                  }`}
              >
                <div className="w-8 h-8 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center relative overflow-hidden shrink-0">
                  {currentUser?.profile_pic ? (
                    <img
                      src={`${currentUser.profile_pic}${currentUser.profile_pic.includes('?') ? '&' : '?'}cache=${Date.now()}`}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-brand-primary">
                      {currentUser?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'R'}
                    </span>
                  )}
                  <div className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border-2 border-white rounded-full" />
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <p className="text-[10px] font-bold text-gray-900 leading-none">
                    {currentUser?.name || 'Reception'}
                  </p>
                  <p className="text-[8px] font-medium text-gray-400 mt-0.5 uppercase ">{currentUser?.designation || 'Receptionist'}</p>
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[120]"
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-[1.5rem] shadow-2xl py-2 z-[130] overflow-hidden"
                    >
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/reception/edit-profile');
                        }}
                        className="w-full px-5 py-3 hover:bg-gray-50 flex items-center gap-3 text-gray-600 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-all">
                          <User size={16} />
                        </div>
                        <span className="text-[10px] font-bold uppercase ">Edit Profile</span>
                      </button>

                      <div className="h-px bg-gray-50 mx-4 my-1" />

                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          localStorage.removeItem('dr_meet_token');
                          localStorage.removeItem('dr_meet_user');
                          window.location.href = '/reception/login';
                        }}
                        className="w-full px-5 py-3 hover:bg-red-50 flex items-center gap-3 text-red-500 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 group-hover:bg-red-500 group-hover:text-white transition-all">
                          <LogOut size={16} />
                        </div>
                        <span className="text-[10px] font-bold uppercase ">Logout</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Analytical Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="absolute inset-x-0 inset-y-0 bg-black/20 backdrop-blur-[2px] z-[100]"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 left-0 bottom-0 w-[85%] sm:w-[400px] bg-white z-[110] shadow-2xl p-6 sm:p-10 flex flex-col"
              >
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Desk Analytics</h2>
                    <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase  leading-none">Live Reception Data</p>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all">
                    <ChevronLeft size={20} />
                  </button>
                </div>

                <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pb-6">
                  {stats.map((stat, i) => (
                    <div key={i} className="p-5 bg-white rounded-3xl flex items-center justify-between border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center shadow-sm`}>
                          <stat.icon size={22} style={{ color: stat.color }} />
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-gray-400 mb-1.5 leading-none uppercase ">{stat.label}</p>
                          <h4 className="text-xl font-semibold text-gray-900 leading-none">{stat.value}</h4>
                        </div>
                      </div>
                      <StatGraph data={stat.data} color={stat.color} />
                    </div>
                  ))}

                </div>

                <div className="pt-6 border-t border-gray-100 flex flex-col gap-3">
                  <button className="w-full py-4 bg-gray-50 text-gray-400 rounded-2xl font-bold text-[10px] uppercase  hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
                    <Activity size={14} /> System Health: Operational
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Interface Layout */}
        <div className="flex-1 flex overflow-hidden bg-white">

          {/* Content Space */}
          <main className="flex-1 bg-white overflow-y-auto no-scrollbar relative p-6">
            <div className={`transition-all duration-500 ${isFullScreen ? 'max-w-[100%] mx-auto' : 'max-w-6xl mx-auto'}`}>
              {children}
            </div>
          </main>
        </div>

      </div>
    </PortalFrame>
  );
};

export default ReceptionLayout;
