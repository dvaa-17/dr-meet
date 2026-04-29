import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
   ArrowLeft,
   Stethoscope,
   History,
   Clipboard,
   FilePlus,
   Send,
   Plus,
   X,
   Search,
   CheckCircle2,
   AlertCircle,
   Activity,
   Heart,
   Droplets,
   Thermometer,
   Calendar
} from 'lucide-react';
const DoctorConsultation: React.FC = () => {
   const { id } = useParams();
   const isFullScreen = true;
   const navigate = useNavigate();
   const [activeTab, setActiveTab] = useState<'consult' | 'history' | 'labs'>('consult');

   // Mock State
   const [prescriptions, setPrescriptions] = useState([
      { id: 1, medicine: 'Amoxicillin 500mg', dosage: '1-0-1', duration: '5 Days', intake: 'After Food' }
   ]);
   const [newMedicine, setNewMedicine] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);

   const addMedicine = () => {
      if (!newMedicine) return;
      setPrescriptions([...prescriptions, {
         id: Date.now(),
         medicine: newMedicine,
         dosage: '1-0-1',
         duration: '3 Days',
         intake: 'After Food'
      }]);
      setNewMedicine('');
   };

   const removeMedicine = (id: number) => {
      setPrescriptions(prescriptions.filter(p => p.id !== id));
   };

   const handleSubmit = () => {
      setIsSubmitting(true);
      setTimeout(() => {
         setIsSubmitting(false);
         navigate('/doctor');
      }, 2000);
   };

   return (
      <div className={`flex flex-col h-full transition-all duration-500 ${isFullScreen ? 'gap-4 p-0' : 'gap-8 p-0'}`}>
         {/* Consultation Header */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
            <div className="flex items-center gap-4">
               <button
                  onClick={() => navigate('/doctor')}
                  className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-all shadow-sm"
               >
                  <ArrowLeft size={20} />
               </button>
               <div>
                  <div className="flex items-center gap-3">
                     <h1 className="text-2xl font-bold text-gray-900 leading-none">Consultation</h1>
                     <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase ">UID: {id}</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-400 mt-1 uppercase ">Active Session • Dr. Hemant Pathak</p>
               </div>
            </div>

            <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-14 w-full md:w-auto">
               {[
                  { id: 'consult', label: 'Consult', icon: Stethoscope },
                  { id: 'history', label: 'History', icon: History },
                  { id: 'labs', label: 'Labs', icon: Activity },
               ].map((tab) => (
                  <button
                     key={tab.id}
                     onClick={() => setActiveTab(tab.id as any)}
                     className={`flex-1 md:w-32 h-full flex items-center justify-center gap-2 rounded-xl text-[10px] font-bold uppercase  transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:bg-gray-50'
                        }`}
                  >
                     <tab.icon size={14} />
                     {tab.label}
                  </button>
               ))}
            </div>
         </div>

         <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0">

            {/* Left: Clinical Input Area */}
            <div className="lg:col-span-8 flex flex-col gap-6 overflow-y-auto no-scrollbar pb-10">

               <AnimatePresence mode="wait">
                  {activeTab === 'consult' && (
                     <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-6"
                     >
                        {/* Chief Complaints */}
                        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-blue-900/5">
                           <div className="flex items-center gap-3 mb-6">
                              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                                 <AlertCircle size={20} />
                              </div>
                              <h3 className="text-lg font-bold text-gray-900">Chief Complaints</h3>
                           </div>
                           <textarea
                              placeholder="Type patient's complaints here (e.g., Shortness of breath since 2 days, chest pain...)"
                              className="w-full h-32 p-6 bg-gray-50 border border-transparent focus:border-blue-100 focus:bg-white rounded-[2rem] text-sm font-medium text-gray-600 outline-none transition-all placeholder:text-gray-300 resize-none"
                           />
                        </div>

                        {/* Diagnosis */}
                        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-blue-900/5">
                           <div className="flex items-center gap-3 mb-6">
                              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                                 <Clipboard size={20} />
                              </div>
                              <h3 className="text-lg font-bold text-gray-900">Diagnosis & Clinical Notes</h3>
                           </div>
                           <textarea
                              placeholder="Clinical findings and diagnosis..."
                              className="w-full h-32 p-6 bg-gray-50 border border-transparent focus:border-blue-100 focus:bg-white rounded-[2rem] text-sm font-medium text-gray-600 outline-none transition-all placeholder:text-gray-300 resize-none"
                           />
                        </div>

                        {/* Digital Prescription */}
                        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-blue-900/5">
                           <div className="flex items-center justify-between mb-6">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                                    <FilePlus size={20} />
                                 </div>
                                 <h3 className="text-lg font-bold text-gray-900">Digital Prescription</h3>
                              </div>
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase ">{prescriptions.length} Meds</span>
                           </div>

                           {/* Add Med */}
                           <div className="flex gap-4 mb-8">
                              <div className="flex-1 relative">
                                 <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                 <input
                                    type="text"
                                    value={newMedicine}
                                    onChange={(e) => setNewMedicine(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addMedicine()}
                                    placeholder="Search Brand or Generic Name..."
                                    className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent focus:border-emerald-100 focus:bg-white rounded-2xl text-sm font-bold text-gray-900 outline-none transition-all placeholder:text-gray-300"
                                 />
                              </div>
                              <button
                                 onClick={addMedicine}
                                 className="w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100"
                              >
                                 <Plus size={24} />
                              </button>
                           </div>

                           {/* Medication List */}
                           <div className="space-y-3">
                              {prescriptions.map((med) => (
                                 <div key={med.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-gray-50/50 border border-gray-50 rounded-[1.8rem] group">
                                    <div className="flex items-center gap-4">
                                       <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                       <div>
                                          <p className="text-sm font-bold text-gray-900">{med.medicine}</p>
                                          <p className="text-[10px] font-bold text-gray-400 uppercase  mt-0.5">{med.intake} • {med.duration}</p>
                                       </div>
                                    </div>
                                    <div className="flex items-center gap-6 mt-4 md:mt-0">
                                       <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100">
                                          <span className="text-[10px] font-bold text-gray-400 uppercase ">Dosage</span>
                                          <span className="text-xs font-bold text-gray-900">{med.dosage}</span>
                                       </div>
                                       <button
                                          onClick={() => removeMedicine(med.id)}
                                          className="text-gray-300 hover:text-red-500 transition-colors"
                                       >
                                          <X size={18} />
                                       </button>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        </div>

                        {/* Footer Stats & Submit */}
                        <div className="flex flex-col md:flex-row md:items-center gap-4 py-4">
                           <div className="flex-1 p-6 bg-blue-50 border border-blue-100/50 rounded-[2rem] flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                 <Calendar size={20} className="text-blue-600" />
                                 <div className="text-left">
                                    <p className="text-[10px] font-bold text-blue-600 uppercase  leading-none mb-1">Schedule Follow-up</p>
                                    <p className="text-sm font-bold text-gray-700">Next 7 Days (March 19)</p>
                                 </div>
                              </div>
                              <button className="px-4 py-2 bg-white text-blue-600 rounded-xl text-[10px] font-bold uppercase  border border-blue-100">Change</button>
                           </div>
                           <button
                              onClick={handleSubmit}
                              disabled={isSubmitting}
                              className="h-20 px-10 bg-gray-900 text-white rounded-[2.2rem] hover:bg-black transition-all flex items-center justify-center gap-4 shadow-2xl shadow-gray-200 disabled:opacity-50"
                           >
                              {isSubmitting ? (
                                 <>
                                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full" />
                                    <span className="text-sm font-bold uppercase ">Finalizing...</span>
                                 </>
                              ) : (
                                 <>
                                    <span className="text-sm font-bold uppercase ">Sign & Send Prescription</span>
                                    <Send size={18} className="translate-y-[-1px]" />
                                 </>
                              )}
                           </button>
                        </div>
                     </motion.div>
                  )}

                  {activeTab === 'history' && (
                     <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border border-gray-100 shadow-xl"
                     >
                        <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                           <History size={32} className="text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">No Past Records Found</h3>
                        <p className="text-sm font-medium text-gray-400 mt-2 max-w-xs text-center">This patient appears to be visiting for the first time or records are being synced.</p>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>

            {/* Right: Patient Profile & Vitals */}
            <div className="lg:col-span-4 space-y-8 overflow-y-auto no-scrollbar pb-10">
               {/* Mini Profile Card */}
               <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-blue-900/5 text-center relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity" />
                  <div className="relative z-10">
                     <div className="w-24 h-24 mx-auto rounded-[2rem] bg-gray-50 border-4 border-white shadow-lg overflow-hidden mb-4 group-hover:scale-105 transition-transform">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Amitabh" alt="P" className="w-full h-full object-cover" />
                     </div>
                     <h2 className="text-xl font-bold text-gray-900">Amitabh Bachchan</h2>
                     <p className="text-[10px] font-bold text-blue-600 uppercase  mt-1">81 Years • Male • A+ Blood</p>

                     <div className="grid grid-cols-2 gap-3 mt-8">
                        <div className="p-4 bg-gray-50 rounded-2xl text-left border border-gray-100 group-hover:border-blue-100 transition-colors">
                           <p className="text-[9px] font-bold text-gray-400 uppercase  mb-1">Height</p>
                           <p className="text-sm font-bold text-gray-900">188 cm</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl text-left border border-gray-100 group-hover:border-blue-100 transition-colors">
                           <p className="text-[9px] font-bold text-gray-400 uppercase  mb-1">Weight</p>
                           <p className="text-sm font-bold text-gray-900">76 Kg</p>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Live Vitals (Pre-Exam Data) */}
               <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-blue-900/5">
                  <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
                           <Activity size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Clinical Vitals</h3>
                     </div>
                     <CheckCircle2 size={20} className="text-emerald-500" />
                  </div>

                  <div className="space-y-4">
                     {[
                        { icon: Heart, label: 'Heart Rate', value: '72', unit: 'BPM', color: 'text-red-500', bg: 'bg-red-50' },
                        { icon: Droplets, label: 'Blood Pressure', value: '128/84', unit: 'mmHg', color: 'text-blue-500', bg: 'bg-blue-50' },
                        { icon: Activity, label: 'Oxygen (SpO2)', value: '98', unit: '%', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                        { icon: Thermometer, label: 'Temperature', value: '98.6', unit: '°F', color: 'text-orange-500', bg: 'bg-orange-50' },
                     ].map((vital, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl shadow-sm hover:border-blue-100 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl ${vital.bg} ${vital.color} flex items-center justify-center`}>
                                 <vital.icon size={18} />
                              </div>
                              <span className="text-xs font-bold text-gray-500 uppercase ">{vital.label}</span>
                           </div>
                           <div className="text-right">
                              <p className="text-lg font-bold text-gray-900 leading-none">{vital.value}</p>
                              <p className="text-[8px] font-bold text-gray-400 uppercase  mt-1">{vital.unit}</p>
                           </div>
                        </div>
                     ))}
                  </div>

                  <p className="text-[9px] text-gray-400 font-bold uppercase  text-center mt-6">Taken at 18:32 • Staff: RM102</p>
               </div>
            </div>

         </div>
      </div>
   );
};

export default DoctorConsultation;
