import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NewAppointmentOverlay from '../components/NewAppointmentOverlay';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Activity,
  Heart,
  Droplets,
  ChevronRight,
  ChevronLeft,
  Thermometer,
  Weight,
  Ruler,
  Wind,
  Smile,
  Palette,
  Layout,
  Dna,
  HelpCircle
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [medicalStatus, setMedicalStatus] = React.useState<any>(null);
  const [user, setUser] = React.useState<any>(null);
  const [showCalendar, setShowCalendar] = React.useState(false);
  const [viewDate, setViewDate] = React.useState(new Date());
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [isOverlayOpen, setIsOverlayOpen] = React.useState(false);
  const [overlayConfig, setOverlayConfig] = React.useState<{
    title: string;
    subtitle: string;
    initialData?: {
      doctorId?: string;
      date?: string;
      time?: string;
      mode?: 'In-Person' | 'Video Call';
    };
  }>({ title: 'New Appointment', subtitle: 'Select a specialist and time' });

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const storedUser = localStorage.getItem('dr_meet_user');
        if (storedUser) setUser(JSON.parse(storedUser));

        const status = await api.getMedicalStatus();
        setMedicalStatus(status);
      } catch (error: any) {
        console.error('Failed to fetch medical status:', error.message);
      }
    };

    fetchDashboardData();
  }, []);

  const nextAppt = medicalStatus?.next_appointment;
  const metrics = medicalStatus?.status;

  const allParams = [
    { label: 'BP', value: metrics?.bp || '---', icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Pulse', value: metrics?.heart_beat || '---', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'Glucose', value: metrics?.glucose_level || '---', icon: Droplets, color: 'text-orange-500', bg: 'bg-orange-50' },
    { label: 'Temp', value: metrics?.temperature || '---', icon: Thermometer, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Oxygen', value: metrics?.oxygen_saturation || '---', icon: Wind, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { label: 'Weight', value: metrics?.body_weight || '---', icon: Weight, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Height', value: metrics?.height || '---', icon: Ruler, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Hair Condition', value: metrics?.hair_condition || '---', icon: Smile, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Hair Color', value: metrics?.hair_color || '---', icon: Palette, color: 'text-stone-600', bg: 'bg-stone-50' },
    { label: 'Pattern Stage', value: metrics?.pattern_stage || '---', icon: Layout, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: 'Blood Group', value: metrics?.blood_group || '---', icon: HelpCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Blood Count', value: metrics?.blood_count || '---', icon: Dna, color: 'text-fuchsia-600', bg: 'bg-fuchsia-50' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isFutureDate = (day: number, monthView: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(monthView.getFullYear(), monthView.getMonth(), day);
    return checkDate > today;
  };

  const formatApptDate = (dateStr: string) => {
    if (!dateStr) return 'Not Scheduled';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  };

  const getApptDiff = (dateStr: string) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = d.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `In ${diffDays} Days`;
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-10"
    >
      <AnimatePresence>
        {isOverlayOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOverlayOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90]"
            />
            <NewAppointmentOverlay 
              onClose={() => setIsOverlayOpen(false)} 
              title={overlayConfig.title}
              subtitle={overlayConfig.subtitle}
              initialData={overlayConfig.initialData}
            />
          </>
        )}
      </AnimatePresence>

      <div className="space-y-8">
        {/* Welcome Section */}
        <section className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-[500] text-gray-900 leading-tight ">
              Welcome Back, {user?.name?.split(' ')[0] || 'Patient'}!
            </h1>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase  leading-none">
              Health Status: <span className="text-green-500">
                {metrics?.blood_status || 'Updating...'}
              </span>
            </p>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="w-12 h-12 rounded-[1.5rem] bg-brand-primary text-white flex items-center justify-center shadow-lg shadow-blue-200 active:scale-95 transition-all"
            >
              <Calendar size={20} />
            </button>

            <AnimatePresence>
              {showCalendar && (
                <>
                  <div
                    className="fixed inset-0 z-[100]"
                    onClick={() => setShowCalendar(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-14 right-0 w-[280px] bg-white rounded-[2rem] p-6 shadow-2xl z-[101] border border-gray-50 overflow-hidden origin-top-right backdrop-blur-xl"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
                        }}
                        className="p-1 hover:bg-gray-50 rounded-lg text-gray-400"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <p className="text-[11px] font-[500] text-gray-900 uppercase  text-center flex-1">
                        {viewDate.toLocaleString('default', { month: 'long' })} {viewDate.getFullYear()}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
                        }}
                        className="p-1 hover:bg-gray-50 rounded-lg text-gray-400"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-4">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                        <div key={day} className="text-[9px] font-[500] text-gray-300 text-center py-1">{day}</div>
                      ))}
                      {Array.from({ length: getFirstDayOfMonth(viewDate) }).map((_, i) => (
                        <div key={`empty-${i}`} className="h-8" />
                      ))}
                      {Array.from({ length: getDaysInMonth(viewDate) }).map((_, i) => {
                        const day = i + 1;
                        const isSelected = day === selectedDate.getDate() &&
                          viewDate.getMonth() === selectedDate.getMonth() &&
                          viewDate.getFullYear() === selectedDate.getFullYear();
                        const isFuture = isFutureDate(day, viewDate);
                        
                        return (
                          <div
                            key={i}
                            className={`
                              h-8 flex items-center justify-center rounded-xl text-[11px] font-bold transition-all
                              ${isFuture ? 'text-gray-100 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}
                              ${isSelected ? 'bg-brand-primary text-white shadow-md shadow-blue-200' : isFuture ? '' : 'text-gray-900 hover:bg-gray-50'}
                            `}
                            onClick={() => {
                              if (!isFuture) {
                                setSelectedDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), day));
                                setShowCalendar(false);
                              }
                            }}
                          >
                            {day}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Unified Medical Status Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-[500] text-gray-900 uppercase ">Medical Overview</h2>
            <span className="text-[10px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">All Metrics</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {allParams.map((param) => (
              <motion.div
                key={param.label}
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white p-4 rounded-[2rem] border border-gray-50 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-all group"
              >
                <div className={`${param.bg} ${param.color} p-2.5 rounded-[1.2rem] mb-2.5 group-hover:scale-110 transition-transform`}>
                  <param.icon size={18} />
                </div>
                <p className="text-[9px] font-bold text-gray-400 uppercase  leading-none mb-1.5">{param.label}</p>
                <h3 className="text-[13px] font-[500] text-gray-900 leading-tight">
                  {param.value}
                </h3>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Main Appointment Hero */}
        <section className="space-y-4">
          <div 
            onClick={() => navigate('/patient/appointments')}
            className="flex items-center justify-between cursor-pointer group"
          >
            <h2 className="text-sm font-[500] text-gray-900 uppercase px-1 group-hover:text-brand-primary transition-colors">Upcoming Visit</h2>
            <ChevronRight size={18} className="text-gray-300 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
          </div>

          <div className="relative overflow-hidden bg-[#0A0A0B] rounded-[2.5rem] p-8 text-white shadow-2xl">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-primary rounded-full blur-[80px] opacity-40" />

            {nextAppt ? (
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                    <Clock size={20} className="text-brand-primary" />
                  </div>
                  <div>
                    <p className="text-white/40 text-[10px] font-[500] uppercase ">{getApptDiff(nextAppt.appointment_date)}</p>
                    <p className="font-[500] text-sm  text-white/90">
                      {formatApptDate(nextAppt.appointment_date)} • {nextAppt.appointment_timings || 'TBD'}
                    </p>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-2xl font-[500] mb-1 leading-tight ">{nextAppt.specialization || 'Consultation'}</h3>
                  <p className="text-xs font-bold text-white/40 uppercase ">
                    {nextAppt.doctor_name || 'Assigned Specialist'}
                  </p>
                </div>

                <button 
                  onClick={() => {
                    const mappedMode = nextAppt?.appointment_mode?.toLowerCase() === 'video' ? 'Video Call' : 'In-Person';
                    setOverlayConfig({ 
                      title: 'Reschedule Appointment', 
                      subtitle: 'Choose a new date and time',
                      initialData: {
                        doctorId: String(nextAppt?.doctor_id || ''),
                        date: nextAppt?.appointment_date || '',
                        time: nextAppt?.appointment_timings || '',
                        mode: mappedMode as any
                      }
                    });
                    setIsOverlayOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-brand-primary text-white rounded-[1.8rem] font-[500] text-xs uppercase  shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
                >
                  Reschedule Appointment
                </button>
              </div>
            ) : (
              <div className="relative z-10 py-4 text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 mx-auto mb-4 flex items-center justify-center text-white/20">
                  <Calendar size={32} />
                </div>
                <h3 className="text-xl font-[500] text-white/90">No Upcoming Visits</h3>
                <p className="text-[10px] font-bold text-white/30 uppercase  mt-2 mb-8">Clinical registry clear</p>
                <button 
                  onClick={() => {
                    setOverlayConfig({ title: 'New Appointment', subtitle: 'Select a specialist and time' });
                    setIsOverlayOpen(true);
                  }}
                  className="w-full py-4 bg-brand-primary text-white rounded-[1.8rem] font-[500] text-xs uppercase  shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
                >
                  Schedule New Session
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Health Insights - Stacked List */}
        <section className="space-y-4">
          <h2 className="text-sm font-[500] text-gray-900 uppercase  px-1">Health Insights</h2>

          <div className="space-y-3">
            {[
              { title: 'Hydration', text: 'Daily water intake at 70%', icon: Droplets, color: 'text-blue-500', path: '/patient/hydration' },
              { title: 'Activity', text: 'Steps goal almost achieved', icon: Activity, color: 'text-orange-500', path: '/patient/activity' }
            ].map((tip, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(tip.path)}
                className="flex items-center gap-4 p-5 bg-white border border-gray-50 rounded-[2.2rem] shadow-sm active:shadow-none cursor-pointer"
              >
                <div className={`w-11 h-11 rounded-2xl bg-gray-50 ${tip.color} flex items-center justify-center shadow-sm`}>
                  <tip.icon size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="font-[500] text-gray-900 text-[13px]">{tip.title}</h4>
                  <p className="text-gray-400 text-[11px] font-bold mt-0.5">{tip.text}</p>
                </div>
                <ChevronRight size={16} className="text-gray-300 mr-1" />
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </motion.div>
  );
};

export default Home;
