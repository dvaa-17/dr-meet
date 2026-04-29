import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pill,
  Plus,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  X,
  Bell
} from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timing: { morning: boolean; afternoon: boolean; evening: boolean; night: boolean; };
  takenToday: { morning?: boolean; afternoon?: boolean; evening?: boolean; night?: boolean; };
  stock: number;
  totalDays: number;
  remainingDays: number;
}

const NewMedOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      className="absolute inset-x-0 bottom-0 top-[10%] bg-white z-[100] rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] border-t border-gray-100 flex flex-col p-8"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-[500] text-gray-900 leading-tight">Add Medicine</h2>
          <p className="text-xs font-bold text-gray-400 uppercase mt-1">Set schedule & reminders</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto no-scrollbar pb-10">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Medication Name</label>
            <input placeholder="e.g. Paracetamol" className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Dosage</label>
              <input placeholder="500mg" className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Days</label>
              <input type="number" placeholder="7" className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-brand-primary/20" />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block ml-1">Consumption Timings</label>
            <div className="grid grid-cols-4 gap-2">
              {['M', 'A', 'E', 'N'].map(t => (
                <button key={t} type="button" className="py-4 rounded-xl border-2 border-gray-50 text-[11px] font-[500] text-gray-400 hover:bg-gray-50 transition-all uppercase">{t}</button>
              ))}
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
              <Pill size={18} />
              Save Medicine
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

const MedicineTracking: React.FC = () => {
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [meds, setMeds] = useState<Medicine[]>([
    {
      id: 'MED-001',
      name: 'Paracetamol 500mg',
      dosage: '1 Tablet',
      frequency: 'Thrice a day',
      timing: { morning: true, afternoon: true, evening: false, night: true },
      takenToday: { morning: true, afternoon: false, night: false },
      stock: 12,
      totalDays: 7,
      remainingDays: 4
    },
    {
      id: 'MED-002',
      name: 'Pantoprazole 40mg',
      dosage: '1 Tablet',
      frequency: 'Once a day',
      timing: { morning: true, afternoon: false, evening: false, night: false },
      takenToday: { morning: true },
      stock: 5,
      totalDays: 14,
      remainingDays: 5
    }
  ]);

  const toggleDose = (medId: string, slot: string) => {
    setMeds(prev => prev.map(m => {
      if (m.id === medId) {
        return {
          ...m,
          takenToday: {
            ...m.takenToday,
            [slot]: !m.takenToday[slot as keyof typeof m.takenToday]
          }
        };
      }
      return m;
    }));
  };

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
            <NewMedOverlay onClose={() => setIsOverlayOpen(false)} />
          </>
        )}
      </AnimatePresence>

      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">My Meds</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">94% Daily Adherence</p>
        </div>
        <div className="flex gap-2">
          <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
            <Bell size={18} />
          </button>
          <button
            onClick={() => setIsOverlayOpen(true)}
            className="w-12 h-12 rounded-[1.5rem] bg-brand-primary text-white flex items-center justify-center shadow-lg shadow-blue-100"
          >
            <Plus size={22} />
          </button>
        </div>
      </section>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pb-12">
        {/* Day Header */}
        <div className="bg-gray-50/50 p-4 rounded-[2rem] border border-gray-100 flex items-center justify-between">
          <span className="text-[10px] font-[500] text-gray-400 uppercase ml-2">Today's Schedule</span>
          <span className="text-[10px] font-[500] text-brand-primary uppercase bg-blue-50 px-3 py-1 rounded-full">3 Doses Remaining</span>
        </div>

        {/* Med Cards */}
        <div className="space-y-4">
          {meds.map((med, idx) => (
            <motion.div
              key={med.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-brand-primary shrink-0 shadow-inner">
                  <Pill size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-[500] text-gray-900 text-[16px] truncate">{med.name}</h4>
                  <p className="text-[11px] font-bold text-gray-400 uppercase mt-0.5">{med.dosage} • {med.frequency}</p>
                </div>
                <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300">
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="flex gap-3 justify-between">
                {[
                  { l: 'Morn', t: 'morning' },
                  { l: 'Noon', t: 'afternoon' },
                  { l: 'Eve', t: 'evening' },
                  { l: 'Night', t: 'night' }
                ].map(slot => med.timing[slot.t as keyof typeof med.timing] ? (
                  <button
                    key={slot.l}
                    onClick={() => toggleDose(med.id, slot.t)}
                    className={`flex-1 py-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-1.5
                                    ${med.takenToday[slot.t as keyof typeof med.takenToday]
                        ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-100'
                        : 'bg-white border-gray-50 text-gray-300'}`}
                  >
                    <CheckCircle2 size={16} />
                    <span className="text-[9px] font-[500] uppercase">{slot.l}</span>
                  </button>
                ) : null)}
              </div>

              <div className="pt-2">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[9px] font-[500] text-gray-400 uppercase">Course Progress</p>
                  <p className="text-[9px] font-[500] text-gray-900 uppercase">{med.remainingDays} Days Left</p>
                </div>
                <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((med.totalDays - med.remainingDays) / med.totalDays) * 100}%` }}
                    className="h-full bg-brand-primary"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <TrendingDown size={12} className={med.stock < 10 ? 'text-red-500' : 'text-gray-300'} />
                  <span className={`text-[9px] font-[500] uppercase ${med.stock < 10 ? 'text-red-500' : 'text-gray-400'}`}>Stock: {med.stock} Units</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Low Stock Alert */}
        <div className="p-6 bg-red-50/50 rounded-[2.5rem] border border-red-100 flex items-start gap-4">
          <AlertCircle className="text-red-500 shrink-0 mt-1" size={20} />
          <div>
            <h4 className="text-[10px] font-[500] text-red-500 uppercase  mb-1">Low Stock Alert</h4>
            <p className="text-[11px] font-bold text-gray-400 leading-relaxed uppercase">Pantoprazole 40mg is low on stock. Order a refill soon.</p>
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default MedicineTracking;
