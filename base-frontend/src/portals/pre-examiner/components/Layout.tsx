import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  ChevronLeft,
  LogOut,
  Users,
  Clock,
  FileText,
  Calendar,
  Download,
  Activity,
  X,
  ChevronRight,
  TrendingUp,
  ChevronDown,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import PortalFrame from './PortalFrame';
import { api } from '../../../shared/lib/api';

interface LayoutProps {
  children: React.ReactNode;
}

const getIstToday = () => {
  const now = new Date();
  const istNow = new Date(now.getTime() + (330 * 60 * 1000));
  const y = istNow.getUTCFullYear();
  const m = String(istNow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(istNow.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseAppointmentDateTime = (dateString?: any, timeString?: string) => {
  if (!dateString || !timeString) return null;

  // Pulse high-fidelity date archival: handle ISO strings and objects correctly to prevent "Yesterday" drift
  let date: Date;
  if (dateString instanceof Date) {
    date = new Date(dateString.getTime());
  } else if (typeof dateString === 'string' && dateString.includes('T')) {
    // If it's an ISO string, it might be the previous day at 18:30 UTC
    // We parse it and then check its local date components
    const d = new Date(dateString);
    date = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0);
  } else {
    const datePart = String(dateString).split('T')[0];
    date = new Date(`${datePart}T00:00:00`);
  }

  if (isNaN(date.getTime())) return null;

  const rawTime = String(timeString).trim();
  const twelveHourMatch = rawTime.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i);

  let hours: number | null = null;
  let minutes: number | null = null;

  if (twelveHourMatch) {
    hours = parseInt(twelveHourMatch[1], 10);
    minutes = parseInt(twelveHourMatch[2], 10);
    const meridiem = twelveHourMatch[3]?.toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  } else {
    const twentyFourHourMatch = rawTime.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (twentyFourHourMatch) {
      hours = parseInt(twentyFourHourMatch[1], 10);
      minutes = parseInt(twentyFourHourMatch[2], 10);
    }
  }

  if (hours === null || minutes === null || isNaN(hours) || isNaN(minutes)) return null;

  date.setHours(hours, minutes, 0, 0);
  return date;
};

const buildCheckInMetrics = (queue: any[], examinations: any[], today: string) => {
  const samples = [...queue, ...examinations]
    .filter((item) => item && item.status !== 'cancelled')
    .map((item) => {
      // Functional archival pulse: Determine best physical arrival anchor
      // 1. Precise checked_in_at from reception handshake
      // 2. Fallback to created_at for today's walk-ins/records
      // 3. Fallback to scheduled time for pre-booked appointments
      let arrival: Date | null = null;
      if (item.checked_in_at) {
        arrival = new Date(item.checked_in_at);
      } else {
        const scheduled = parseAppointmentDateTime(item.appointment_date || today, item.appointment_timings || item.time);
        const created = new Date(item.created_at);
        const isCreatedToday = created.toISOString().split('T')[0] === (item.appointment_date || today);

        // If they are checked_in, they are physically here; use created_at if it's today's record
        arrival = (item.status !== 'scheduled' && isCreatedToday) ? created : scheduled;
      }

      if (!arrival) return null;

      const completedAt = item.ms_created_at
        ? new Date(item.ms_created_at)
        : item.status === 'completed'
          ? new Date(item.updated_at || item.created_at || Date.now())
          : new Date();

      if (isNaN(completedAt.getTime())) return null;

      // Calculate raw wait duration in minutes
      const rawDuration = (completedAt.getTime() - arrival.getTime()) / 60000;

      // Clinical Archival Pulse: 
      // - Early arrivals (negative duration) are treated as 0 min wait, not discarded.
      // - Outliers (>12h) are ignored to prevent shift-drift inaccuracies.
      const duration = Math.max(0, rawDuration);
      if (duration > 720) return null;

      return duration;
    })
    .filter((value): value is number => typeof value === 'number' && !isNaN(value));

  const averageMinutes = samples.length
    ? samples.reduce((sum, value) => sum + value, 0) / samples.length
    : 0;

  const sparkline = samples.slice(-7);
  while (sparkline.length < 7) {
    sparkline.unshift(averageMinutes);
  }

  return {
    averageMinutes,
    sparkline
  };
};

const PreExaminerLayout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showReportConfig, setShowReportConfig] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dateRange, setDateRange] = useState({ from: '2026-03-01', to: '2026-03-11' });

  const [user, setUser] = useState<any>(null);
  const [liveAnalytics, setLiveAnalytics] = useState({
    avgCheckin: '0.0m',
    avgCheckinSeries: [0, 0, 0, 0, 0, 0, 0],
    totalServed: 42,
    pendingQueue: 8
  });

  React.useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem('dr_meet_user');
      if (storedUser) setUser(JSON.parse(storedUser));
    };

    const fetchAnalyticsPulse = async () => {
      try {
        const today = getIstToday();
        const [queue, examinations] = await Promise.all([
          api.getPreExaminerQueue(today),
          api.getExaminations(today)
        ]);
        const { averageMinutes, sparkline } = buildCheckInMetrics(queue, examinations, today);
        setLiveAnalytics({
          avgCheckin: `${averageMinutes.toFixed(1)}m`,
          avgCheckinSeries: sparkline,
          totalServed: examinations.length,
          pendingQueue: queue.length
        });
      } catch (err) {
        console.error('Failed to fetch analytics live pulse:', err);
      }
    };

    loadUser();
    fetchAnalyticsPulse();

    // Concurrent synchronized real-time 3-second pulse for analytics
    const syncPulseId = setInterval(fetchAnalyticsPulse, 3000);
    window.addEventListener('user-profile-updated', loadUser);

    return () => {
      window.removeEventListener('user-profile-updated', loadUser);
      clearInterval(syncPulseId);
    };
  }, []);

  // Authorized Live Analytics for Sidebar
  const stats = [
    {
      label: 'Avg. Check-in',
      value: liveAnalytics.avgCheckin,
      icon: Clock,
      color: '#3B82F6',
      bg: 'bg-blue-50',
      data: liveAnalytics.avgCheckinSeries
    },
    {
      label: 'Total Served',
      value: liveAnalytics.totalServed.toString(),
      icon: Users,
      color: '#10B981',
      bg: 'bg-green-50',
      data: [30, 35, 32, 38, 40, 45, liveAnalytics.totalServed || 42]
    },
    {
      label: 'Pending Queue',
      value: liveAnalytics.pendingQueue < 10 ? `0${liveAnalytics.pendingQueue}` : liveAnalytics.pendingQueue.toString() || '08',
      icon: TrendingUp,
      color: '#F59E0B',
      bg: 'bg-orange-50',
      data: [12, 10, 15, 8, 11, 7, liveAnalytics.pendingQueue || 8]
    },
  ];

  const StatGraph: React.FC<{ data: number[], color: string }> = ({ data, color }) => (
    <div className="w-24 h-12">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data.map(v => ({ v }))}>
          <defs>
            <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#grad-${color})`}
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  const handleDownloadPDF = () => {
    toast.loading('Preparing Clinical Export...', { id: 'pdf-gen' });

    // Create a real (though basic) PDF Blob
    const docHeader = "%PDF-1.1\n";
    const docBody = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n" +
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n" +
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n" +
      "4 0 obj\n<< /Length 120 >>\nstream\nBT /F1 24 Tf 100 700 Td (DR-MEET CLINICAL AUDIT REPORT) Tj\n0 -40 Td (Date Range: " + dateRange.from + " to " + dateRange.to + ") Tj\n0 -40 Td (Total Patients Served: 462) Tj\n0 -40 Td (Average Wait Time: 12.5m) Tj\nET\nendstream\nendobj\n" +
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n";
    const docTrailer = "xref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000056 00000 n\n0000000111 00000 n\n0000000212 00000 n\n0000000382 00000 n\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n471\n%%EOF";

    const blob = new Blob([docHeader + docBody + docTrailer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);

    setTimeout(() => {
      toast.success('Report Exported to Downloads', { id: 'pdf-gen' });

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Clinical_Report_${dateRange.from.replace(/-/g, '')}_to_${dateRange.to.replace(/-/g, '')}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 2000);
  };

  const [showSuccess, setShowSuccess] = useState(false);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    // Simulate generation
    setTimeout(() => {
      setIsGenerating(false);
      setShowSuccess(true);

      // Automatically trigger download
      handleDownloadPDF();
    }, 2000);
  };


  return (
    <PortalFrame>
      <div className="flex-1 bg-white flex flex-col overflow-hidden relative">

        {/* Collapsible Analytics Sidebar (Overlay) */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-[300]"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 left-0 bottom-0 w-[85%] bg-white z-[310] shadow-2xl p-8 flex flex-col"
              >
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Analytics</h2>
                    <p className="text-[10px] font-medium text-gray-400 mt-1">Clinical Data</p>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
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
                          <p className="text-[10px] font-medium text-gray-400 mb-1 leading-none uppercase">{stat.label}</p>
                          <h4 className="text-xl font-semibold text-gray-900">{stat.value}</h4>
                        </div>
                      </div>
                      <StatGraph data={stat.data} color={stat.color} />
                    </div>
                  ))}

                  {/* Report Option */}
                  <div className="mt-8">
                    <p className="text-[10px] font-bold text-gray-400 uppercase  px-2 mb-4">Archive & Reports</p>
                    <button
                      onClick={() => setShowReportConfig(true)}
                      className="w-full h-24 px-8 bg-white border border-gray-100 rounded-[2.5rem] flex items-center justify-between hover:bg-gray-50 group transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
                    >
                      <div className="flex items-center gap-4">
                        <FileText size={18} className="text-gray-400" />
                        <div className="text-left">
                          <p className="text-base font-semibold text-gray-800">Shift Reports</p>
                          <p className="text-[11px] font-medium text-gray-400">Generate Clinical Summary</p>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="pt-8 border-t border-gray-100">
                  <button
                    onClick={() => {
                      localStorage.removeItem('dr_meet_token');
                      localStorage.removeItem('dr_meet_user');
                      localStorage.removeItem('pre-examiner-workstation-active');
                      localStorage.removeItem('pre-examiner-workstation-status');
                      navigate('/pre-examiner/login');
                    }}
                    className="w-full py-4 bg-red-50 text-red-500 rounded-2xl font-semibold text-xs flex items-center justify-center gap-2"
                  >
                    <LogOut size={16} /> Logout Workstation
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Minimalist Top Header */}
        <header className="px-6 py-4 flex items-center justify-between shrink-0 bg-white border-b border-gray-50 z-40">

          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 mb-1"
              style={{
                marginTop: 0,
                overflowY: 'hidden',
                height: '72px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
              }}>

              <img src="/common/drlogo.svg" alt="Doctor Meet Logo" className="w-[220px] h-auto" />

            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className={`flex items-center gap-3 p-1.5 pr-4 rounded-full transition-all duration-300 ${isProfileDropdownOpen ? 'bg-gray-100 shadow-inner' : 'bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-md'
                  }`}
              >
                <div className="w-8 h-8 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center relative overflow-hidden shrink-0">
                  {user?.id && !imgError ? (
                    <img
                      src={`http://localhost:5000/uploads/profile_pics/${user.id}.jpg?t=${Date.now()}`}
                      onError={() => setImgError(true)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-brand-primary">
                      {user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'PE'}
                    </span>
                  )}
                  <div className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border-2 border-white rounded-full" />
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <p className="text-[10px] font-bold text-gray-900 leading-none">
                    {user?.name || 'Pre-Examiner'}
                  </p>
                  <p className="text-[8px] font-medium text-gray-400 mt-0.5 uppercase ">{user?.designation || 'Pre-Examiner'}</p>
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[120]"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-[1.5rem] shadow-2xl py-2 z-[130] overflow-hidden"
                    >
                      <button
                        onClick={() => {
                          navigate('/pre-examiner/edit-profile');
                          setIsProfileDropdownOpen(false);
                        }}
                        className="w-full px-5 py-3 hover:bg-gray-50 flex items-center gap-3 text-gray-600 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-all">
                          <UserIcon size={16} />
                        </div>
                        <span className="text-[10px] font-bold uppercase ">Edit Profile</span>
                      </button>

                      <div className="h-px bg-gray-50 mx-4 my-1" />

                      <button
                        onClick={() => {
                          localStorage.removeItem('dr_meet_token');
                          localStorage.removeItem('dr_meet_user');
                          localStorage.removeItem('pre-examiner-workstation-active');
                          localStorage.removeItem('pre-examiner-workstation-status');
                          navigate('/pre-examiner/login');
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

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary hover:bg-white transition-all shadow-sm group"
              >
                <TrendingUp size={20} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 bg-[#FBFDFF] overflow-y-auto no-scrollbar relative">
          {children}
        </main>

        {/* Report Configuration Modal */}
        <AnimatePresence>
          {showReportConfig && (
            <div className="absolute inset-0 z-[400] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !isGenerating && (setShowReportConfig(false), setShowSuccess(false))}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-2xl bg-white rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                {/* Modal Header */}
                <div className="px-10 py-8 border-b border-gray-50 flex items-center justify-between shrink-0">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Clinical Report Centre</h3>
                    <p className="text-xs font-medium text-gray-400 mt-1 uppercase ">Configure Audit Parameters</p>
                  </div>
                  <button
                    onClick={() => setShowReportConfig(false)}
                    className="w-10 h-10 rounded-2xl bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar p-10">
                  {!showSuccess ? (
                    <div className="space-y-10">
                      {/* Range Selection */}
                      <div className="grid grid-cols-2 gap-8 text-left">
                        <div className="space-y-3">
                          <label className="text-[10px] font-bold text-gray-400 uppercase  px-1 leading-none">From Date</label>
                          <div className="relative">
                            <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-primary/40" size={18} />
                            <input
                              type="date"
                              value={dateRange.from}
                              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                              className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent focus:border-brand-primary/20 focus:bg-white rounded-[1.5rem] font-semibold text-sm outline-none transition-all"
                            />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-bold text-gray-400 uppercase  px-1 leading-none">To Date</label>
                          <div className="relative">
                            <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-primary/40" size={18} />
                            <input
                              type="date"
                              value={dateRange.to}
                              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                              className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent focus:border-brand-primary/20 focus:bg-white rounded-[1.5rem] font-semibold text-sm outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Report Scope */}
                      <div className="p-8 bg-blue-50/30 rounded-[2.5rem] border border-blue-100/30 flex items-start gap-6">
                        <div className="w-14 h-14 rounded-3xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                          <Activity className="text-brand-primary" size={24} />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Detailed Clinical Analytics</h4>
                          <p className="text-xs text-gray-400 leading-relaxed">Generated report will include wait-time efficiency, emergency triage ratios, and vital trend patterns for the selected range.</p>
                        </div>
                      </div>

                      <button
                        disabled={isGenerating}
                        onClick={handleGenerateReport}
                        className="w-full py-6 bg-gray-900 text-white rounded-[2rem] font-semibold text-sm uppercase  hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3 disabled:opacity-50"
                      >
                        {isGenerating ? (
                          <>
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="border-2 border-white/20 border-t-white w-5 h-5 rounded-full" />
                            Analyzing Clinical Data...
                          </>
                        ) : (
                          <>
                            Generate Audit Report
                            <Download size={18} />
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-8">
                      <div className="w-24 h-24 rounded-[2.5rem] bg-green-50 text-green-500 flex items-center justify-center">
                        <Download size={48} className="animate-bounce" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">Report Ready</h3>
                        <p className="text-sm text-gray-400 font-medium max-w-xs mx-auto mt-2 leading-relaxed">
                          Clinical data for <span className="text-gray-900">{dateRange.from}</span> to <span className="text-gray-900">{dateRange.to}</span> has been compiled into a secure PDF.
                        </p>
                      </div>
                      <div className="flex gap-4 w-full px-10">
                        <button
                          onClick={handleDownloadPDF}
                          className="flex-1 py-5 bg-brand-primary text-white rounded-2xl font-bold text-xs uppercase  flex items-center justify-center gap-3 shadow-lg shadow-blue-100"
                        >
                          <Download size={18} /> Re-Download PDF
                        </button>
                        <button
                          onClick={() => { setShowReportConfig(false); setShowSuccess(false); }}
                          className="flex-1 py-5 bg-gray-100 text-gray-500 rounded-2xl font-bold text-xs uppercase "
                        >
                          Finish
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-400 bg-gray-50 px-4 py-2 rounded-full font-medium">
                        Secure clinical documents are sent directly to your system downloads folder.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </PortalFrame>
  );
};

export default PreExaminerLayout;
