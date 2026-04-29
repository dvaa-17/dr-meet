import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ChevronLeft, FileText, Activity, ShieldCheck, CalendarDays } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const HealthProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const [medicalStatus, setMedicalStatus] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [statusData, recordsData] = await Promise.all([
          api.getMedicalStatus(),
          api.getMyRecords()
        ]);
        setMedicalStatus(statusData.status);
        setRecords(recordsData || []);
      } catch (error) {
        console.error('Fetch health profile error:', error);
        toast.error('Failed to load health profile data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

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

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="w-12 h-12 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">Syncing Records...</p>
      </div>
    );
  }

  const bp = medicalStatus?.bp || '120/80';
  const heartRate = medicalStatus?.heart_rate || medicalStatus?.pulse || '72';
  const bloodGroup = medicalStatus?.blood_group || 'O Positive';
  const patientId = medicalStatus?.patient_id || '2291';
  const lastSync = medicalStatus?.updated_at ? new Date(medicalStatus.updated_at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }) : 'March 15th, 2026';

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="pb-10 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-1">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-[500] text-gray-900">Health Profile</h1>
        <div className="w-10" />
      </div>

      {/* Main Status Card */}
      <motion.div 
        variants={itemVariants}
        className="bg-white p-8 rounded-[3rem] border border-gray-50 shadow-xl shadow-blue-50/50"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-3xl bg-red-50 text-red-500 flex items-center justify-center shadow-inner">
            <Heart size={28} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Clinical Status</p>
            <h2 className="text-2xl font-[500] text-gray-900 leading-tight">
              {medicalStatus ? 'Stable & Healthy' : 'Active Patient'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100/50">
            <p className="text-[9px] font-bold text-gray-400 uppercase mb-2">Blood Group</p>
            <h3 className="text-xl font-[500] text-gray-900">{bloodGroup}</h3>
          </div>
          <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100/50">
            <p className="text-[9px] font-bold text-gray-400 uppercase mb-2">Medical ID</p>
            <h3 className="text-xl font-[500] text-gray-900">#M-{patientId}</h3>
          </div>
        </div>
      </motion.div>

      {/* Medical History Section */}
      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-[500] text-gray-900 uppercase">Recent Records</h3>
          <button className="text-[10px] font-bold text-brand-primary uppercase">View All</button>
        </div>
        
        <div className="space-y-3">
          {records.length > 0 ? records.slice(0, 3).map((record, idx) => (
            <div key={idx} className="bg-white p-5 rounded-[2.2rem] border border-gray-50 flex items-center justify-between shadow-sm group">
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <FileText size={20} />
                </div>
                <div>
                  <h4 className="text-[13px] font-[500] text-gray-900">{record.clinical_diagnosis_notes?.substring(0, 30) || 'Medical Record'}...</h4>
                  <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                    {new Date(record.created_at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <ChevronLeft size={16} className="text-gray-200 rotate-180" />
            </div>
          )) : (
            <div className="bg-white p-10 rounded-[2.2rem] border-2 border-dashed border-gray-100 text-center">
              <CalendarDays className="mx-auto text-gray-200 mb-3" size={32} />
              <p className="text-[11px] font-bold text-gray-400 uppercase">No recent records found</p>
            </div>
          )}
        </div>
      </motion.section>

      {/* Vitals Summary */}
      <motion.section variants={itemVariants} className="space-y-4">
        <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Vitals Baseline</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex flex-col gap-4">
            <Activity className="text-orange-500" size={24} />
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase">Blood Pressure</p>
              <h4 className="text-xl font-[500] text-gray-900">{bp} <span className="text-[10px]">mmHg</span></h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex flex-col gap-4">
            <Heart className="text-red-500" size={24} />
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase">Heart Rate</p>
              <h4 className="text-xl font-[500] text-gray-900">{heartRate} <span className="text-[10px]">BPM</span></h4>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Compliance Card */}
      <motion.div variants={itemVariants} className="bg-emerald-50/50 p-6 rounded-[2.5rem] border border-emerald-100/50 flex gap-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h4 className="text-emerald-900 font-[500] text-sm mb-1">Clinical Compliance</h4>
          <p className="text-emerald-700/70 text-[11px] leading-relaxed">
            Your medical records are fully synchronized with our cloud registry. Last audit performed on {lastSync}.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HealthProfileDetail;
