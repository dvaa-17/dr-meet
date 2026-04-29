import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  Activity, 
  Calendar, 
  Clock, 
  Info, 
  TrendingUp, 
  Heart, 
  Target,
  ArrowRight
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../shared/lib/api';

interface Measurement {
  id: string;
  date: string;
  weight: number;
  height: number;
  bmi: number;
  status: 'Normal' | 'Underweight' | 'Overweight' | 'Obese' | 'Pending';
  appointment_id?: string;
  doctor_name?: string;
  specialization?: string;
}

const TimelineDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<Measurement | null>(null);
  const [loading, setLoading] = useState(true);
  const [previousRecord, setPreviousRecord] = useState<Measurement | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [recordsData, appointmentsData] = await Promise.all([
          api.getMyRecords(),
          api.getMyAppointments()
        ]);

        const history = appointmentsData || [];
        const medicalRecords = recordsData || [];
        const linkedApptIds = new Set(history.map((h: any) => String(h.id)));
        const standaloneRecords = medicalRecords.filter((mr: any) => 
          !mr.appointment_id || !linkedApptIds.has(String(mr.appointment_id))
        );

        const allSources = [...history, ...standaloneRecords];
        
        const formattedRecords: Measurement[] = allSources
          .filter(r => r.body_weight || r.weight || r.height)
          .map((r: any) => {
            const weight = Number(r.body_weight || r.weight || 0);
            const height = Number(r.height || 0);
            const hInMeters = height > 10 ? height / 100 : height;
            const bmi = hInMeters > 0 ? Number((weight / (hInMeters * hInMeters)).toFixed(1)) : 0;
            
            const getStatus = (b: number) => {
              if (b === 0) return 'Pending';
              if (b < 18.5) return 'Underweight';
              if (b < 25) return 'Normal';
              if (b < 30) return 'Overweight';
              return 'Obese';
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
              doctor_name: r.doctor_name,
              specialization: r.specialization,
              _rawDate: dateObj
            } as any;
          })
          .sort((a: any, b: any) => b._rawDate.getTime() - a._rawDate.getTime());

        const currentIdx = formattedRecords.findIndex(r => r.id === id);
        if (currentIdx !== -1) {
          setRecord(formattedRecords[currentIdx]);
          setPreviousRecord(formattedRecords[currentIdx + 1] || null);
        }
      } catch (error) {
        console.error('Failed to fetch timeline details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const containerVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
        <p className="mt-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Loading Report...</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-20 h-20 rounded-[2rem] bg-gray-50 flex items-center justify-center text-gray-300 mb-6">
          <Info size={40} />
        </div>
        <h3 className="text-xl font-[500] text-gray-900 mb-2">Record Not Found</h3>
        <p className="text-gray-400 text-sm mb-8">The health record you're looking for doesn't exist or has been moved.</p>
        <button 
          onClick={() => navigate(-1)}
          className="px-8 py-4 bg-gray-900 text-white rounded-[1.5rem] font-bold text-xs uppercase"
        >
          Go Back
        </button>
      </div>
    );
  }

  const weightDiffNum = previousRecord ? (record.weight - previousRecord.weight) : 0;
  const weightDiff = weightDiffNum.toFixed(1);
  const isLoss = weightDiffNum < 0;
  const isGain = weightDiffNum > 0;
  const isNeutral = weightDiffNum === 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="pb-12 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-[500] text-gray-900 text-center">Health Report</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase text-center">{record.date}</p>
        </div>
        <div className="w-10" />
      </div>

      {/* Main Stats Card */}
      <motion.div 
        variants={itemVariants}
        className="bg-gray-900 rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Activity size={120} strokeWidth={1} />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
              <Calendar size={24} className="text-brand-primary" />
            </div>
            <div>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider">Clinical Log</p>
              <h2 className="text-xl font-[500]">{record.date}</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-white/40 text-[10px] font-bold uppercase mb-2">Weight</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-[500]">{record.weight}</span>
                <span className="text-xs font-[500] text-white/40">KG</span>
              </div>
            </div>
            <div>
              <p className="text-white/40 text-[10px] font-bold uppercase mb-2">Height</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-[500]">{record.height}</span>
                <span className="text-xs font-[500] text-white/40">CM</span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary/20 flex items-center justify-center text-brand-primary">
                <Target size={24} />
              </div>
              <div>
                <p className="text-white/40 text-[10px] font-bold uppercase leading-none mb-1">BMI Score</p>
                <h4 className="text-2xl font-[500]">{record.bmi}</h4>
              </div>
            </div>
            <span className={`text-[11px] font-[500] uppercase px-4 py-2 rounded-2xl ${
              record.status === 'Normal' ? 'bg-green-500 text-white' : 
              record.status === 'Underweight' ? 'bg-blue-500 text-white' : 'bg-orange-500 text-white'
            }`}>
              {record.status}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Comparison Section */}
      <motion.section variants={itemVariants} className="space-y-4">
        <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Growth Analysis</h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex items-center justify-between group hover:border-brand-primary/10 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                isLoss ? 'bg-emerald-50 text-emerald-600' : 
                isGain ? 'bg-rose-50 text-rose-600' : 
                'bg-gray-50 text-gray-400'
              }`}>
                {isNeutral ? (
                  <Activity size={22} />
                ) : (
                  <TrendingUp size={24} className={isLoss ? 'rotate-180' : ''} />
                )}
              </div>
              <div>
                <h4 className="font-[500] text-gray-900 text-sm">Weight Change</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">
                  {previousRecord ? `Since ${previousRecord.date}` : 'Baseline Record'}
                </p>
              </div>
            </div>
            <div className={`text-xl font-[500] ${
              isLoss ? 'text-emerald-600' : 
              isGain ? 'text-rose-600' : 
              'text-gray-400'
            }`}>
              {!previousRecord ? '--' : (isGain ? '+' : '') + weightDiff} <span className="text-[10px] font-bold uppercase">kg</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Appointment Info (if available) */}
      {record.doctor_name && (
        <motion.section variants={itemVariants} className="space-y-4">
          <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Clinical Context</h3>
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-brand-primary flex items-center justify-center">
                <Heart size={24} />
              </div>
              <div>
                <h4 className="font-[500] text-gray-900 text-sm">{record.doctor_name}</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">{record.specialization || 'Specialist'}</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <div className="flex items-center gap-2 text-gray-400">
                <Clock size={14} />
                <span className="text-[10px] font-bold uppercase">Verified Record</span>
              </div>
              <ArrowRight size={16} className="text-gray-300" />
            </div>
          </div>
        </motion.section>
      )}

      {/* Smart Advice */}
      <motion.div variants={itemVariants} className="bg-brand-primary/5 p-6 rounded-[2.5rem] border border-brand-primary/10 flex gap-4">
        <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-200">
          <Info size={20} />
        </div>
        <div>
          <h4 className="text-gray-900 font-[500] text-sm mb-1">Health Recommendation</h4>
          <p className="text-gray-500 text-[11px] leading-relaxed italic">
            {record.status === 'Normal' 
              ? "Your statistics are optimal. Continue your current lifestyle and dietary habits to maintain this balance."
              : record.status === 'Underweight'
              ? "Focus on nutrient-dense meals and strength training to build healthy muscle mass safely."
              : "Consider increasing daily physical activity and monitoring caloric intake to reach your target range."}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TimelineDetail;
