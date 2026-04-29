import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  CalendarDays
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

interface NewAppointmentOverlayProps {
  onClose: () => void;
  title?: string;
  subtitle?: string;
  initialData?: {
    doctorId?: string;
    date?: string;
    time?: string;
    mode?: 'In-Person' | 'Video Call';
  };
}

const NewAppointmentOverlay: React.FC<NewAppointmentOverlayProps> = ({ 
  onClose, 
  title = "New Appointment", 
  subtitle = "Select a specialist and time",
  initialData
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [doctors, setDoctors] = useState<Array<{ id: string; name: string; specialization: string }>>([]);
  const [selectedDoctor, setSelectedDoctor] = useState(initialData?.doctorId || '');
  const [date, setDate] = useState(initialData?.date || '');
  const [time, setTime] = useState(initialData?.time || '');
  const [mode, setMode] = useState<'In-Person' | 'Video Call'>(initialData?.mode || 'In-Person');

  React.useEffect(() => {
    let isMounted = true;

    const loadDoctors = async () => {
      try {
        const data = await api.getAllDoctors();
        const mapped = (data || []).map((doctor: any) => ({
          id: String(doctor.user_id ?? doctor.id ?? doctor.userId ?? doctor.userID ?? ''),
          name: doctor.name || doctor.doctor_name || 'Doctor',
          specialization: doctor.specialization || doctor.designation || 'Specialist'
        }));

        if (!isMounted) return;
        setDoctors(mapped);
        if (mapped.length > 0 && !selectedDoctor) {
          setSelectedDoctor(`${mapped[0].id}`);
        }
      } catch (error) {
        console.error('Fetch doctors error:', error);
        if (isMounted) setDoctors([]);
      }
    };

    loadDoctors();

    return () => {
      isMounted = false;
    };
  }, [selectedDoctor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
    }, 1200);
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-x-0 bottom-0 top-[10%] bg-white z-[100] rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] border-t border-gray-100 flex flex-col p-8"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-[500] text-gray-900 leading-tight">{title}</h2>
          <p className="text-xs font-bold text-gray-400 uppercase mt-1">{subtitle}</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto no-scrollbar pb-10">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Specialist</label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20"
            >
              <option value="" disabled>Select a specialist</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} ({doctor.specialization || 'Specialist'})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Preferred Date</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Slot</label>
              <input 
                type="time" 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Consultation Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button" 
                onClick={() => setMode('In-Person')}
                className={`py-4 rounded-2xl text-[10px] font-[500] uppercase border-2 transition-all ${mode === 'In-Person' ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border-gray-100'}`}
              >
                In-Person
              </button>
              <button 
                type="button" 
                onClick={() => setMode('Video Call')}
                className={`py-4 rounded-2xl text-[10px] font-[500] uppercase border-2 transition-all ${mode === 'Video Call' ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border-gray-100'}`}
              >
                Video Call
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-bold text-xs uppercase shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3 mt-6"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CalendarDays size={18} />
              Confirm Booking
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default NewAppointmentOverlay;
