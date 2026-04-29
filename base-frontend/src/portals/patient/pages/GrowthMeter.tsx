import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Scale,
  Ruler,
  Activity,
  Plus,
  ChevronRight,
  Info,
  Calendar,
  X,
  Target
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

interface Measurement {
  id: string;
  date: string;
  weight: number;
  height: number;
  bmi: number;
  status: 'Normal' | 'Underweight' | 'Overweight';
}

const NewHealthRecord: React.FC<{ onClose: () => void }> = ({ onClose }) => {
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
          <h2 className="text-2xl font-[500] text-gray-900 leading-tight">Add Record</h2>
          <p className="text-xs font-bold text-gray-400 uppercase mt-1">Track your progress</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto no-scrollbar pb-10">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block mb-3 ml-1">Weight (KG)</label>
            <div className="flex items-center gap-3">
              <Scale className="text-brand-primary" size={20} />
              <input type="number" step="0.1" placeholder="68.5" className="w-full bg-transparent border-none p-0 focus:ring-0 font-[500] text-xl italic" />
            </div>
          </div>
          <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100">
            <label className="text-[10px] font-[500] text-gray-400 uppercase block mb-3 ml-1">Height (CM)</label>
            <div className="flex items-center gap-3">
              <Ruler className="text-teal-500" size={20} />
              <input type="number" placeholder="175" className="w-full bg-transparent border-none p-0 focus:ring-0 font-[500] text-xl italic" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-blue-50/30 rounded-[2rem] border border-blue-50 flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-brand-primary shadow-sm shrink-0">
            <Target size={20} />
          </div>
          <div>
            <p className="text-xs font-[500] text-gray-900 mb-1">Health Tip</p>
            <p className="text-[11px] font-bold text-gray-400 leading-relaxed">Update these monthly for better accuracy in BMI and Health insights.</p>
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
              <Activity size={18} />
              Update Timeline
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

const GrowthMeter: React.FC = () => {
  const navigate = useNavigate();
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [medicalStatus, setMedicalStatus] = useState<any>(null);
  const [historyRecords, setHistoryRecords] = useState<Measurement[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [status, recordsData, appointmentsData] = await Promise.all([
          api.getMedicalStatus(),
          api.getMyRecords(),
          api.getMyAppointments()
        ]);
        
        if (!isMounted) return;
        setMedicalStatus(status || null);
        
        const history = appointmentsData || [];
        const medicalRecords = recordsData || [];

        // Identify medical status records that are NOT already linked to an appointment in history
        const linkedApptIds = new Set(history.map((h: any) => String(h.id)));
        const standaloneRecords = medicalRecords.filter((mr: any) => 
          !mr.appointment_id || !linkedApptIds.has(String(mr.appointment_id))
        );

        // Combine formal history and standalone records
        const allSources = [...history, ...standaloneRecords];
        
        const formattedRecords: Measurement[] = allSources
          .filter(r => r.body_weight || r.weight || r.height) // Ensure there's actual data to plot
          .map((r: any) => {
            const weight = Number(r.body_weight || r.weight || 0);
            const height = Number(r.height || 0);
            const hInMeters = height > 10 ? height / 100 : height;
            const bmi = hInMeters > 0 ? Number((weight / (hInMeters * hInMeters)).toFixed(1)) : 0;
            
            const getStatus = (b: number) => {
              if (b < 18.5) return 'Underweight';
              if (b < 25) return 'Normal';
              return 'Overweight';
            };

            const dateObj = new Date(r.appointment_date || r.created_at || Date.now());

            return {
              id: (r.id || r.appointment_id || Math.random()).toString(),
              date: dateObj.toLocaleDateString('en-US', {
                month: 'long',
                day: '2-digit',
                year: 'numeric'
              }),
              weight,
              height,
              bmi,
              status: getStatus(bmi) as any,
              _rawDate: dateObj
            } as any;
          })
          .sort((a: any, b: any) => b._rawDate.getTime() - a._rawDate.getTime());

        setHistoryRecords(formattedRecords);
      } catch (error) {
        console.error('Fetch health data error pulse:', error);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Use history records if available, otherwise fall back to static/live logic
  const measurements = historyRecords.length > 0 ? historyRecords : [
    { id: '1', date: 'No Records', weight: 0, height: 0, bmi: 0, status: 'Normal' }
  ] as Measurement[];

  const current = measurements[0];
  const previous = measurements[1] || current;
  
  const liveWeight = medicalStatus?.status?.body_weight !== undefined && medicalStatus?.status?.body_weight !== null && medicalStatus?.status?.body_weight !== ''
    ? Number(medicalStatus.status.body_weight)
    : current.weight;
  const liveHeight = medicalStatus?.status?.height !== undefined && medicalStatus?.status?.height !== null && medicalStatus?.status?.height !== ''
    ? Number(medicalStatus.status.height)
    : current.height;

  // Calculate dynamic BMI
  const heightInMeters = liveHeight > 10 ? liveHeight / 100 : liveHeight;
  const liveBMI = heightInMeters > 0 ? Number((liveWeight / (heightInMeters * heightInMeters)).toFixed(1)) : 0;

  const getBMIStatus = (bmi: number) => {
    if (bmi === 0) return 'Pending';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const bmiStatus = getBMIStatus(liveBMI);
  const weightDiff = (liveWeight - previous.weight).toFixed(1);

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
            <NewHealthRecord onClose={() => setIsOverlayOpen(false)} />
          </>
        )}
      </AnimatePresence>

      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Health Stats</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">Growth Tracking</p>
        </div>
        <button
          onClick={() => setIsOverlayOpen(true)}
          className="w-12 h-12 rounded-[1.5rem] bg-brand-primary text-white flex items-center justify-center shadow-lg shadow-blue-100"
        >
          <Plus size={22} />
        </button>
      </section>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pb-12">
        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-5 rounded-[2.5rem] border border-gray-50 shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <Scale size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-[500] text-gray-900 leading-none">{liveWeight} <span className="text-[10px] font-bold text-gray-400 uppercase">kg</span></h2>
              <div className="mt-4 flex items-center gap-1.5">
                <TrendingUp size={12} className={`text-green-500 rotate-180`} />
                <span className="text-[9px] font-[500] text-green-500 uppercase">{Math.abs(Number(weightDiff))}kg Lost</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[2.5rem] border border-gray-50 shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <Ruler size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-[500] text-gray-900 leading-none">{heightInMeters.toFixed(2)} <span className="text-[10px] font-bold text-gray-400 uppercase">m</span></h2>
              <div className="mt-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                <span className="text-[9px] font-[500] text-teal-500 uppercase">Stable</span>
              </div>
            </div>
          </div>

          <div className="col-span-2 bg-gray-900 p-6 rounded-[2.5rem] flex items-center justify-between text-white shadow-xl shadow-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-brand-primary backdrop-blur-md">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-[10px] font-[500] text-white/40 uppercase  leading-none mb-1">Current BMI</p>
                <h4 className="text-2xl font-[500]">{liveBMI}</h4>
              </div>
            </div>
            <span className="text-[11px] font-[500] uppercase px-4 py-2 bg-brand-primary rounded-2xl shadow-lg">{bmiStatus}</span>
          </div>
        </div>

        {/* Chart Card */}
        <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm p-6">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-xs font-[500] text-gray-900 uppercase">Weight Timeline</h4>
            <div className="flex gap-2">
              <div className="w-4 h-1 bg-brand-primary rounded-full" />
            </div>
          </div>

          <div className="h-40 w-full relative">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 300">
              {(() => {
                const chartData = [...measurements].reverse().slice(-6);
                if (chartData.length < 2) return null;
                
                const minW = Math.min(...chartData.map(d => d.weight)) - 5;
                const maxW = Math.max(...chartData.map(d => d.weight)) + 5;
                const range = maxW - minW || 1;
                
                const points = chartData.map((d, i) => {
                  const x = (i / (chartData.length - 1)) * 1000;
                  const y = 250 - ((d.weight - minW) / range) * 200;
                  return { x, y };
                });
                
                const pathD = `M${points.map(p => `${p.x},${p.y}`).join(' L')}`;
                
                return (
                  <>
                    <motion.path
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      d={pathD}
                      fill="none"
                      stroke="#0060B1"
                      strokeWidth="15"
                      strokeLinecap="round"
                    />
                    {points.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r="20" fill="white" stroke="#0060B1" strokeWidth="6" />
                    ))}
                  </>
                );
              })()}
            </svg>
            <div className="flex justify-between mt-6 px-1">
              {[...measurements].reverse().slice(-6).map((m, i) => (
                <span key={i} className="text-[9px] font-[500] text-gray-300 uppercase">
                  {m.date.split(' ')[0].substring(0, 3)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* History Area */}
        <div className="space-y-4">
          <h4 className="text-xs font-[500] text-gray-900 uppercase ml-2">Timeline</h4>
          <div className="space-y-3">
            {measurements.map((m) => (
              <div 
                key={m.id} 
                onClick={() => m.id !== '1' && navigate(`/patient/timeline/${m.id}`)}
                className={`p-5 bg-white border border-gray-50 rounded-[2rem] flex items-center justify-between shadow-sm active:scale-[0.98] transition-all ${m.id !== '1' ? 'cursor-pointer hover:shadow-md' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h5 className="font-[500] text-[13px] text-gray-900">{m.date}</h5>
                    <p className="text-[10px] font-bold text-gray-400 mt-0.5">{m.weight}kg • {m.height}cm • BMI {m.bmi}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-200" />
              </div>
            ))}
          </div>
        </div>

        {/* Insight Card */}
        <div className="p-6 bg-brand-primary/5 rounded-[2.5rem] border border-brand-primary/10">
          <div className="flex items-center gap-3 mb-3">
            <Info size={16} className="text-brand-primary" />
            <h4 className="text-[10px] font-[500] text-brand-primary uppercase">Smart Insight</h4>
          </div>
          <p className="text-xs font-bold text-gray-500 leading-relaxed italic">
            "Your BMI indicates you are in a healthy range. Maintaining this weight will reduce clinical risks."
          </p>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default GrowthMeter;
