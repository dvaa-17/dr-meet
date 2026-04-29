import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
   ArrowLeft,
   User,
   Stethoscope,
   Calendar,
   Clock,
   CheckCircle2,
   Activity,
   Printer,
   Share2
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

const AppointmentDetail: React.FC = () => {
   const { id } = useParams();
   const navigate = useNavigate();
   const [appointment, setAppointment] = useState<any>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const fetchAppointment = async () => {
         try {
            if (!id) return;
            const data = await api.getAppointmentDetails(id);
            setAppointment(data);
         } catch (err) {
            console.error('Failed to fetch appointment details:', err);
         } finally {
            setIsLoading(false);
         }
      };
      fetchAppointment();
   }, [id]);

   if (isLoading) return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4 opacity-50">
         <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full" />
         <p className="text-[10px] font-medium uppercase  text-gray-400">Loading Appointment Record...</p>
      </div>
   );

   if (!appointment) return (
      <div className="flex flex-col items-center justify-center p-20 space-y-6">
         <div className="w-16 h-16 rounded-[1.5rem] bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
            <Calendar size={24} />
         </div>
         <div className="text-center space-y-2">
            <h3 className="text-lg font-medium text-gray-900">Appointment Not Found</h3>
            <p className="text-xs text-gray-400 max-w-[200px] mx-auto">The requested clinical session identifier is not archived.</p>
         </div>
         <button onClick={() => navigate('/reception')} className="px-6 py-2.5 bg-gray-900 text-white text-[10px] font-medium uppercase  rounded-xl hover:bg-brand-primary transition-all">
            Return to Dashboard
         </button>
      </div>
   );

   return (
      <motion.div
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         className="max-w-4xl mx-auto space-y-12 pb-20 px-6 pt-10"
      >
         {/* Navigation Header */}
         <div className="flex items-center justify-between">
            <button
               onClick={() => navigate('/reception')}
               className="flex items-center gap-4 text-[#64748b] hover:text-[#0f172a] transition-all group"
            >
               <div className="w-11 h-11 rounded-xl bg-white border border-[#f1f5f9] flex items-center justify-center group-hover:shadow-sm transition-all">
                  <ArrowLeft size={18} />
               </div>
               <span className="text-[15px] font-medium ">Return to Dashboard</span>
            </button>

            <div className="flex items-center gap-3">
               <button className="p-3 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/5 rounded-xl transition-all">
                  <Printer size={20} />
               </button>
               <button className="p-3 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/5 rounded-xl transition-all">
                  <Share2 size={20} />
               </button>
            </div>
         </div>

         {/* Clinical Session Summary Card */}
         <div className="bg-white border border-[#f1f5f9] rounded-[3rem] p-10 sm:p-14 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.02)] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10">
               <div className="flex flex-col items-end gap-2">
                  <div className="text-[10px] font-[500] text-emerald-500 uppercase  bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100 flex items-center gap-2">
                     <CheckCircle2 size={12} />
                     Checked In
                  </div>
                  <p className="text-[10px] font-medium text-slate-300 uppercase  mt-1">ID: APT-{appointment.id}</p>
               </div>
            </div>

            <div className="space-y-12 relative z-10">
               {/* Identity Section */}
               <div className="space-y-10">
                  <div className="space-y-4">
                     <div className="flex items-center gap-3 text-brand-primary">
                        <User size={20} strokeWidth={2.5} />
                        <span className="text-[10px] font-[500] uppercase ">Patient Identity</span>
                     </div>
                     <h1 className="text-[40px] font-medium text-[#0f172a]  leading-tight">
                        {appointment.patient_name}
                     </h1>
                  </div>

                  <div className="h-px bg-slate-50 w-full" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     {/* Attending Physician */}
                     <div className="space-y-4">
                        <div className="flex items-center gap-3 text-slate-400">
                           <Stethoscope size={18} strokeWidth={2.5} />
                           <span className="text-[10px] font-[500] uppercase ">Attending Physician</span>
                        </div>
                        <div className="space-y-1">
                           <p className="text-2xl font-medium text-slate-900 leading-none">
                              Dr. {appointment.doctor_name || 'Specialist'}
                           </p>
                           <p className="text-xs text-slate-400 font-medium ">
                              {appointment.specialization || 'Clinical Specialist'}
                           </p>
                        </div>
                     </div>

                     {/* Schedule Markers */}
                     <div className="space-y-4">
                        <div className="flex items-center gap-3 text-slate-400">
                           <Clock size={18} strokeWidth={2.5} />
                           <span className="text-[10px] font-[500] uppercase ">Session Markers</span>
                        </div>
                        <div className="flex items-center gap-8">
                           <div className="space-y-1">
                              <p className="text-lg font-medium text-slate-900 leading-none">
                                 {new Date(appointment.appointment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase ">Archival Date</p>
                           </div>
                           <div className="w-px h-10 bg-slate-100" />
                           <div className="space-y-1">
                              <p className="text-lg font-medium text-slate-900 leading-none">
                                 {appointment.appointment_timings}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase ">Clinical Slot</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Interaction Markers */}
               <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50 space-y-2">
                     <p className="text-[10px] font-[500] text-slate-400 uppercase  leading-none">Visit Type</p>
                     <p className="text-sm font-semibold text-slate-700">{appointment.previous_visits > 0 ? 'Follow-up' : 'First Consultation'}</p>
                  </div>
                  <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50 space-y-2">
                     <p className="text-[10px] font-[500] text-slate-400 uppercase  leading-none">Payment Amount</p>
                     <p className="text-sm font-semibold text-slate-700">₹{appointment.payment_amount}</p>
                  </div>
                  <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50 space-y-2">
                     <p className="text-[10px] font-[500] text-slate-400 uppercase  leading-none">Vitals Pipeline</p>
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                        <p className="text-sm font-semibold text-slate-700">Awaiting Triage</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Secondary Navigation */}
         <div className="flex justify-center">
            <button
               onClick={() => navigate(`/reception/patient/PID-${appointment.patient_id}`)}
               className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-[500] text-slate-500 uppercase  hover:border-brand-primary hover:text-brand-primary hover:shadow-xl hover:shadow-gray-100 transition-all active:scale-95"
            >
               <Activity size={16} />
               View Full Medical Profile
            </button>
         </div>
      </motion.div>
   );
};

export default AppointmentDetail;
