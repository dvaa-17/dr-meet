import React, { useEffect, useState } from 'react';
import {
  LogOut,
  ChevronLeft,
  Users,
  Clock,
  Calendar,
  Activity,
  Stethoscope,
  ClipboardList,
  FileText,
  UserCheck,
  Settings,
  Sparkles,
  ChevronDown,
  User
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import PortalFrame from '../../pre-examiner/components/PortalFrame';

interface LayoutProps {
  children: React.ReactNode;
}

const DoctorLayout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const isFullScreen = true;

  useEffect(() => {
    const fetchUser = () => {
      try {
        const storedUser = localStorage.getItem('dr_meet_user');
        setCurrentUser(storedUser ? JSON.parse(storedUser) : null);
      } catch {
        setCurrentUser(null);
      }
    };

    fetchUser();
    window.addEventListener('user-profile-updated', fetchUser);
    return () => window.removeEventListener('user-profile-updated', fetchUser);
  }, []);

  // Mock Stats for Doctor
  const stats = [
    {
      label: 'Consultations',
      value: '18',
      icon: Stethoscope,
      color: '#2563EB',
      bg: 'bg-blue-50',
      data: [12, 15, 14, 20, 18]
    },
    {
      label: 'Patient Wait',
      value: '14m',
      icon: Clock,
      color: '#7C3AED',
      bg: 'bg-purple-50',
      data: [10, 18, 15, 12, 14]
    },
    {
      label: 'Emergencies',
      value: '02',
      icon: Activity,
      color: '#DC2626',
      bg: 'bg-red-50',
      data: [1, 0, 3, 1, 2]
    },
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
      <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
        {/* Top Professional Navigation */}
        <header className="px-8 py-4 h-20 flex items-center justify-between border-b border-gray-100 bg-white shadow-sm shrink-0 z-30">
          <div className="flex items-center gap-6">
            <img src="/common/drlogo.svg" alt="Doctor Meet" className="w-32" />
            <div className="h-8 w-px bg-gray-100 hidden md:block" />
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => window.location.href = '/doctor/predictions'}
              className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 hover:text-white hover:bg-blue-600 transition-all group"
              title="AI Predictions"
            >
              <Sparkles size={18} className="group-hover:scale-125 transition-transform" />
            </button>

            <div className="relative">
              <div
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-4 cursor-pointer hover:bg-gray-50 p-1 rounded-2xl transition-all"
              >
                <div className="hidden sm:flex flex-col text-right">
                  <p className="text-xs font-bold text-gray-900 leading-none">{currentUser?.name || 'Doctor'}</p>
                  <p className="text-[9px] font-bold text-blue-600 mt-1 uppercase ">{currentUser?.specialization || 'Clinical Specialist'}</p>
                </div>
                <div className="relative">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 border-2 border-white shadow-lg shadow-blue-100 flex items-center justify-center overflow-hidden transition-all">
                    {currentUser?.profile_pic ? (
                      <img
                        src={currentUser.profile_pic}
                        alt="Doctor"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.name || 'Doctor'}`;
                        }}
                      />
                    ) : (
                      <img
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.name || 'Doctor'}`}
                        alt="Doctor"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100">
                    <ChevronDown size={10} className={`text-gray-400 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setIsProfileDropdownOpen(false)}
                      className="fixed inset-0 z-40"
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 bg-white rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-100 py-3 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-gray-50 mb-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase  leading-none">Account Presence</p>
                      </div>

                      <button
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          window.location.href = '/doctor/profile';
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-medium"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                          <User size={16} />
                        </div>
                        Edit Profile
                      </button>

                      <button
                        onClick={() => {
                          localStorage.removeItem('dr_meet_token');
                          localStorage.removeItem('dr_meet_user');
                          localStorage.removeItem('dr_meet_workstation_status');
                          window.location.href = '/doctor/login';
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 text-red-500 hover:bg-red-50 transition-all text-sm font-medium border-t border-gray-50 mt-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center.o justify-center text-red-500">
                          <LogOut size={16} />
                        </div>
                        Log Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Analytics & Tools Sidebar */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="absolute inset-x-0 inset-y-0 bg-black/40 backdrop-blur-[4px] z-[100]"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 left-0 bottom-0 w-[400px] bg-white z-[110] shadow-2xl p-10 flex flex-col"
              >
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Clinical Dashboard</h2>
                    <p className="text-[10px] font-bold text-blue-600 mt-1 uppercase  leading-none">OPD Analytics Sync</p>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all">
                    <ChevronLeft size={20} />
                  </button>
                </div>

                <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pb-6">
                  {stats.map((stat, i) => (
                    <div key={i} className="p-6 bg-white rounded-[2rem] flex items-center justify-between border border-gray-100 shadow-[0_4px_30px_rgba(37,99,235,0.03)]">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center shadow-sm`}>
                          <stat.icon size={26} style={{ color: stat.color }} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 mb-2 leading-none uppercase ">{stat.label}</p>
                          <h4 className="text-2xl font-bold text-gray-900 leading-none">{stat.value}</h4>
                        </div>
                      </div>
                      <StatGraph data={stat.data} color={stat.color} />
                    </div>
                  ))}

                  <div className="pt-8 space-y-6">
                    <p className="text-[10px] font-bold text-gray-400 uppercase  px-2 leading-none">Diagnostic Center</p>

                    <button className="w-full p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[2rem] flex items-center justify-between group overflow-hidden relative">
                      <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                      <div className="flex items-center gap-4 relative z-10">
                        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                          <Activity size={20} />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold">Vital Monitor</p>
                          <p className="text-[10px] text-white/70">Connect smart diagnostics</p>
                        </div>
                      </div>
                      <ChevronLeft size={20} className="rotate-180 opacity-60" />
                    </button>

                    <div className="grid grid-cols-2 gap-4">
                      <button className="p-4 bg-gray-50 border border-gray-100 rounded-[1.5rem] flex flex-col items-center gap-3 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 transition-all group">
                        <FileText size={20} className="text-blue-600" />
                        <span className="text-[10px] font-bold uppercase text-gray-900">Lab Results</span>
                      </button>
                      <button className="p-4 bg-gray-50 border border-gray-100 rounded-[1.5rem] flex flex-col items-center gap-3 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 transition-all">
                        <UserCheck size={20} className="text-green-600" />
                        <span className="text-[10px] font-bold uppercase text-gray-900">Nurse Notes</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100 flex flex-col gap-4">
                  <button className="w-full py-4 bg-gray-50 text-gray-500 rounded-2xl font-bold text-[10px] uppercase  hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
                    <Settings size={14} /> Room Configuration
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Doctor Bottom Tab Bar (Mobile/Tablet Style) */}
        {!isSidebarOpen && (
          <div className="fixed bottom-0 inset-x-0 h-20 bg-white/80 backdrop-blur-xl border-t border-gray-100 flex items-center justify-around px-6 z-40 lg:hidden focus:outline-none">
            <button
              onClick={() => window.location.href = '/doctor'}
              className="flex flex-col items-center gap-1.5 text-blue-600"
            >
              <Stethoscope size={22} strokeWidth={2.5} />
              <span className="text-[9px] font-bold uppercase ">Queue</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 text-gray-400">
              <Calendar size={22} />
              <span className="text-[9px] font-bold uppercase ">Appointments</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 text-gray-400">
              <Users size={22} />
              <span className="text-[9px] font-bold uppercase ">Patients</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 text-gray-400">
              <ClipboardList size={22} />
              <span className="text-[9px] font-bold uppercase ">Reports</span>
            </button>
            <button
              onClick={() => window.location.href = '/doctor/predictions'}
              className="flex flex-col items-center gap-1.5 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Sparkles size={22} />
              <span className="text-[9px] font-bold uppercase ">AI</span>
            </button>
          </div>
        )}

        {/* Main Interface Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Content Space */}
          <main className="flex-1 overflow-y-auto no-scrollbar bg-slate-50 relative pb-20 lg:pb-0 transition-all duration-500">
            <div className={`transition-all duration-500 ${isFullScreen ? 'p-0 max-w-full' : 'max-w-6xl mx-auto'}`}>
              {children}
            </div>
          </main>
        </div>
      </div>
    </PortalFrame>
  );
};

export default DoctorLayout;
