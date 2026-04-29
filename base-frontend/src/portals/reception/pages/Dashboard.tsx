import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
   Search,
   Users,
   Plus,
   Calendar,
   ChevronRight,
   Activity,
   PlusCircle,
   QrCode,
   CheckCircle2,
   Stethoscope
} from 'lucide-react';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
   const navigate = useNavigate();
   const [searchQuery, setSearchQuery] = useState('');
   const [activeQR, setActiveQR] = useState<any>(null);
   const [appointments, setAppointments] = useState<any[]>([]);
   const [searchResults, setSearchResults] = useState<any[]>([]);
   const [, setIsLoading] = useState(true);
   const [staffCount, setStaffCount] = useState(0);
   const [showSuccessModal, setShowSuccessModal] = useState(false);
   const [checkedInPatient, setCheckedInPatient] = useState<any>(null);
   const [qrLoading, setQrLoading] = useState(true);
   const searchRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
         if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
            setSearchQuery('');
            setSearchResults([]);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
   }, []);

   useEffect(() => {
      const fetchAppointments = async () => {
         try {
            const data = await api.getTodayAppointments();
            const mapped = data.map((appt: any) => ({
               id: appt.id,
               patient_id: appt.patient_id,
               time: appt.appointment_timings || '10:00 AM',
               patient: appt.patient_name || 'Medical Case',
               doctor: appt.doctor_name || 'Specialist',
               status: appt.status === 'scheduled' ? 'Scheduled' :
                  appt.status === 'checked_in' ? 'Checked-In' :
                     appt.status.replace('-', ' ').replace('_', ' ').split(' ').map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
               type: appt.previous_visits > 0 ? 'Follow-up' : 'Consultation'
            }));
            setAppointments(mapped);

            // Authorized personnel synchronization pulse: fetch real-time staff status
            const staff = await api.getStaff();
            const activeDoctors = (staff.Doctors || []).filter((d: any) => d.status === 'Available' || d.status === 'In Session').length;
            const activePE = (staff['Pre-Examiners'] || []).filter((p: any) => p.status === 'Available' || p.status === 'In Session').length;
            setStaffCount(activeDoctors + activePE);
         } catch (error) {
            console.error("Failed to fetch dashboard data", error);
         } finally {
            setIsLoading(false);
         }
      };

      // Initial fetch
      fetchAppointments();

      // Authorized real-time synchronization pulse (3 seconds)
      const pulseInterval = setInterval(fetchAppointments, 3000);

      return () => clearInterval(pulseInterval);
   }, []);

   useEffect(() => {
      if (activeQR) setQrLoading(true);
   }, [activeQR]);

   useEffect(() => {
      const delayDebounceFn = setTimeout(async () => {
         if (searchQuery.length > 2) {
            const results = await api.searchPatients(searchQuery);
            setSearchResults(results);
         } else {
            setSearchResults([]);
         }
      }, 300);

      return () => clearTimeout(delayDebounceFn);
   }, [searchQuery]);

   const handleMarkArrived = async (appt: any) => {
      try {
         // Authorized check-in pulse: updating status in archival registry
         await api.updateAppointmentStatus(appt.id, 'checked_in');

         // Visual feedback: Sweet pop-up for registry confirmation
         toast.success(`${appt.patient} has been checked in successfully!`, {
            style: {
               borderRadius: '1.5rem',
               background: '#F0FDF4',
               color: '#166534',
               border: '1px solid #BBF7D0',
               fontSize: '12px',
               fontWeight: '600'
            },
            iconTheme: {
               primary: '#22C55E',
               secondary: '#FFFFFF',
            },
         });

         // Closing the arrival terminal without navigational disruption
         setActiveQR(null);
         setCheckedInPatient(appt);
         setShowSuccessModal(true);
      } catch (err) {
         console.error("Check-in pulse failed", err);
         toast.error("Failed to complete check-in. Please try again.");
      }
   };

    const visibleAppointments = searchQuery.trim().length > 2
      ? appointments.filter((appt) => {
         const query = searchQuery.toLowerCase().trim();
         const patientName = (appt.patient || '').toLowerCase();
         const doctorName = (appt.doctor || '').toLowerCase();
         const pid = `pid-${String(appt.patient_id || '')}`.toLowerCase();

         const matchedResult = searchResults.some((p: any) => {
            const resultPid = `pid-${String(p.id || '')}`.toLowerCase();
            const resultName = (p.name || '').toLowerCase();
            const resultPhone = (p.phone || p.contact || '').toLowerCase();
            return resultPid === pid || resultName === patientName || resultPhone.includes(query);
         });

         return (matchedResult || patientName.includes(query) || doctorName.includes(query) || pid.includes(query)) && appt.status === 'Scheduled';
      })
      : appointments.filter(a => a.status === 'Scheduled');

   const QUICK_ACTIONS = [
      { label: 'Today\'s Appointments', icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50', count: appointments.length },
      { label: 'Staff', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50', count: staffCount },
      { label: 'New Appointment', icon: Plus, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
   ];

   return (
      <div className="space-y-12 pb-20 relative min-h-screen">
         <div className="space-y-12 px-2">
            {/* Authorized identification plane pulse */}
            <div className="flex items-start justify-between">
               <div className="flex items-start gap-4 sm:gap-6 shrink-0">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white flex items-center justify-center text-brand-primary border border-gray-100 shadow-sm shrink-0 transition-transform hover:scale-105">
                     <Activity size={32} strokeWidth={1.5} />
                  </div>
                  <div className="pt-1">
                     <h1 className="text-3xl font-medium text-gray-900 leading-none ">Reception Desk</h1>
                     <p className="text-base text-gray-600 mt-2 font-normal">Station 04 - East Wing</p>
                     <p className="text-[10px] text-brand-primary uppercase font-bold mt-2 ">Main Branch • Active Station</p>
                  </div>
               </div>

               <div className="hidden md:flex flex-col items-end pt-1">
                  <p className="text-[10px] text-gray-400 font-bold uppercase  mb-1 opacity-60">Clinic Pulse</p>
                  <p className="text-base font-medium text-gray-800">Station 04 - East Wing</p>
               </div>
            </div>

            {/* Registry Search Control pulse */}
            <div ref={searchRef} className="relative group max-w-5xl">
               <div className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary transition-all">
                  <Search size={24} strokeWidth={2} />
               </div>
               <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search PID, Mobile, or Name..."
                  className="w-full bg-white border border-gray-100/80 py-6 pl-16 pr-40 rounded-[2rem] text-lg placeholder:text-gray-300 focus:border-brand-primary/20 focus:shadow-2xl focus:shadow-gray-100/50 outline-none transition-all shadow-sm font-medium"
               />

               <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-4">
                  <div className="h-8 w-[1.5px] bg-gray-100" />
                  <button className="flex items-center gap-3 px-8 py-3.5 bg-gray-50/50 text-gray-400 rounded-2xl text-[10px] font-[500] uppercase  hover:bg-brand-primary hover:text-white transition-all border border-transparent shadow-sm hover:shadow-lg active:scale-95">
                     Scan ID
                     <Activity size={18} strokeWidth={2.5} />
                  </button>
               </div>

               <div className="relative">
                  <div className="relative z-10 max-w-4xl mx-auto">
                     {/* Search Results Dropdown */}
                     <AnimatePresence>
                        {searchQuery.length > 2 && (
                           <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-[calc(100%+12px)] left-0 right-0 bg-white border border-gray-100 rounded-2xl shadow-2xl p-4 z-50 space-y-1 overflow-hidden"
                           >
                              {searchResults.map((p) => (
                                 <button
                                    key={p.id}
                                    onClick={() => navigate(`/reception/patient/PID-${p.id}`)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-all group"
                                 >
                                    <div className="flex items-center gap-4">
                                       <div className="w-10 h-10 rounded-lg bg-gray-900 text-white flex items-center justify-center text-xs">
                                          {p.id}
                                       </div>
                                       <div className="text-left">
                                          <h4 className="text-gray-800 text-sm leading-none">{p.name}</h4>
                                          <p className="text-[9px] text-gray-400 mt-1 uppercase">PID-{p.id} • {p.phone || p.contact}</p>

                                          {appointments.some(a => String(a.patient_id) === String(p.id) && a.status === 'Checked-In') && (
                                             <div className="flex items-center gap-1.5 mt-2 bg-emerald-50 w-fit px-2 py-0.5 rounded-md border border-emerald-100/50">
                                                <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-[7px] font-[500] text-emerald-500 uppercase  leading-none">Checked-In</span>
                                             </div>
                                          )}
                                       </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                       <span className={`px-2 py-0.5 rounded-md text-[8px] uppercase transition-all ${p.type === 'Premium' ? 'bg-orange-50 text-orange-500' : 'bg-gray-100 text-gray-400'}`}>
                                          {p.type}
                                       </span>
                                       <ChevronRight size={16} className="text-gray-200 group-hover:text-brand-primary transform group-hover:translate-x-1 transition-all" />
                                    </div>
                                 </button>
                              ))}
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               </div>
            </div>
         </div>

         {/* Front Desk Actions Row */}
         <div className="space-y-6">
            <div className="flex items-center gap-3 px-2">
               <PlusCircle size={20} className="text-gray-400" />
               <h3 className="text-lg text-gray-800">Front Desk Actions</h3>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
               {QUICK_ACTIONS.map((action, i) => (
                  <button
                     key={i}
                     onClick={() => {
                        if (action.label === 'New Appointment') navigate('/reception/new-appointment');
                        if (action.label === 'Staff') navigate('/reception/staff-availability');
                        if (action.label === "Today's Appointments") navigate('/reception/appointments');
                     }}
                     className="flex flex-col items-center justify-center gap-4 p-6 bg-white transition-all group overflow-hidden rounded-2xl border border-gray-50/50 hover:border-brand-primary/10 hover:shadow-xl hover:shadow-gray-100/50"
                  >
                     <div className={`w-12 h-12 rounded-xl ${action.bg} ${action.color} flex items-center justify-center transition-all group-hover:scale-110 shadow-sm border border-white`}>
                        <action.icon size={22} />
                     </div>
                     <div className="text-center group-hover:translate-y-[-2px] transition-transform duration-300">
                        <p className="text-xs font-semibold text-gray-700 leading-none">{action.label}</p>
                        {action.count && (
                           <p className="text-[10px] text-gray-400 mt-1.5 font-medium">{action.count} Active</p>
                        )}
                     </div>
                  </button>
               ))}
            </div>
         </div>

         {/* Today's Schedule - List Card View */}
         <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
               <div className="flex items-center gap-3">
                  <Calendar size={20} className="text-gray-400" />
                  <h3 className="text-lg text-gray-800">Today's Schedule</h3>
               </div>
               <button onClick={() => navigate('/reception/all-appointments')} className="text-[10px] text-brand-primary uppercase hover:underline font-semibold">View All</button>
            </div>

            <div className="grid grid-cols-1 gap-5">
               {visibleAppointments.map((appt) => (
                  <motion.div
                     layout
                     key={appt.id}
                     className="relative p-4 bg-white border border-gray-100/60 rounded-[2rem] hover:border-brand-primary/30 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.03)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                     {/* Left Side: Identity */}
                     <div className="flex items-center gap-4">
                        <div className="relative">
                           <div className="w-14 h-14 rounded-[1.25rem] bg-gray-50 flex flex-col items-center justify-center border border-gray-100 group-hover:bg-brand-primary/5 group-hover:border-brand-primary/10 transition-colors">
                              <span className="text-sm font-semibold text-gray-900 leading-none">{appt.time.split(' ')[0]}</span>
                              <span className="text-[8px] text-gray-400 mt-1 uppercase font-medium">{appt.time.split(' ')[1]}</span>
                           </div>
                        </div>

                        <div className="space-y-1">
                           <h4 className="text-base font-semibold text-gray-900">{appt.patient}</h4>
                           <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5 text-[9px] text-gray-500 font-medium">
                                 <div className="w-4 h-4 rounded-md bg-brand-primary/10 flex items-center justify-center">
                                    <Stethoscope size={9} className="text-brand-primary" />
                                 </div>
                                 Dr. {appt.doctor.includes('. ') ? appt.doctor.split('. ')[1] : appt.doctor}
                              </div>
                              <span className="w-1 h-1 rounded-full bg-gray-200" />
                              <span className="text-[9px] font-semibold text-brand-primary uppercase">{appt.type}</span>
                           </div>
                        </div>
                     </div>

                     {/* Right Side: Actions */}
                     <div className="flex items-center gap-3 sm:border-l sm:pl-4 border-gray-100">
                        <div className="hidden xs:flex flex-col items-end mr-1">
                           <span className="text-[8px] text-gray-400 uppercase font-medium mb-0.5">Status</span>
                           <div className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase border ${appt.status === 'Waiting' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                              appt.status === 'Checked-In' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                 'bg-gray-50 border-gray-100 text-gray-500'
                              }`}>
                              {appt.status}
                           </div>
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                           {appt.status === 'Scheduled' && (
                              <button
                                 onClick={() => setActiveQR(appt)}
                                 className="relative flex items-center gap-3 px-6 py-3 bg-gray-900 text-white rounded-xl text-[9px] font-bold uppercase transition-all hover:bg-brand-primary hover:shadow-xl hover:shadow-brand-primary/25 active:scale-95 group/check"
                              >
                                 <QrCode size={14} className="group-hover/check:rotate-12 transition-transform" />
                                 Check In
                              </button>
                           )}

                           <button
                              onClick={() => navigate(`/reception/patient/PID-${appt.patient_id}`)}
                              className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-white hover:text-brand-primary hover:border-brand-primary/20 transition-all border border-transparent shadow-sm hover:shadow-md"
                           >
                              <ChevronRight size={18} />
                           </button>
                        </div>
                     </div>
                  </motion.div>
               ))}

               {searchQuery.trim().length > 2 && visibleAppointments.length === 0 && (
                  <div className="py-16 text-center space-y-3 bg-white border border-gray-100/60 rounded-[2rem]">
                     <p className="text-sm font-semibold text-gray-900">No matching patients found</p>
                     <p className="text-[10px] uppercase text-gray-400">Try a different PID, mobile, or name</p>
                  </div>
               )}

               {searchQuery.trim().length <= 2 && visibleAppointments.length === 0 && (
                  <div className="py-16 text-center space-y-3 bg-white border border-gray-100/60 rounded-[2rem]">
                     <p className="text-sm font-semibold text-gray-900">No more check-ins</p>
                                       </div>
               )}
            </div>
         </div>

         {/* QR Arrival Modal */}
         <AnimatePresence>
            {activeQR && (
               <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
                  <motion.div
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     onClick={() => setActiveQR(null)}
                     className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                  />
                  <motion.div
                     initial={{ scale: 0.9, opacity: 0, y: 30 }}
                     animate={{ scale: 1, opacity: 1, y: 0 }}
                     exit={{ scale: 0.9, opacity: 0, y: 30 }}
                     className="relative w-full max-w-[340px] bg-white p-10 rounded-[3.5rem] text-center shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] z-10"
                  >
                     <div className="mb-10 text-center">
                        <h3 className="text-[22px] font-[500] text-slate-900 ">Check-in Terminal</h3>
                        <p className="text-[11px] text-slate-400 mt-2 font-semibold uppercase  leading-relaxed">
                           Scan to confirm arrival for <br />
                           <span className="text-slate-900">{activeQR.patient}</span>
                        </p>
                     </div>

                     <div className="relative group p-6 mb-10">
                        <div className="absolute inset-0 border-[3px] border-dashed border-slate-100 rounded-[3rem] group-hover:border-brand-primary/20 transition-colors" />
                        <div className="aspect-square bg-white rounded-[2.5rem] flex items-center justify-center relative shadow-sm border border-slate-100 p-8 overflow-hidden">
                           <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary/10 animate-[scan_2s_ease-in-out_infinite] z-20" />
                           {qrLoading && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-30 space-y-4">
                                 <div className="w-10 h-10 border-[3px] border-brand-primary/10 border-t-brand-primary rounded-full animate-spin" />
                                 <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">Generating Secure ID</p>
                              </div>
                           )}
                           <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=0&data=${encodeURIComponent(`${window.location.origin}/reception/appointment/${activeQR.id}`)}&t=${Date.now()}`}
                              onLoad={() => setQrLoading(false)}
                              alt="Arrival QR"
                              className={`w-full h-full object-contain relative z-10 transition-all duration-700 ${qrLoading ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}
                           />
                        </div>
                     </div>

                     <div className="space-y-4">
                        <button
                           onClick={() => handleMarkArrived(activeQR)}
                           className="w-full py-5 bg-[#0f172a] text-white rounded-3xl text-[10px] font-[500] uppercase  hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-100 active:scale-95"
                        >
                           <CheckCircle2 size={16} strokeWidth={3} />
                           SIMULATE SCAN SUCCESS
                        </button>
                        <button
                           onClick={() => setActiveQR(null)}
                           className="w-full py-4 text-[#94a3b8] hover:text-rose-500 font-[500] text-[10px] uppercase  transition-colors"
                        >
                           CANCEL CHECK-IN
                        </button>
                     </div>
                  </motion.div>
               </div>
            )}
         </AnimatePresence>

         {/* Check-in Success Pulse Modal */}
         <AnimatePresence>
            {showSuccessModal && checkedInPatient && (
               <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
                  <motion.div
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     onClick={() => setShowSuccessModal(false)}
                     className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                  />
                  <motion.div
                     initial={{ scale: 0.9, opacity: 0, y: 20 }}
                     animate={{ scale: 1, opacity: 1, y: 0 }}
                     exit={{ scale: 0.9, opacity: 0, y: 20 }}
                     className="relative w-full max-w-[400px] bg-white rounded-[3.5rem] p-12 text-center shadow-2xl z-10 overflow-hidden"
                  >
                     <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />

                     <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-500">
                        <CheckCircle2 size={48} strokeWidth={2.5} className="animate-[bounce_2s_infinite]" />
                     </div>

                     <div className="space-y-3 mb-10">
                        <h3 className="text-2xl font-[500] text-slate-900 leading-tight">Patient Verified</h3>
                        <p className="text-sm text-slate-400 font-medium">Registry updated for clinical progression</p>
                     </div>

                     <div className="bg-slate-50 rounded-[2.5rem] p-8 mb-10 border border-slate-100">
                        <p className="text-[10px] font-[500] text-slate-400 uppercase  mb-2">Authenticated Case</p>
                        <h4 className="text-xl font-bold text-slate-900">{checkedInPatient.patient}</h4>
                     </div>

                     <button
                        onClick={() => setShowSuccessModal(false)}
                        className="w-full py-5 bg-slate-900 text-white rounded-3xl text-[10px] font-[500] uppercase  hover:bg-black transition-all shadow-xl active:scale-95"
                     >
                        Confirm & Continue
                     </button>
                  </motion.div>
               </div>
            )}
         </AnimatePresence>
      </div>
   );
};

export default Dashboard;
