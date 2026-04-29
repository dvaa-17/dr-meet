import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
   ArrowLeft,
   User,
   Phone,
   MapPin,
   Calendar,
   ChevronRight,
   CheckCircle2,
   Mail,
   Info,
   Heart,
   ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../../shared/lib/api';

const STATES = [
   { name: 'Madhya Pradesh', cities: ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur'] },
   { name: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'] },
   { name: 'Delhi', cities: ['New Delhi', 'North Delhi', 'South Delhi'] },
   { name: 'Karnataka', cities: ['Bengaluru', 'Mysuru', 'Hubballi'] },
];

const RegisterPatient: React.FC = () => {
   const navigate = useNavigate();
   const [step, setStep] = useState(1);
   const [formData, setFormData] = useState({
      firstName: '',
      lastName: '',
      mobile: '',
      email: '',
      dob: '',
      gender: '',
      bloodGroup: '',
      state: '',
      city: '',
      pincode: '',
      address: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
   });

   const calculateAge = (dob: string) => {
      if (!dob) return null;
      const birthDate = new Date(dob);
      if (isNaN(birthDate.getTime())) return null;

      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
         age--;
      }
      return age;
   };

   const nextStep = () => setStep(s => s + 1);
   const prevStep = () => setStep(s => s - 1);

   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      let sanitizedValue = value;
      if (['mobile', 'emergencyContactPhone', 'pincode'].includes(name)) {
         sanitizedValue = value.replace(/[^0-9]/g, '');
      }

      setFormData(prev => ({
         ...prev,
         [name]: sanitizedValue,
         ...(name === 'state' ? { city: '' } : {}) // Reset city if state changes
      }));
   };

   const handleComplete = async () => {
      try {
         const patientName = `${formData.firstName} ${formData.lastName}`.trim();
         const age = calculateAge(formData.dob) || 18;

         await api.registerPatient({
            name: patientName,
            phone: formData.mobile,
            sex: (formData.gender?.toLowerCase() || 'male') as 'male' | 'female',
            age: age,
            email: formData.email,
            dob: formData.dob,
            state: formData.state,
            city: formData.city,
            address: formData.address,
            emergencyContactName: formData.emergencyContactName,
            emergencyContactPhone: formData.emergencyContactPhone,
            bloodGroup: formData.bloodGroup
         });

         toast.success('Patient Registered Successfully!', {
            duration: 4000,
            style: {
               borderRadius: '1rem',
               background: '#111827',
               color: '#fff',
               fontSize: '11px',
               fontWeight: '600',
               textTransform: 'uppercase',
               border: '1px solid rgba(255,255,255,0.1)'
            },
            iconTheme: {
               primary: '#10b981',
               secondary: '#fff',
            },
         });
         navigate('/reception');
      } catch (error: any) {
         toast.error(error.message || 'Clinical registration failed. Verify data integrity.');
      }
   };

   return (
      <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         className="max-w-4xl mx-auto space-y-8 pb-20"
      >
         {/* Top Bar */}
         <div className="flex items-center justify-between">
            <button
               onClick={() => step > 1 ? prevStep() : navigate('/reception')}
               className="flex items-center gap-2 text-gray-500 hover:text-brand-primary transition-all group"
            >
               <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center group-hover:shadow-md transition-all">
                  <ArrowLeft size={18} />
               </div>
               <span className="text-sm font-medium">
                  {step === 1 ? 'Back to Dashboard' : 'Previous Step'}
               </span>
            </button>
            <div className="flex flex-col items-end">
               <p className="text-[10px] font-bold text-gray-400 uppercase  mb-2">Registration Progress</p>
               <div className="flex items-center gap-2">
                  {[1, 2, 3].map((i) => (
                     <div
                        key={i}
                        className={`h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'w-10 bg-brand-primary' : 'w-2 bg-gray-200'
                           }`}
                     />
                  ))}
               </div>
            </div>
         </div>

         <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 sm:p-12 shadow-sm min-h-[550px] flex flex-col">
            <AnimatePresence mode="wait">
               {/* Step 1: Primary Information */}
               {step === 1 && (
                  <motion.div
                     key="step1"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-10 flex-1"
                  >
                     <div className="space-y-2">
                        <h2 className="text-2xl font-semibold text-gray-900 leading-tight">Primary Information</h2>
                        <p className="text-sm text-gray-400 font-medium">Enter the fundamental contact details for the new patient profile</p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <User size={12} className="text-brand-primary" /> First Name
                           </label>
                           <input
                              type="text"
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              placeholder="e.g. Aditya"
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <User size={12} className="text-brand-primary" /> Last Name
                           </label>
                           <input
                              type="text"
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              placeholder="e.g. Verma"
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <Phone size={12} className="text-brand-primary" /> Mobile Number
                           </label>
                           <input
                              type="tel"
                              name="mobile"
                              value={formData.mobile}
                              onChange={handleInputChange}
                              placeholder="+91 00000 00000"
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <Mail size={12} className="text-brand-primary" /> Email Address
                           </label>
                           <input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="aditya@example.com"
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                     </div>

                     <div className="pt-6 border-t border-gray-50">
                        <button
                           onClick={nextStep}
                           disabled={!formData.firstName || !formData.lastName || !formData.mobile || formData.mobile.length < 10 || !formData.email}
                           className="w-full py-5 bg-gray-900 text-white rounded-2xl font-semibold uppercase text-xs hover:bg-brand-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-gray-200 flex items-center justify-center gap-2"
                        >
                           Demographics Details <ChevronRight size={14} />
                        </button>
                     </div>
                  </motion.div>
               )}

               {/* Step 2: Demographics & Location */}
               {step === 2 && (
                  <motion.div
                     key="step2"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-10 flex-1"
                  >
                     <div className="space-y-2">
                        <h2 className="text-2xl font-semibold text-gray-900 leading-tight">Demographics & Location</h2>
                        <p className="text-sm text-gray-400 font-medium">Capture essential medical-relevant demographics and residential info</p>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <Calendar size={12} className="text-brand-primary" /> Date of Birth
                           </label>
                           <div className="relative group">
                              <input
                                 type="text"
                                 readOnly
                                 placeholder="DD/MM/YYYY"
                                 onClick={(e) => {
                                    const p = e.currentTarget.nextElementSibling as HTMLInputElement;
                                    if (p && p.showPicker) p.showPicker();
                                 }}
                                 value={formData.dob ? (() => {
                                    const [y, m, d] = formData.dob.split('-');
                                    return d && m && y ? `${d}/${m}/${y}` : formData.dob;
                                 })() : ''}
                                 className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none group-hover:border-brand-primary focus:border-brand-primary focus:bg-white transition-all font-medium text-sm pr-20 cursor-pointer"
                              />
                              <input
                                 type="date"
                                 name="dob"
                                 max={new Date().toISOString().split('T')[0]}
                                 onChange={handleInputChange}
                                 className="absolute inset-0 opacity-0 pointer-events-none w-full h-full"
                              />
                              {formData.dob && (
                                 <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-brand-primary/10 text-brand-primary rounded-lg text-[10px] font-bold pointer-events-none">
                                    {calculateAge(formData.dob)} YRS
                                 </div>
                              )}
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <Info size={12} className="text-brand-primary" /> Gender
                           </label>
                           <div className="relative group/gender">
                              <select
                                 name="gender"
                                 value={formData.gender}
                                 onChange={handleInputChange}
                                 className="w-full bg-gray-50/50 border border-gray-200 p-4 rounded-2xl outline-none focus:border-brand-primary hover:border-brand-primary/30 transition-all font-semibold text-slate-700 text-sm appearance-none cursor-pointer"
                              >
                                 <option value="">Select</option>
                                 <option value="Male">Male</option>
                                 <option value="Female">Female</option>
                                 <option value="Other">Other</option>
                              </select>
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover/gender:text-brand-primary transition-all">
                                 <ChevronDown size={14} />
                              </div>
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <Heart size={12} className="text-brand-primary" /> Blood Group
                           </label>
                           <select
                              name="bloodGroup"
                              value={formData.bloodGroup}
                              onChange={handleInputChange}
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm appearance-none cursor-pointer"
                           >
                              <option value="">Select Group</option>
                              <option value="A+">A+</option>
                              <option value="A-">A-</option>
                              <option value="B+">B+</option>
                              <option value="B-">B-</option>
                              <option value="O+">O+</option>
                              <option value="O-">O-</option>
                              <option value="AB+">AB+</option>
                              <option value="AB-">AB-</option>
                           </select>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <MapPin size={12} className="text-brand-primary" /> Resident State
                           </label>
                           <select
                              name="state"
                              value={formData.state}
                              onChange={handleInputChange}
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm appearance-none cursor-pointer"
                           >
                              <option value="">Select State</option>
                              {STATES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <MapPin size={12} className="text-brand-primary" /> Resident City
                           </label>
                           <select
                              name="city"
                              value={formData.city}
                              onChange={handleInputChange}
                              disabled={!formData.state}
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm appearance-none cursor-pointer disabled:opacity-50"
                           >
                              <option value="">Select City</option>
                              {formData.state && STATES.find(s => s.name === formData.state)?.cities.map(c => (
                                 <option key={c} value={c}>{c}</option>
                              ))}
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                              <MapPin size={12} className="text-brand-primary" /> Pincode
                           </label>
                           <input
                              type="number"
                              name="pincode"
                              value={formData.pincode}
                              onChange={handleInputChange}
                              placeholder="6-digit ZIP"
                              className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                           <MapPin size={12} className="text-brand-primary" /> Complete Address
                        </label>
                        <textarea
                           name="address"
                           value={formData.address}
                           onChange={handleInputChange}
                           placeholder="Street, Landmark..."
                           className="w-full bg-gray-50/50 border border-gray-100 p-4 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm h-24 resize-none"
                        />
                     </div>

                     <div className="pt-6 border-t border-gray-50">
                        <button
                           onClick={nextStep}
                           disabled={!formData.dob || !formData.gender || !formData.bloodGroup || !formData.state || !formData.city}
                           className="w-full py-5 bg-gray-900 text-white rounded-2xl font-semibold uppercase text-xs hover:bg-brand-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-gray-200 flex items-center justify-center gap-2"
                        >
                           Emergency Contact <ChevronRight size={14} />
                        </button>
                     </div>
                  </motion.div>
               )}

               {/* Step 3: Emergency & Finalize */}
               {step === 3 && (
                  <motion.div
                     key="step3"
                     initial={{ opacity: 0, scale: 0.98 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0 }}
                     className="space-y-10 flex-1 flex flex-col items-center justify-center text-center"
                  >
                     <div className="w-20 h-20 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mb-6">
                        <Info size={40} />
                     </div>

                     <div className="space-y-2">
                        <h2 className="text-2xl font-semibold text-gray-900">Emergency & Finalization</h2>
                        <p className="text-sm text-gray-400 font-medium">Who should we contact in case of clinical emergencies?</p>
                     </div>

                     <div className="w-full max-w-md space-y-6">
                        <div className="space-y-2 text-left">
                           <label className="text-[10px] font-bold text-gray-400 uppercase mx-1">Contact Person Name</label>
                           <input
                              type="text"
                              name="emergencyContactName"
                              value={formData.emergencyContactName}
                              onChange={handleInputChange}
                              placeholder="Name of relative/friend"
                              className="w-full bg-gray-50/50 border border-gray-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                        <div className="space-y-2 text-left">
                           <label className="text-[10px] font-bold text-gray-400 uppercase mx-1">Contact Person Mobile</label>
                           <input
                              type="tel"
                              name="emergencyContactPhone"
                              value={formData.emergencyContactPhone}
                              onChange={handleInputChange}
                              placeholder="+91 00000 00000"
                              className="w-full bg-gray-50/50 border border-gray-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm"
                           />
                        </div>
                     </div>

                     <div className="w-full pt-8">
                        <button
                           onClick={handleComplete}
                           disabled={!formData.emergencyContactName || !formData.emergencyContactPhone || formData.emergencyContactPhone.length < 10}
                           className="w-full py-5 bg-brand-primary text-white rounded-2xl font-semibold uppercase text-xs hover:shadow-2xl hover:shadow-brand-primary/30 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-brand-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                           Complete Registration & Generate PID
                           <CheckCircle2 size={18} />
                        </button>
                        <p className="mt-6 text-[9px] text-gray-400 font-medium leading-relaxed max-w-xs mx-auto">
                           By clicking complete, you agree that the patient information provided is accurate for medical records and billing.
                        </p>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </motion.div>
   );
};

export default RegisterPatient;
