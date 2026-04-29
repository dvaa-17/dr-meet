import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
   Activity,
   Clock,
   MapPin,
   Phone,
   User,
   ArrowLeft,
   FileText,
   History,
   Plus,
   FileEdit,
   ClipboardList,
   Scissors,
   CheckCircle2
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

const PatientDetails: React.FC = () => {
   const { id } = useParams();
   const navigate = useNavigate();
   const [activeTab, setActiveTab] = useState('Timeline');
   const [patient, setPatient] = useState<any>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const fetchPatient = async () => {
         try {
            if (!id) return;
            const cleanId = id.replace('PID-', '');
            const data = await api.getPatientDetails(cleanId);

            const calculateAge = (dob: string | null) => {
               if (!dob) return 'N/A';
               const birthDate = new Date(dob);
               const today = new Date();
               let age = today.getFullYear() - birthDate.getFullYear();
               const m = today.getMonth() - birthDate.getMonth();
               if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                  age--;
               }
               return age;
            };

            const formatted = {
               id: data.id,
               name: data.name,
               age: data.age || calculateAge(data.dob),
               dob: data.dob || null,
               gender: data.sex || 'N/A',
               contact: data.phone || 'N/A',
               location: data.city && data.state ? `${data.city}, ${data.state}` : data.city || data.state || 'Not Provided',
               lastVisit: data.history && data.history.length > 0 ? new Date(data.history[0].date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never',
               type: data.history && data.history.length > 2 ? 'Regular Patient' : 'New Patient',
               timeline: (data.history || []).map((h: any) => ({
                  id: h.id,
                  date: h.date ? new Date(h.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A',
                  day: h.date ? new Date(h.date).getDate() : '--',
                  month: h.date ? new Date(h.date).toLocaleDateString('en-GB', { month: 'short' }) : '---',
                  reason: h.reason || h.specialization || 'Consultation',
                  doctor: h.doctor || 'Specialist',
                  status: h.status || 'Completed',
                  type: h.specialization || 'Opd',
                  isToday: h.date ? new Date(h.date).toDateString() === new Date().toDateString() : false,
                  notes: h.notes || ''
               })),
               medical_status: data.medical_status,
               medical_records: data.medical_records || []
            };
            setPatient(formatted);
         } catch (err: any) {
            console.error('Fetch error:', err);
         } finally {
            setIsLoading(false);
         }
      };
      fetchPatient();
   }, [id]);

   if (isLoading) return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4 opacity-50">
         <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full" />
         <p className="text-[10px] font-medium uppercase  text-gray-400">Loading Clinical Identity...</p>
      </div>
   );

   if (!patient) return (
      <div className="flex flex-col items-center justify-center p-20 space-y-6">
         <div className="w-16 h-16 rounded-[1.5rem] bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
            <FileText size={24} />
         </div>
         <div className="text-center space-y-2">
            <h3 className="text-lg font-medium text-gray-900">Clinical Identity Not Found</h3>
            <p className="text-xs text-gray-400 max-w-[200px] mx-auto">The requested medical case identifier is not registered in the clinical archive.</p>
         </div>
         <button onClick={() => navigate('/reception')} className="px-6 py-2.5 bg-gray-900 text-white text-[10px] font-medium uppercase  rounded-xl hover:bg-brand-primary transition-all">
            Return to Dashboard
         </button>
      </div>
   );

   return (
      <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         className="max-w-[1240px] mx-auto space-y-10 pb-20 px-6"
      >
         {/* Navigation Header */}
         <div className="pt-6 flex items-center justify-between">
            <button
               onClick={() => navigate('/reception')}
               className="flex items-center gap-4 text-[#64748b] hover:text-[#0f172a] transition-all group"
            >
               <div className="w-11 h-11 rounded-xl bg-white border border-[#f1f5f9] flex items-center justify-center group-hover:shadow-sm transition-all">
                  <ArrowLeft size={18} />
               </div>
               <span className="text-[15px] font-medium">Back to Dashboard</span>
            </button>


         </div>

         {/* Patient Information Card */}
         <div className="bg-white border border-[#f1f5f9] rounded-[2.5rem] p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden">
            <div className="space-y-8 relative z-10">
               {/* Identity Header */}
               <div className="space-y-3">
                  <div className="flex items-center gap-4">
                     <span className="px-5 py-2 bg-[#f1f5f9] text-[#64748b] text-[10px] font-medium uppercase  rounded-xl">{patient.type}</span>
                     <span className="text-[11px] font-medium text-[#cbd5e1] uppercase  leading-none">{patient.id}</span>
                  </div>
                  <div className="flex items-center gap-6">
                     <h1 className="text-3xl font-medium text-[#0f172a] ">{patient.name}</h1>
                     {patient.timeline.some((h: any) => h.isToday && h.status && h.status !== 'scheduled') && (
                        <div className="flex items-center gap-2.5 px-4 py-1.5 bg-emerald-50 border border-emerald-100/50 rounded-full shadow-sm">
                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                           <span className="text-[10px] font-[500] text-emerald-600 uppercase  leading-none">Checked-In • Station Alpha</span>
                        </div>
                     )}
                  </div>
               </div>

               {/* Metadata Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                  <div className="space-y-2.5">
                     <p className="text-[10px] font-medium text-[#94a3b8] uppercase  flex items-center gap-3">
                        <Phone size={14} className="text-[#3b82f6]" strokeWidth={2.5} /> Contact
                     </p>
                     <p className="text-lg font-medium text-[#1e293b]">{patient.contact}</p>
                  </div>
                  <div className="space-y-2.5">
                     <p className="text-[10px] font-medium text-[#94a3b8] uppercase  flex items-center gap-3">
                        <User size={14} className="text-[#3b82f6]" strokeWidth={2.5} /> Demographic
                     </p>
                     <p className="text-lg font-medium text-[#1e293b]">{Number(patient.age) === 0 ? 'Newly Born' : `${patient.age} Y/O`} • {patient.gender}</p>
                  </div>
                  <div className="space-y-2.5">
                     <p className="text-[10px] font-medium text-[#94a3b8] uppercase  flex items-center gap-3">
                        <MapPin size={14} className="text-[#3b82f6]" strokeWidth={2.5} /> Location
                     </p>
                     <p className="text-lg font-medium text-[#1e293b]">{patient.location}</p>
                  </div>
                  <div className="space-y-2.5">
                     <p className="text-[10px] font-medium text-[#94a3b8] uppercase  flex items-center gap-3">
                        <Clock size={14} className="text-[#3b82f6]" strokeWidth={2.5} /> Last Visit
                     </p>
                     <p className="text-lg font-medium text-[#1e293b]">{patient.lastVisit}</p>
                  </div>
               </div>
            </div>
         </div>

         <div className="space-y-10">
            {/* Action Bar / Tabs */}
            <div className="flex items-center gap-4 overflow-x-auto pb-6 no-scrollbar">
               {[
                  { id: 'Timeline', label: 'Timeline', icon: Activity, color: 'text-[#3b82f6]', bg: 'bg-white border-[#f1f5f9]' },
                  { id: 'History', label: 'Hair History', icon: History, color: 'text-[#2563eb]', bg: 'bg-[#f0f7ff]' },
                  { id: 'Medical', label: 'EXM. DETAILS', icon: ClipboardList, color: 'text-[#059669]', bg: 'bg-[#f0fdf4]' },
                  { id: 'Hair', label: 'Hair Stage', icon: Scissors, color: 'text-[#d97706]', bg: 'bg-[#fffbeb]' },
                  { id: 'Notes', label: 'Doctor Notes', icon: FileEdit, color: 'text-[#7c3aed]', bg: 'bg-[#f5f3ff]' },
               ].map((btn) => (
                  <button
                     key={btn.id}
                     onClick={() => setActiveTab(btn.id)}
                     className={`flex flex-col items-center justify-center p-5 rounded-[1.2rem] border-2 transition-all w-[125px] h-[125px] shrink-0 group ${activeTab === btn.id
                        ? `bg-white border-slate-200 shadow-xl shadow-gray-100/50 scale-[1.02]`
                        : `border-transparent hover:bg-white hover:border-slate-100 hover:shadow-xl hover:shadow-gray-200/50 ${btn.bg}`
                        }`}
                  >
                     <div className={`w-12 h-12 rounded-xl bg-white mb-4 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${btn.color}`}>
                        <btn.icon size={20} strokeWidth={2.5} />
                     </div>
                     <span className="text-[9px] font-medium text-[#0f172a] uppercase  text-center leading-tight">{btn.label}</span>
                  </button>
               ))}
            </div>

            {activeTab === 'Timeline' && (
               <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
               >
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100/50">
                     <h3 className="text-xs sm:text-sm font-medium text-gray-900 uppercase">Treatment Timeline</h3>
                  </div>

                  <div className="space-y-3.5 sm:space-y-4">
                     {patient.timeline.length === 0 ? (
                        <div className="p-10 text-center text-gray-400 font-medium">No medical sessions recorded in the primary archive.</div>
                     ) : (
                        patient.timeline.map((visit: any, i: number) => (
                           <div
                              key={i}
                              className="flex flex-col sm:flex-row items-center justify-between p-3 sm:p-4 bg-slate-50/80 border-2 border-gray-100 rounded-[1.2rem] hover:bg-white hover:border-brand-primary/10 hover:shadow-2xl hover:shadow-gray-200/50 transition-all group cursor-pointer space-y-3 sm:space-y-0"
                           >
                              <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto">
                                 {/* Date Box */}
                                 <div className="flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl border border-gray-50 group-hover:border-brand-primary/5 transition-colors shadow-sm shrink-0">
                                    <span className="text-[6px] sm:text-[8px] font-bold text-slate-400 uppercase  mb-0.5">{visit.month}</span>
                                    <span className="text-base sm:text-lg font-medium text-slate-900 leading-none">{visit.day}</span>
                                 </div>

                                 {/* Content */}
                                 <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                       <h4 className="text-base sm:text-lg font-medium text-slate-900  leading-tight uppercase">{visit.reason}</h4>
                                       <span className="px-2 py-0.5 bg-slate-100 text-[#64748b] text-[6px] font-bold uppercase  rounded-md shrink-0">{visit.type}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-brand-primary">
                                       <div className="w-1 h-1 rounded-full bg-brand-primary" />
                                       <span className="text-[7px] sm:text-[9px] font-bold uppercase  leading-none">
                                          {visit.doctor.toUpperCase().startsWith('DR.') ? visit.doctor : `DR. ${visit.doctor}`}
                                       </span>
                                    </div>
                                 </div>
                              </div>

                              <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2.5 sm:pt-0 border-gray-100/50">
                                 <div className="text-left sm:text-right space-y-0.5">
                                    <p className="text-[7px] sm:text-[8px] font-bold text-emerald-500 uppercase  leading-none">Clinical Report</p>
                                    <p className="text-[7px] sm:text-[9px] font-bold text-slate-300 italic  leading-none">Available Now</p>
                                 </div>
                                 <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#111827] text-white flex items-center justify-center hover:bg-brand-primary transition-all shadow-xl active:scale-95 shrink-0">
                                    <FileText size={14} />
                                 </button>
                              </div>
                           </div>
                        ))
                     )}
                  </div>

                  {/* Archive Placeholder */}
                  <div className="p-8 sm:p-10 border-2 border-dashed border-gray-100 rounded-[2rem] sm:rounded-[2.5rem] bg-gray-50/30 flex flex-col items-center text-center space-y-4">
                     <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-300">
                        <History size={20} />
                     </div>
                     <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-900 uppercase leading-none">Load 2025 Archive</p>
                        <p className="text-[9px] font-medium text-gray-400 mt-2 max-w-xs">Access historical clinical notes and previous prescriptions from the last year</p>
                     </div>
                     <button className="px-5 py-2.5 bg-white border border-gray-200 text-gray-500 rounded-xl text-[9px] font-medium uppercase hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all">
                        View Archive
                     </button>
                  </div>
               </motion.div>
            )}

            {activeTab === 'Medical' && (
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden">
                     <div className="flex items-center gap-4 mb-12">
                        <div className="w-10 h-10 rounded-xl bg-[#f0fdf4] flex items-center justify-center text-[#059669]">
                           <ClipboardList size={20} />
                        </div>
                        <h3 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider">Pre-Examiner Assessment Details</h3>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                           { 
                              label: 'SCALP LAXITY', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.laxity) || 'Grade 2 (Normal)' 
                           },
                           { 
                              label: 'MINIATURIZATION', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.miniaturization) || '35% at Crown' 
                           },
                           { 
                              label: 'PULL TEST', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.pull_test) || 'Negative (Stable)' 
                           },
                           { 
                              label: 'FOLLICULAR UNITS', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.follicular_units) || '1-2 hairs/unit' 
                           },
                           { 
                              label: 'SCALP SEBUM', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.sebum) || 'Moderate Oiliness' 
                           },
                           { 
                              label: 'INFLAMMATION', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.inflammation) || 'Mild Erythema' 
                           },
                           { 
                              label: 'FOLLICULITIS', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.folliculitis) || 'Absent' 
                           },
                           { 
                              label: 'HAIR TEXTURE', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.texture) || 'Fine / Silky' 
                           },
                           { 
                              label: 'THINNING PATTERN', 
                              value: (typeof patient.medical_status?.scalp_analysis === 'object' && patient.medical_status?.scalp_analysis?.pattern) || 'Diffuse Pattern' 
                           },
                        ].map((card, i) => (
                           <div 
                              key={i} 
                              className="bg-[#f0fdf4]/40 border border-[#dcfce7] rounded-[2rem] p-6 h-[120px] flex flex-col relative group hover:bg-white hover:border-emerald-200 transition-all shadow-sm hover:shadow-xl hover:shadow-emerald-100/20"
                           >
                              <div className="flex justify-between items-start">
                                 <span className="text-[7.5px] font-bold text-emerald-600/70 uppercase tracking-widest whitespace-nowrap">{card.label}</span>
                                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] mt-1 shrink-0 ml-2" />
                              </div>
                              <div className="mt-2">
                                 <p className="text-[15px] font-bold text-slate-900 leading-tight">
                                    {card.value}
                                 </p>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </motion.div>
            )}

            {activeTab === 'History' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="bg-slate-50/80 border border-gray-100 rounded-[1.2rem] p-8 hover:bg-white transition-all shadow-sm hover:shadow-md">
                     <h3 className="text-sm font-medium uppercase flex items-center gap-2 mb-6 text-gray-900 ">
                        <History size={16} className="text-blue-500" /> Patient Hair History Archive
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 bg-white rounded-2xl border border-gray-50 shadow-sm">
                           <p className="text-[8px] text-gray-400 font-bold uppercase mb-2">Condition</p>
                           <p className="text-sm font-medium text-gray-900">{patient.medical_status?.hair_condition || 'Not Recorded'}</p>
                        </div>
                        <div className="p-6 bg-white rounded-2xl border border-gray-50 shadow-sm">
                           <p className="text-[8px] text-gray-400 font-bold uppercase mb-2">Pigmentation</p>
                           <p className="text-sm font-medium text-gray-900">{patient.medical_status?.hair_color || 'Not Recorded'}</p>
                        </div>
                        <div className="p-6 bg-white rounded-2xl border border-gray-50 shadow-sm">
                           <p className="text-[8px] text-gray-400 font-bold uppercase mb-2">Texture Type</p>
                           <p className="text-sm font-medium text-gray-900">{patient.medical_status?.hair_type || 'Not Recorded'}</p>
                        </div>
                     </div>
                     {patient.medical_status?.scalp_analysis && (
                        <div className="mt-6 p-6 bg-white rounded-2xl border border-gray-50 shadow-sm">
                           <p className="text-[8px] text-gray-400 font-bold uppercase mb-3">Scalp Analysis Notes</p>
                           <p className="text-xs text-gray-600 leading-relaxed">{typeof patient.medical_status.scalp_analysis === 'string' ? patient.medical_status.scalp_analysis : JSON.stringify(patient.medical_status.scalp_analysis)}</p>
                        </div>
                     )}
                  </div>
               </motion.div>
            )}

            {activeTab === 'Hair' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="bg-slate-50/80 border border-gray-100 rounded-[1.2rem] p-8 hover:bg-white transition-all shadow-sm hover:shadow-md">
                     <div className="flex items-center justify-between mb-8">
                        <h3 className="text-sm font-medium uppercase flex items-center gap-2 text-gray-900 ">
                           <Scissors size={16} className="text-amber-500" /> Hair Progression Stage
                        </h3>
                        <div className="px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-[10px] font-medium uppercase">Clinical Assessment {patient.medical_status?.pattern_stage || 'Not Staged'}</div>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                           { stage: 'Stage I', desc: 'Minimal recession' },
                           { stage: 'Stage II', desc: 'Slight recession' },
                           { stage: 'Stage III', desc: 'Deep recession' },
                           { stage: 'Stage III Vertex', desc: 'Vertex thinning' },
                           { stage: 'Stage IV', desc: 'Significant loss' },
                           { stage: 'Stage V', desc: 'Severe recession' },
                           { stage: 'Stage VI', desc: 'Large bald area' },
                           { stage: 'Stage VII', desc: 'Total vertex loss' }
                        ].map((item, idx) => {
                           const isActive = patient.medical_status?.pattern_stage === item.stage;
                           return (
                              <div key={idx} className={`p-6 rounded-[1.2rem] border transition-all relative group ${isActive ? 'bg-amber-50 border-amber-200 shadow-lg scale-[1.02]' : 'bg-gray-50/50 border-gray-100 hover:bg-white hover:border-gray-200 hover:shadow-md'}`}>
                                 <div className={`w-10 h-10 rounded-2xl mb-4 flex items-center justify-center text-[10px] font-medium ${isActive ? 'bg-white text-amber-600 shadow-sm' : 'bg-white text-gray-400'}`}>
                                    {item.stage}
                                 </div>
                                 <div className="flex-1">
                                    <p className={`text-xs sm:text-sm font-medium mb-1 ${isActive ? 'text-gray-900' : 'text-gray-600'}`}>{item.stage} Classification</p>
                                    <p className={`text-[11px] sm:text-xs leading-relaxed ${isActive ? 'text-gray-500' : 'text-gray-400'}`}>{item.desc}</p>
                                 </div>
                                 {isActive && (
                                    <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-brand-primary flex items-center justify-center text-white shadow-sm">
                                       <CheckCircle2 size={12} />
                                    </div>
                                 )}
                              </div>
                           );
                        })}
                     </div>
                  </div>
               </motion.div>
            )}

            {activeTab === 'Notes' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="bg-slate-50/80 border border-gray-100 rounded-[1.2rem] p-8 hover:bg-white transition-all shadow-sm hover:shadow-md">
                     <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-medium uppercase flex items-center gap-2">
                           <FileEdit size={16} className="text-purple-500" /> Final Doctor Recommendations
                        </h3>
                        <button 
                           onClick={async () => {
                              if (!patient?.id) return;
                              try {
                                 await api.saveMedicalStatus({
                                    patient_id: patient.id,
                                    clinical_diagnosis_notes: ""
                                 });
                                 setPatient((prev: any) => ({
                                    ...prev,
                                    medical_status: {
                                       ...prev.medical_status,
                                       clinical_diagnosis_notes: ""
                                    }
                                 }));
                              } catch (err) {
                                 console.error("Failed to clear note:", err);
                              }
                           }}
                           className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-xl text-[10px] font-medium uppercase hover:bg-purple-100 transition-all"
                        >
                           <Plus size={14} /> Clear Note
                        </button>
                     </div>
                     <textarea
                        readOnly
                        className="w-full h-64 p-8 bg-white border border-gray-100 rounded-[1.2rem] text-base text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none font-medium leading-relaxed shadow-inner"
                        placeholder="No final doctor recommendations recorded yet..."
                        value={patient.medical_status?.clinical_diagnosis_notes || "No clinical diagnosis or doctor recommendations have been archived for this patient session yet."}
                     />
                  </div>
               </motion.div>
            )}
         </div>
      </motion.div>
   );
};

export default PatientDetails;
