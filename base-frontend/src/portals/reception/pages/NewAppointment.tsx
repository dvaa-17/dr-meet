import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
   ArrowLeft,
   Search,
   ChevronRight,
   Stethoscope,
   CheckCircle2,
   UserPlus,
   User,
   Phone,
   CreditCard,
   Wallet,
   Banknote,
   Info,
   Calendar as CalendarIcon,
   Heart,
   Mail,
   ChevronDown
} from 'lucide-react';

import toast from 'react-hot-toast';
import { api } from '../../../shared/lib/api';


export const NewAppointment: React.FC = () => {
   const navigate = useNavigate();
   const [step, setStep] = useState(() => {
      const saved = localStorage.getItem('appointment_step');
      return saved ? parseInt(saved) : 1;
   });
   const [regStep, setRegStep] = useState(() => {
      const saved = localStorage.getItem('appointment_reg_step');
      return saved ? parseInt(saved) : 1;
   });
   const [searchQuery, setSearchQuery] = useState('');
   const [isRegistering, setIsRegistering] = useState(() => {
      return localStorage.getItem('appointment_is_registering') === 'true';
   });
   const [isLoading, setIsLoading] = useState(false);

   const handleRegisterPatient = async () => {
      // Functional archival pulse: Delay actual database storage until appointment/payment is finalized
      try {
         const patientName = `${formData.firstName} ${formData.lastName}`.trim();

         setFormData((prev: any) => ({
            ...prev,
            patientName: patientName,
            patientPhone: formData.mobile
         }));

         nextStep();
      } catch (error: any) {
         toast.error('Registration validation failed');
      }
   };

   const [formData, setFormData] = useState(() => {
      const saved = localStorage.getItem('appointment_form_data');
      return saved ? JSON.parse(saved) : {
         // Registration Details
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
         age: '',
         // Appointment Details
         patientId: '',
         patientName: '',
         patientPhone: '',
         doctorId: '',
         doctorName: '',
         date: new Date().toISOString().split('T')[0],
         slot: '',
         type: 'Consultation',
         paymentMode: '',
         amount: '500',
         reason: ''
      };
   });

   React.useEffect(() => {
      localStorage.setItem('appointment_step', step.toString());
      localStorage.setItem('appointment_reg_step', regStep.toString());
      localStorage.setItem('appointment_is_registering', isRegistering.toString());
      localStorage.setItem('appointment_form_data', JSON.stringify(formData));
   }, [step, regStep, isRegistering, formData]);

   const [doctorsList, setDoctorsList] = useState<any[]>([]);

   const [statesList, setStatesList] = useState<any[]>([]);

   React.useEffect(() => {
      const fetchDoctors = async () => {
         try {
            const data = await api.getDoctors();
            setDoctorsList(data);
         } catch (err) {
            console.error('Fetch doctors error:', err);
         }
      };
      const fetchStates = async () => {
         try {
            const data = await api.getIndiaStates();
            setStatesList(data);
         } catch (error) {
            console.error('Fetch states error:', error);
         }
      };
      fetchDoctors();
      fetchStates();
   }, []);

   const [allAppointments, setAllAppointments] = useState<any[]>([]);
   const [bookedSlots, setBookedSlots] = useState<string[]>([]);

   React.useEffect(() => {
      const fetchAppointments = async () => {
         try {
            const response = await api.getAppointments({ limit: 500 }); // High-fidelity archival pulse
            setAllAppointments(response.appointments);
         } catch (err) {
            console.error('Fetch appointments error:', err);
         }
      };

      // Real-time clinical polling for booked slots
      const interval = setInterval(fetchAppointments, 3000);
      fetchAppointments();
      return () => clearInterval(interval);
   }, []);

   React.useEffect(() => {
      if (formData.date && formData.doctorId) {
         const doctorBooked = allAppointments
            .filter(a => {
               const dbDateRaw = a.appointment_date;
               let dbDate = '';
               if (dbDateRaw) {
                  const d = new Date(dbDateRaw);
                  if (!isNaN(d.getTime())) {
                     const year = d.getFullYear();
                     const month = String(d.getMonth() + 1).padStart(2, '0');
                     const day = String(d.getDate()).padStart(2, '0');
                     dbDate = `${year}-${month}-${day}`;
                  }
               }

               const dbDoctorId = a.doctor_id?.toString();
               const selectedDoctorId = formData.doctorId?.toString();

               return dbDoctorId === selectedDoctorId && dbDate === formData.date;
            })
            .map(a => (a.appointment_timings || a.timing || '').toString().trim())
            .filter(Boolean);

         setBookedSlots(doctorBooked as string[]);
      } else {
         setBookedSlots([]);
      }
   }, [formData.date, formData.doctorId, allAppointments]);

   const TIME_SLOTS = [
      '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
      '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
      '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
      '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
      '06:00 PM', '06:30 PM', '07:00 PM'
   ];

   const isPastTime = (slot: string) => {
      const today = new Date().toISOString().split('T')[0];
      if (formData.date !== today) return false;

      const [time, period] = slot.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const now = new Date();
      const slotDate = new Date();
      slotDate.setHours(hours, minutes, 0, 0);

      return slotDate < now;
   };

   const nextStep = () => setStep(s => s + 1);
   const prevStep = () => {
      if (step === 6) return;
      if (step === 1 && isRegistering) {
         if (regStep > 1) {
            setRegStep(rs => rs - 1);
         } else {
            setIsRegistering(false);
         }
      } else {
         setStep(s => s - 1);
      }
   };

   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      let sanitizedValue = value;
      if (['mobile', 'emergencyContactPhone', 'pincode'].includes(name)) {
         sanitizedValue = value.replace(/[^0-9]/g, '');
      }

      setFormData((prev: any) => {
         const newData = {
            ...prev,
            [name]: sanitizedValue,
            ...(name === 'state' ? { city: '' } : {})
         };

         // Automatically calculate Age from DOB for clinical precision
         if (name === 'dob' && value) {
            const birthDate = new Date(value);
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
               calculatedAge--;
            }
            newData.age = Math.max(0, calculatedAge).toString();
         }

         return newData;
      });
   };

   const handleBookAppointment = async () => {
      setIsLoading(true);
      try {
         let patientIdNum: number;

         // Transactional Archival Pulse: Register new patient ONLY at the point of booking fulfillment
         if (isRegistering && (!formData.patientId || formData.patientId === '')) {
            const patientName = `${formData.firstName} ${formData.lastName}`.trim();

            let ageNum = parseInt(formData.age);
            if (isNaN(ageNum) && formData.dob) {
               const birthDate = new Date(formData.dob);
               const today = new Date();
               ageNum = today.getFullYear() - birthDate.getFullYear();
            }

            const newUser = await api.registerPatient({
               name: patientName,
               phone: formData.mobile,
               sex: (formData.gender?.toLowerCase() || 'male') as 'male' | 'female',
               age: ageNum || 18,
               email: formData.email,
               dob: formData.dob,
               state: formData.state,
               city: formData.city,
               address: formData.address,
               emergencyContactName: formData.emergencyContactName,
               emergencyContactPhone: formData.emergencyContactPhone,
               bloodGroup: formData.bloodGroup
            });
            patientIdNum = newUser.id;
         } else {
            // Extract numerical ID from formatted string 'ID-123' or 'UH-123'
            const idPart = (formData.patientId && formData.patientId.includes('-')) ? formData.patientId.split('-')[1] : formData.patientId;
            patientIdNum = parseInt(idPart) || 0;
         }

         const specialistDoc = doctorsList.find(d => d.id.toString() === formData.doctorId);
         const specialist = specialistDoc?.specialty || 'Medical Specialist';
         const doctorId = parseInt(formData.doctorId) || 1;

         let finalDate = formData.date;
         if (formData.date && formData.date.includes('/')) {
            const [d, m, y] = formData.date.split('/');
            finalDate = `${y}-${m}-${d}`;
         }

         await api.createAppointment({
            patient_id: patientIdNum,
            specialist: specialist,
            appointment_date: finalDate,
            appointment_time: formData.slot.includes('AM') || formData.slot.includes('PM')
               ? formData.slot.split(' ')[0] : '10:00:00',
            timing: formData.slot,
            payment_status: 'paid',
            payment_amount: parseFloat(formData.amount),
            payment_mode: formData.paymentMode || 'Cash',
            transaction_id: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            doctor_id: doctorId,
            reason: formData.reason || formData.type,
            notes: `Specialist: ${specialistDoc?.name || formData.doctorName}`,
            bloodGroup: formData.bloodGroup
         });

         toast.success('Appointment & Payment Confirmed!', {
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
         localStorage.removeItem('appointment_step');
         localStorage.removeItem('appointment_reg_step');
         localStorage.removeItem('appointment_is_registering');
         localStorage.removeItem('appointment_form_data');
         navigate('/reception');
      } catch (error: any) {
         toast.error(error.message);
      } finally {
         setIsLoading(false);
      }
   };

   const [searchResults, setSearchResults] = useState<any[]>([]);

   React.useEffect(() => {
      const delayDebounceFn = setTimeout(async () => {
         if (searchQuery.length > 2) {
            setIsLoading(true);
            try {
               const results = await api.searchPatients(searchQuery);
               const mapped = results.map((p: any) => ({
                  id: `PID-${p.id}`,
                  name: p.name,
                  contact: p.phone || '',
                  type: 'Search Result',
                  blood_group: p.blood_group
               }));
               setSearchResults(mapped);
            } catch (err) {
               console.error('Search error:', err);
               setSearchResults([]);
            } finally {
               setIsLoading(false);
            }
         } else {
            // Recently visited or default list
            try {
               const response = await api.getAppointments({ today: true, limit: 100 });
               const data = response.appointments;
               // Extract UNIQUE patients from today's appointments
               const seen = new Set();
               const unique = [];
               for (const a of data) {
                  if (!seen.has(a.patient_id)) {
                     seen.add(a.patient_id);
                     unique.push({
                        id: `PID-${a.patient_id}`,
                        name: a.patient_name,
                        contact: a.patient_phone || '',
                        type: 'Regular',
                        blood_group: a.last_blood_group || a.blood_group
                     });
                  }
                  if (unique.length >= 5) break;
               }
               setSearchResults(unique);
            } catch (err) {
               setSearchResults([]);
            }
         }
      }, 300);

      return () => clearTimeout(delayDebounceFn);
   }, [searchQuery]);

   const filteredPatients = searchResults;

   return (
      <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         className="max-w-4xl mx-auto space-y-8 pb-20"
      >
         {/* Top Bar */}
         <div className="flex items-center justify-between px-2">
            {step < 6 ? (
               <button
                  onClick={() => {
                     if (step === 1 && !isRegistering) {
                        // Functional archival pulse: Clear stale state when exiting the flow
                        localStorage.removeItem('appointment_step');
                        localStorage.removeItem('appointment_reg_step');
                        localStorage.removeItem('appointment_is_registering');
                        localStorage.removeItem('appointment_form_data');
                        navigate('/reception');
                     } else {
                        prevStep();
                     }
                  }}
                  className="flex items-center gap-2 text-gray-500 hover:text-brand-primary transition-all group"
               >
                  <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center group-hover:shadow-md transition-all">
                     <ArrowLeft size={18} />
                  </div>
                  <span className="text-sm font-medium">
                     {step === 1 && !isRegistering ? 'Back to Dashboard' : 'Previous Step'}
                  </span>
               </button>
            ) : <div />}
            <div className="flex items-center gap-2">
               {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                     key={i}
                     className={`h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'w-8 bg-brand-primary' : 'w-2 bg-gray-200'
                        }`}
                  />
               ))}
            </div>
         </div>

         <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 sm:p-12 shadow-sm min-h-[600px] flex flex-col">
            <AnimatePresence mode="wait">
               {/* Step 1: Search or Register Patient */}
               {step === 1 && (
                  <motion.div
                     key="step1"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-10 flex-1"
                  >
                     <div className="space-y-2">
                        <h2 className="text-3xl font-medium text-slate-900 leading-tight">
                           {isRegistering ? `Patient Registration (${regStep}/3)` : 'Identify Patient'}
                        </h2>
                        <p className="text-sm text-slate-400 font-medium">
                           {isRegistering ? 'Fill complete patient details for medical records' : 'Search for an existing patient or register a new one'}
                        </p>
                     </div>

                     {!isRegistering ? (
                        <>
                           <div className="relative group">
                              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-primary transition-all" size={20} />
                              <input
                                 type="text"
                                 value={searchQuery}
                                 onChange={(e) => setSearchQuery(e.target.value)}
                                 placeholder="Enter PID, Mobile, or Name..."
                                 className="w-full bg-slate-50/50 border border-slate-100 py-6 pl-16 pr-6 rounded-3xl text-lg placeholder:text-slate-300 focus:border-brand-primary/30 focus:bg-white outline-none transition-all font-medium"
                              />
                           </div>

                           <div className="space-y-6">
                              <p className="text-[11px] font-medium text-slate-400 uppercase">
                                 {searchQuery ? 'Search Results' : 'Recently Visited'}
                              </p>
                              <div className="grid grid-cols-1 gap-4">
                                 {filteredPatients.map((p) => (
                                    <button
                                       key={p.id}
                                       onClick={() => {
                                          setFormData({
                                             ...formData,
                                             patientId: p.id,
                                             patientName: p.name,
                                             patientPhone: p.contact,
                                             bloodGroup: p.blood_group || ''
                                          });
                                          nextStep();
                                       }}
                                       className="w-full flex items-center justify-between p-6 hover:bg-slate-50 rounded-3xl border border-slate-50 transition-all text-left group"
                                    >
                                       <div className="flex items-center gap-5">
                                          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg uppercase ">
                                             {p.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                                          </div>
                                          <div>
                                             <h4 className="text-slate-900 font-medium text-lg">{p.name}</h4>
                                             <p className="text-xs text-slate-400 font-medium uppercase mt-1">{p.id}{p.contact ? ` • ${p.contact}` : ''}</p>
                                          </div>
                                       </div>
                                       <ChevronRight size={22} className="text-slate-200 group-hover:text-brand-primary transition-all" />
                                    </button>
                                 ))}

                                 {filteredPatients.length === 0 && searchQuery && (
                                    <div className="p-14 text-center bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                                       <p className="text-sm text-slate-400 font-medium">No patients found. Would you like to register a new one?</p>
                                    </div>
                                 )}

                                 <button
                                    onClick={() => {
                                       // Functional archival pulse: Reset registration form to prevent high-fidelity state carryover
                                       setFormData((prev: any) => ({
                                          ...prev,
                                          firstName: '', lastName: '', mobile: '', email: '', dob: '', gender: '',
                                          bloodGroup: '', state: '', city: '', pincode: '', address: '',
                                          emergencyContactName: '', emergencyContactPhone: '', age: '',
                                          patientId: '', patientName: '', patientPhone: ''
                                       }));
                                       setIsRegistering(true);
                                       setRegStep(1);
                                    }}
                                    className="w-full flex items-center justify-center gap-4 p-8 border-2 border-dashed border-slate-100 rounded-[2.5rem] text-slate-400 hover:border-brand-primary/20 hover:text-brand-primary transition-all group bg-slate-50/30"
                                 >
                                    <UserPlus size={24} />
                                    <span className="text-sm font-medium uppercase">Register New Detailed Profile</span>
                                 </button>
                              </div>
                           </div>
                        </>
                     ) : (
                        <div className="space-y-10">
                           <AnimatePresence mode="wait">
                              {regStep === 1 && (
                                 <motion.div
                                    key="reg1"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-8"
                                 >
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                          <User size={14} className="text-brand-primary" /> First Name
                                       </label>
                                       <input name="firstName" value={formData.firstName} onChange={handleInputChange} type="text" placeholder="e.g. Aditya" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm" />
                                    </div>
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                          <User size={14} className="text-brand-primary" /> Last Name
                                       </label>
                                       <input name="lastName" value={formData.lastName} onChange={handleInputChange} type="text" placeholder="e.g. Verma" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm" />
                                    </div>
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                          <Phone size={14} className="text-brand-primary" /> Mobile
                                       </label>
                                       <input name="mobile" value={formData.mobile} onChange={handleInputChange} type="tel" maxLength={10} placeholder="+91 00000 00000" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm" />
                                    </div>
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                          <Mail size={14} className="text-brand-primary" /> Email
                                       </label>
                                       <input name="email" value={formData.email} onChange={handleInputChange} type="email" placeholder="example@gmail.com" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm" />
                                    </div>
                                 </motion.div>
                              )}

                              {regStep === 2 && (
                                 <motion.div
                                    key="reg2"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="space-y-8"
                                 >
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                       <div className="space-y-3">
                                          <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                             <CalendarIcon size={14} className="text-brand-primary" /> DOB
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
                                                className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none group-hover:border-brand-primary focus:border-brand-primary focus:bg-white transition-all font-medium text-sm cursor-pointer"
                                             />
                                             <input
                                                type="date"
                                                name="dob"
                                                max={new Date().toISOString().split('T')[0]}
                                                onChange={handleInputChange}
                                                className="absolute inset-0 opacity-0 pointer-events-none w-full h-full"
                                             />
                                          </div>
                                       </div>
                                       <div className="space-y-3">
                                          <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                             <Info size={14} className="text-brand-primary" /> Gender
                                          </label>
                                          <div className="relative group/gender">
                                             <select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleInputChange}
                                                className="w-full bg-slate-50/50 border border-slate-200 p-5 rounded-2xl outline-none focus:border-brand-primary focus:ring-0 focus:ring-offset-0 hover:border-brand-primary/30 transition-all font-semibold text-slate-700 text-sm appearance-none cursor-pointer bg-no-repeat"
                                             >
                                                <option value="" disabled className="text-slate-300">Choose</option>
                                                <option value="Male" className="text-slate-900 font-medium">Male</option>
                                                <option value="Female" className="text-slate-900 font-medium">Female</option>
                                                <option value="Other" className="text-slate-900 font-medium">Other</option>
                                             </select>
                                             <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover/gender:text-brand-primary transition-all duration-300">
                                                <ChevronDown size={18} strokeWidth={2.5} />
                                             </div>
                                          </div>
                                       </div>
                                       <div className="space-y-3">
                                          <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center gap-2 px-1">
                                             <Heart size={14} className="text-brand-primary" /> Blood
                                          </label>
                                          <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange} className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm appearance-none">
                                             <option value="">Select</option>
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
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                       <div className="space-y-3">
                                          <label className="text-[11px] font-medium text-slate-400 uppercase px-1">State</label>
                                          <select name="state" value={formData.state} onChange={handleInputChange} className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm appearance-none">
                                             <option value="">Select State</option>
                                             {statesList.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                                          </select>
                                       </div>
                                       <div className="space-y-3">
                                          <label className="text-[11px] font-medium text-slate-400 uppercase px-1">City</label>
                                          <select name="city" value={formData.city} onChange={handleInputChange} className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm appearance-none">
                                             <option value="">Select City</option>
                                             {formData.state && statesList.find(s => s.name === formData.state)?.cities.map((c: string) => <option key={c} value={c}>{c}</option>)}
                                          </select>
                                       </div>
                                    </div>
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Address</label>
                                       <textarea name="address" value={formData.address} onChange={handleInputChange} className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm h-24 resize-none" placeholder="Street name, Area..." />
                                    </div>
                                 </motion.div>
                              )}

                              {regStep === 3 && (
                                 <motion.div
                                    key="reg3"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="space-y-8"
                                 >
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Emergency Contact person</label>
                                       <input name="emergencyContactName" value={formData.emergencyContactName} onChange={handleInputChange} type="text" placeholder="Name" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm" />
                                    </div>
                                    <div className="space-y-3">
                                       <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Emergency Mobile</label>
                                       <input name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleInputChange} type="tel" maxLength={10} placeholder="+91 00000 00000" className="w-full bg-slate-50/50 border border-slate-100 p-5 rounded-2xl outline-none focus:border-brand-primary transition-all font-medium text-sm" />
                                    </div>
                                 </motion.div>
                              )}
                           </AnimatePresence>

                           <div className="pt-6 border-t border-slate-100 space-y-4">
                              <button
                                 onClick={() => {
                                    // Step 1 Validation with high-fidelity uniqueness pulse
                                    if (regStep === 1) {
                                       if (!formData.firstName.trim()) return toast.error('First name is required');
                                       if (!formData.lastName.trim()) return toast.error('Last name is required');
                                       if (!formData.mobile.trim() || formData.mobile.length !== 10) return toast.error('Valid 10-digit mobile number required');
                                       if (!formData.email.trim()) return toast.error('Email address is required');
                                       if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return toast.error('Invalid email format');

                                       // Authenticated archival uniqueness pulse
                                       const checkUniqueness = async () => {
                                          try {
                                             const phoneData = await api.checkUser(formData.mobile);
                                             if (phoneData.exists) return toast.error('phone number already exists');

                                             const emailData = await api.checkUser('', formData.email);
                                             if (emailData.exists) return toast.error('Email address is already registered');

                                             setRegStep(rs => rs + 1);
                                          } catch (err) {
                                             console.error('Archival uniqueness pulse failure:', err);
                                             setRegStep(rs => rs + 1);
                                          }
                                       };
                                       checkUniqueness();
                                       return;
                                    }
                                    // Step 2 Validation
                                    if (regStep === 2) {
                                       if (!formData.dob || formData.dob.length < 10) return toast.error('Date of birth is missing');
                                       if (!formData.gender) return toast.error('Gender identification missing');
                                       if (!formData.bloodGroup) return toast.error('Blood group is missing');
                                       if (!formData.state) return toast.error('State identification missing');
                                       if (!formData.city) return toast.error('City identification missing');
                                    }

                                    // Step 3 Validation 
                                    if (regStep === 3) {
                                       if (!formData.emergencyContactName.trim()) return toast.error('Emergency contact name is missing');
                                       if (!formData.emergencyContactPhone.trim() || formData.emergencyContactPhone.length !== 10) return toast.error('Valid 10-digit emergency contact number required');

                                       // Functional archival pulse: Emergency contact uniqueness is no longer enforced 
                                       // to support clinical family registration patterns.
                                       handleRegisterPatient();
                                       return;
                                    }

                                    if (regStep < 3) {
                                       setRegStep(rs => rs + 1);
                                    } else {
                                       handleRegisterPatient();
                                    }
                                 }}
                                 disabled={isLoading}
                                 className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-medium uppercase text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-100 disabled:opacity-50"
                              >
                                 {isLoading ? 'Registering...' : (regStep === 3 ? 'Save Patient & Continue' : 'Next Registration Step')}
                                 {!isLoading && <ChevronRight size={18} />}
                              </button>

                              <button
                                 onClick={() => setIsRegistering(false)}
                                 className="w-full text-[11px] font-medium text-slate-400 uppercase hover:text-rose-500 transition-colors py-2"
                              >
                                 Cancel Registration
                              </button>
                           </div>
                        </div>
                     )}
                  </motion.div>
               )}

               {/* Step 2: Select Doctor */}
               {step === 2 && (
                  <motion.div
                     key="step2"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-10 flex-1"
                  >
                     <div className="space-y-2">
                        <h2 className="text-3xl font-medium text-slate-900 leading-tight">Specialist Selection</h2>
                        <p className="text-sm text-slate-400 font-medium">Choose from our panel of expert trichologists</p>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {doctorsList.map((doc) => (
                           <button
                              key={doc.id}
                              onClick={() => {
                                 setFormData({
                                    ...formData,
                                    doctorId: doc.id.toString(),
                                    doctorName: doc.name,
                                    slot: '',
                                    reason: ''
                                 });
                                 nextStep();
                              }}
                              className={`p-8 bg-white border-2 rounded-[2.5rem] text-left transition-all group ${formData.doctorId === doc.id.toString() ? 'border-brand-primary shadow-xl shadow-brand-primary/5' : 'border-slate-50 hover:border-slate-100'
                                 }`}
                           >
                              <div className="flex items-center gap-5 mb-8">
                                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${formData.doctorId === doc.id.toString() ? 'bg-brand-primary text-white' : 'bg-slate-50 text-slate-400'
                                    }`}>
                                    <Stethoscope size={24} />
                                 </div>
                                 <div>
                                    <h4 className="text-slate-900 font-medium text-lg">{doc.name}</h4>
                                    <p className="text-[11px] uppercase font-medium mt-1 text-brand-primary">{doc.specialty}</p>
                                 </div>
                              </div>
                              <div className="flex items-center justify-between">
                                 <span className="text-[11px] bg-slate-50 text-slate-400 px-4 py-1.5 rounded-full font-medium uppercase">
                                    Available Now
                                 </span>
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${formData.doctorId === doc.id.toString() ? 'bg-brand-primary text-white' : 'bg-slate-50 text-slate-200 group-hover:bg-brand-primary group-hover:text-white'
                                    }`}>
                                    <ChevronRight size={20} />
                                 </div>
                              </div>
                           </button>
                        ))}
                     </div>

                  </motion.div>
               )}

               {/* Step 3: Select Date & Time */}
               {step === 3 && (
                  <motion.div
                     key="step3"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-10 flex-1"
                  >
                     <div className="space-y-2">
                        <h2 className="text-3xl font-medium text-slate-900 leading-tight">Schedule Timing</h2>
                        <p className="text-sm text-slate-400 font-medium">Select a date and preferred time slot for the visit</p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                           <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Select Date</label>
                           <div className="relative group">
                              <input
                                 type="text"
                                 readOnly
                                 placeholder="DD/MM/YYYY"
                                 onClick={(e) => {
                                    const p = e.currentTarget.nextElementSibling as HTMLInputElement;
                                    if (p && p.showPicker) p.showPicker();
                                 }}
                                 value={formData.date ? (() => {
                                    const [y, m, d] = formData.date.split('-');
                                    return d && m && y ? `${d}/${m}/${y}` : formData.date;
                                 })() : ''}
                                 className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none group-hover:border-brand-primary focus:border-brand-primary focus:bg-white transition-all font-medium text-sm cursor-pointer"
                              />
                              <input
                                 type="date"
                                 min={new Date().toISOString().split('T')[0]}
                                 onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                 className="absolute inset-0 opacity-0 pointer-events-none w-full h-full"
                              />
                           </div>

                           <div className="mt-4 space-y-2">
                              <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Reason for Treatment</label>
                              <textarea
                                 rows={3}
                                 value={formData.reason}
                                 maxLength={45}
                                 onChange={(e) => {
                                    // Diagnostic precision: character limit enforced to prevent workstation card overflow
                                    if (e.target.value.length <= 45) {
                                       setFormData({ ...formData, reason: e.target.value });
                                    }
                                 }}
                                 placeholder="e.g. Hair fall consultation"
                                 className="w-full bg-slate-50 border border-slate-100 p-6 rounded-[1.8rem] outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm resize-none"
                              />
                              <p className="text-[9px] text-slate-300 px-1 font-medium">{formData.reason.length}/45 characters</p>
                           </div>
                        </div>                         <div className="space-y-6">
                           <label className="text-[11px] font-medium text-slate-400 uppercase px-1">Available Slots</label>
                           <div className="grid grid-cols-2 gap-4">
                              {TIME_SLOTS.map((t) => {
                                 const isBooked = bookedSlots.includes(t);
                                 const isExpired = isPastTime(t);
                                 const isSelected = formData.slot === t;

                                 return (
                                    <button
                                       key={t}
                                       onClick={() => setFormData({ ...formData, slot: t })}
                                       disabled={isBooked || isExpired}
                                       className={`p-5 rounded-2xl border font-medium text-xs transition-all ${isBooked
                                          ? 'bg-rose-50 border-rose-100 text-rose-500 cursor-not-allowed shadow-inner shadow-rose-100/50'
                                          : isExpired
                                             ? 'bg-slate-50 border-slate-50 text-slate-300 cursor-not-allowed grayscale'
                                             : isSelected
                                                ? 'bg-slate-900 border-slate-900 text-white shadow-xl'
                                                : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-200 hover:text-emerald-700'
                                          }`}
                                    >
                                       {t}
                                    </button>
                                 );
                              })}
                           </div>

                           {/* Clinical Slot Identifiers pulse */}
                           <div className="flex items-center gap-6 pt-6 mt-2">
                              <div className="flex items-center gap-2">
                                 <div className="w-2.5 h-2.5 rounded-full bg-rose-100 border border-rose-200" />
                                 <span className="text-[8px] font-[500] text-slate-400 uppercase ">Booked</span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <div className="w-2.5 h-2.5 rounded-full bg-slate-100 border border-slate-200" />
                                 <span className="text-[8px] font-[500] text-slate-400 uppercase ">Expired</span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <div className="w-2.5 h-2.5 rounded-full bg-emerald-50 border border-emerald-200" />
                                 <span className="text-[8px] font-[500] text-slate-400 uppercase ">Available</span>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="pt-8 border-t border-slate-50">
                        <button
                           onClick={nextStep}
                           disabled={!formData.date || !formData.slot || !formData.reason}
                           className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-medium uppercase text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-100 disabled:opacity-50"
                        >
                           Service & Payment <ChevronRight size={18} />
                        </button>
                     </div>
                  </motion.div>
               )}



               {/* Step 4: Payment Method */}
               {step === 4 && (
                  <motion.div
                     key="step4"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-12 flex-1"
                  >
                     <div className="text-center space-y-3">
                        <h2 className="text-4xl font-medium text-slate-900">Payment Method</h2>
                        <p className="text-sm text-slate-400 font-medium">Select how the patient will be paying today</p>
                     </div>

                     <div className="bg-slate-50/50 border border-slate-100 rounded-[2.5rem] p-10 flex items-center justify-between">
                        <div className="space-y-1">
                           <p className="text-[10px] font-bold text-slate-400 uppercase ">Consultation Fee</p>
                           <h3 className="text-5xl font-medium text-slate-900">₹ 500.00</h3>
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-brand-primary">
                           <Info size={24} />
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                        {[
                           { id: 'Cash', name: 'CASH', icon: Banknote, color: 'bg-emerald-50 text-emerald-500' },
                           { id: 'Card', name: 'CARD PAYMENT', icon: CreditCard, color: 'bg-indigo-50 text-indigo-500' },
                           { id: 'UPI', name: 'ONLINE / UPI', icon: Wallet, color: 'bg-blue-50 text-blue-500' },
                        ].map((mode) => (
                           <button
                              key={mode.id}
                              onClick={() => setFormData({ ...formData, paymentMode: mode.id })}
                              className={`p-10 border rounded-[2.5rem] flex flex-col items-center gap-8 transition-all group ${formData.paymentMode === mode.id ? 'border-brand-primary bg-brand-primary/5 shadow-xl shadow-brand-primary/5' : 'border-slate-50 bg-white hover:border-slate-100'
                                 }`}
                           >
                              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center transition-transform group-hover:scale-110 ${mode.color}`}>
                                 <mode.icon size={32} />
                              </div>
                              <span className={`text-[10px] font-bold  text-center h-8 flex items-center uppercase transition-colors
                                 ${formData.paymentMode === mode.id ? 'text-black' : 'text-slate-300 group-hover:text-black'}`}>
                                 {mode.name}
                              </span>
                           </button>
                        ))}
                     </div>

                     <div className="pt-6">
                        <button
                           onClick={nextStep}
                           disabled={!formData.paymentMode}
                           className={`w-full py-7 rounded-[1.8rem] text-xs font-bold uppercase  transition-all ${formData.paymentMode ? 'bg-slate-900 text-white shadow-xl active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                        >
                           Go to Payment
                        </button>
                     </div>
                  </motion.div>
               )}

               {/* Step 5: Verify Payment */}
               {step === 5 && (
                  <motion.div
                     key="step5"
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     className="space-y-12 flex-1"
                  >
                     <div className="text-center space-y-3">
                        <h2 className="text-4xl font-medium text-slate-900">Verify Payment</h2>
                        <p className="text-sm text-slate-400 font-medium lowercase">Please collect ₹{formData.amount} via {formData.paymentMode?.toLowerCase()}</p>
                     </div>

                     <div className="bg-slate-50/50 rounded-[2.5rem] p-16 flex flex-col items-center justify-center space-y-8 border border-slate-50">
                        <div className="w-24 h-24 rounded-full bg-white shadow-sm flex items-center justify-center text-brand-primary">
                           {formData.paymentMode === 'Cash' && <Banknote size={40} />}
                           {formData.paymentMode === 'Card' && <CreditCard size={40} />}
                           {formData.paymentMode === 'UPI' && <Wallet size={40} />}
                        </div>
                        <div className="text-center space-y-2">
                           <p className="text-2xl font-medium text-slate-900">Total Charged</p>
                           <h3 className="text-6xl font-medium text-brand-primary">₹ {formData.amount}.00</h3>
                        </div>
                     </div>

                     <div className="space-y-6 pt-4">
                        <button
                           onClick={nextStep}
                           className="w-full py-7 bg-[#111827] text-white rounded-[1.8rem] text-xs font-bold uppercase  shadow-xl active:scale-95 transition-all"
                        >
                           Confirm & View Summary
                        </button>
                        <button
                           onClick={() => setStep(4)}
                           className="w-full text-center text-[10px] font-bold text-slate-300 uppercase  hover:text-brand-primary transition-colors"
                        >
                           Change Method
                        </button>
                     </div>
                  </motion.div>
               )}

               {/* Step 6: Review Summary */}
               {step === 6 && (
                  <motion.div
                     key="step6"
                     initial={{ opacity: 0, scale: 0.98 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="space-y-10 flex-1 flex flex-col items-center justify-center"
                  >
                     <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-4">
                        <CheckCircle2 size={40} />
                     </div>

                     <div className="text-center space-y-2">
                        <h2 className="text-4xl font-medium text-slate-900 leading-tight">Review Summary</h2>
                        <p className="text-sm text-slate-400 font-medium">Verify all details before finalizing the appointment</p>
                     </div>

                     <div className="w-full max-w-lg bg-[#F8FAFC]/50 rounded-[3rem] p-12 space-y-10 border border-slate-50">
                        {/* Patient Section */}
                        <div className="flex items-center justify-between pb-8 border-b border-slate-100/50">
                           <div className="space-y-4">
                              <p className="text-[10px] font-bold text-slate-300 uppercase ">Patient Profile</p>
                              <div className="space-y-1">
                                 <h3 className="text-2xl font-bold text-slate-900">{formData.patientName}</h3>
                                 <div className="flex items-center gap-2 text-slate-400">
                                    <Phone size={14} className="opacity-50" />
                                    <span className="text-sm font-medium">{formData.patientPhone}</span>
                                 </div>
                              </div>
                           </div>
                           <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-300">
                              <User size={32} />
                           </div>
                        </div>

                        {/* Consultation & Schedule Section */}
                        <div className="grid grid-cols-2 gap-12 pb-8 border-b border-slate-100/50">
                           <div className="space-y-4">
                              <p className="text-[10px] font-bold text-slate-300 uppercase ">Consultation With</p>
                              <h4 className="text-lg font-bold text-slate-900">{formData.doctorName}</h4>
                           </div>
                           <div className="space-y-4">
                              <p className="text-[10px] font-bold text-slate-300 uppercase  text-right">Scheduled For</p>
                              <div className="text-right space-y-1">
                                 <h4 className="text-lg font-bold text-slate-900">{formData.date}</h4>
                                 <p className="text-[11px] font-bold text-brand-primary uppercase ">{formData.slot}</p>
                              </div>
                           </div>
                        </div>

                        {/* Payment Section */}
                        <div className="grid grid-cols-2 gap-12">
                           <div className="space-y-4">
                              <p className="text-[10px] font-bold text-slate-300 uppercase ">Payment Method</p>
                              <h4 className="text-lg font-bold text-slate-900 uppercase ">{formData.paymentMode}</h4>
                           </div>
                           <div className="space-y-4 text-right">
                              <p className="text-[10px] font-bold text-slate-300 uppercase ">Amount Paid</p>
                              <h4 className="text-4xl font-bold text-brand-primary">₹ {formData.amount}.00</h4>
                           </div>
                        </div>
                     </div>

                     <div className="w-full max-w-lg pt-6 space-y-8">
                        <button
                           onClick={handleBookAppointment}
                           disabled={isLoading}
                           className="w-full py-7 bg-brand-primary text-white rounded-[1.8rem] font-bold uppercase text-[11px]  hover:shadow-2xl hover:shadow-brand-primary/30 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-brand-primary/20 disabled:opacity-50"
                        >
                           {isLoading ? 'Processing Access...' : 'Continue'}
                           {!isLoading && <ChevronRight size={18} />}
                        </button>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </motion.div>
   );
};

export default NewAppointment;
