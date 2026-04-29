import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  User,
  Plus,
  ChevronRight,
  Clock,
  Video,
  MapPin,
  CalendarDays
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

interface Appointment {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  rawDate: string;
  time: string;
  type: 'In-Person' | 'Video Consultation';
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  location?: string;
}

const formatDateLabel = (value?: string | null) => {
  if (!value) return '--';

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
};

const formatShortDate = (value?: string | null) => {
  if (!value) return '';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString([], { month: 'long', day: 'numeric' });
};

const isPastDate = (value?: string | null) => {
  if (!value) return false;

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  parsed.setHours(0, 0, 0, 0);
  return parsed < today;
};

import NewAppointmentOverlay from '../components/NewAppointmentOverlay';

const Appointments: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'History'>('Upcoming');
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadAppointments = async () => {
      setIsLoading(true);

      try {
        const data = await api.getMyAppointments();
        const mapped: Appointment[] = (data || []).map((apt: any, index: number) => {
          const rawStatus = (apt.status || '').toString().toLowerCase();
          const normalizedDate = apt.appointment_date || apt.created_at || '';
          const isCompleted = rawStatus === 'completed';
          const isCancelled = rawStatus === 'cancelled';
          const isHistory = isCompleted || isCancelled || isPastDate(normalizedDate);

          return {
            id: String(apt.id ?? index + 1),
            doctor: apt.doctor_name || 'Assigned Specialist',
            specialty: apt.specialization || 'Specialist',
            date: formatDateLabel(normalizedDate),
            rawDate: normalizedDate,
            time: apt.appointment_timings || '--:--',
            type: apt.appointment_mode === 'video' || apt.payment_mode === 'Online' ? 'Video Consultation' : 'In-Person',
            status: isCancelled ? 'Cancelled' : (isHistory ? 'Completed' : 'Upcoming'),
            location: apt.location || apt.notes || undefined
          };
        });

        if (!isMounted) return;
        setAppointments(mapped);
      } catch (error) {
        console.error('Fetch patient appointments error:', error);
        if (isMounted) {
          setAppointments([]);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAppointments();

    return () => {
      isMounted = false;
    };
  }, []);

  const filtered = appointments.filter(apt => {
    const matchesTab = activeTab === 'Upcoming' ? apt.status === 'Upcoming' : apt.status !== 'Upcoming';
    return matchesTab;
  });

  const nextAppointment = appointments
    .filter(apt => apt.status === 'Upcoming')
    .sort((a, b) => new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime())[0];

  const nextLabel = nextAppointment 
    ? `Next: ${formatShortDate(nextAppointment.rawDate)}` 
    : 'No upcoming visits';

  return (
    <div className="flex flex-col h-full relative">
      <AnimatePresence>
        {isOverlayOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOverlayOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm z-[90]"
            />
            <NewAppointmentOverlay onClose={() => setIsOverlayOpen(false)} />
          </>
        )}
      </AnimatePresence>

      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">My Visits</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">{nextLabel}</p>
        </div>
        <button
          onClick={() => setIsOverlayOpen(true)}
          className="w-12 h-12 rounded-[1.5rem] bg-brand-primary text-white flex items-center justify-center shadow-lg shadow-blue-100"
        >
          <Plus size={22} />
        </button>
      </section>

      {/* Tabs */}
      <div className="flex gap-8 mb-6 border-b border-gray-50">
        {['Upcoming', 'History'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`relative pb-3 text-xs font-[500] uppercase transition-all ${activeTab === tab ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            {tab}
            {activeTab === tab && (
              <motion.div layoutId="aptTab" className="absolute bottom-[-1px] left-0 right-0 h-[3px] bg-brand-primary rounded-t-full shadow-[0_-4px_10px_rgba(0,0,0,0.1)]" />
            )}
          </button>
        ))}
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-10">
        <AnimatePresence mode="popLayout">
          {isLoading ? (
            <div className="text-center py-20 bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100">
              <CalendarDays size={48} className="mx-auto text-gray-200 mb-4" />
              <h4 className="text-sm font-[500] text-gray-900">Loading visits</h4>
              <p className="text-[11px] font-bold text-gray-400 mt-1">Fetching your appointments</p>
            </div>
          ) : filtered.length > 0 ? filtered.map((apt) => (
            <motion.div
              key={apt.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              layout
              className="bg-white p-5 rounded-[2.2rem] border border-gray-50 shadow-sm flex flex-col gap-5 hover:border-brand-primary/20 transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 shadow-inner">
                  <User size={22} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-[500] text-gray-900 text-[15px]">{apt.doctor}</h4>
                    <span className={`text-[9px] font-[500] uppercase px-2 py-0.5 rounded-full ${apt.status === 'Completed' ? 'bg-green-50 text-green-500' : apt.status === 'Cancelled' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-brand-primary'}`}>
                      {apt.status}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-gray-400 mt-0.5">{apt.specialty}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-gray-50/50 rounded-2xl flex items-center gap-3">
                  <Calendar size={14} className="text-brand-primary" />
                  <span className="text-[11px] font-bold text-gray-700">{apt.date}</span>
                </div>
                <div className="p-3 bg-gray-50/50 rounded-2xl flex items-center gap-3">
                  <Clock size={14} className="text-orange-500" />
                  <span className="text-[11px] font-bold text-gray-700">{apt.time}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  {apt.type === 'Video Consultation' ? <Video size={14} className="text-teal-500" /> : <MapPin size={14} className="text-indigo-500" />}
                  <span className="text-[10px] font-[500] text-gray-400 uppercase">{apt.type}</span>
                </div>
                <button 
                  onClick={() => navigate(`/patient/appointments/${apt.id}`)}
                  className="flex items-center gap-1.5 text-[10px] font-[500] text-brand-primary uppercase"
                >
                  Manage <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          )) : (
            <div className="text-center py-20 bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100">
              <CalendarDays size={48} className="mx-auto text-gray-200 mb-4" />
              <h4 className="text-sm font-[500] text-gray-900">No visits found</h4>
              <p className="text-[11px] font-bold text-gray-400 mt-1">Try changing your filters</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Appointments;
