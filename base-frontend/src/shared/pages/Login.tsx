import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, X, ChevronRight, UserPlus, LogIn, Smartphone } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/branding';
import FullPageLoader from '../components/FullPageLoader';
import { api } from '../lib/api';
import toast from 'react-hot-toast';



const InstructionModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2.5rem] p-10 shadow-2xl overflow-hidden"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-brand-primary">
                  <HelpCircle size={24} />
                </div>
                <h3 className="text-2xl font-[500] text-gray-900 ">System Info</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-8">
              <div className="flex gap-5">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
                  <LogIn size={24} />
                </div>
                <div>
                  <h4 className="font-[600] text-gray-900 mb-1">Returning User</h4>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    If your number is already registered, you will be instantly logged in to your dashboard.
                  </p>
                </div>
              </div>

              <div className="flex gap-5">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                  <UserPlus size={24} />
                </div>
                <div>
                  <h4 className="font-[600] text-gray-900 mb-1">New To Dr. Meet?</h4>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Unrecognized numbers will be automatically guided through our smart onboarding process to set up your profile.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-[12px] text-gray-400 font-[500] uppercase text-center">
                  Seamless Healthcare Management
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full mt-8 py-4 bg-brand-primary text-white font-[500] rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 group"
            >
              Understand
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const MarqueeInfo = () => {
  const infos = [
    "Experience touchless medical check-ins",
    "Secure digital health records access",
    "Real-time appointment scheduling",
    "Manage prescriptions on the go",
    "Integrated growth & health tracking",
    "Seamless patient portal access"
  ];

  return (
    <div className="w-full bg-white/60 backdrop-blur-md border-b border-gray-100 py-4 overflow-hidden whitespace-nowrap absolute top-0 left-0 z-20">
      <motion.div
        animate={{ x: [0, -1500] }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        className="inline-block"
      >
        <div className="flex gap-20 items-center">
          {[...infos, ...infos, ...infos].map((info, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-primary shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
              <span className="text-[10px] font-bold uppercase text-gray-400">
                {info}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
const Login: React.FC = () => {
  const [step, setStep] = useState(0); // 0: Mobile, 1: PIN
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const inputRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const navigate = useNavigate();

  // Handle session persistence - redirect if already identified
  React.useEffect(() => {
    const token = localStorage.getItem('dr_meet_token');
    const userStr = localStorage.getItem('dr_meet_user');
    if (token && userStr && token !== 'undefined') {
      try {
        const user = JSON.parse(userStr);
        if (user.role) {
          navigate(`/${user.role}`);
        }
      } catch (e) {}
    }
  }, [navigate]);

  const handleContinue = async () => {
    // Numerical only check (incase user pastes non-numerics)
    const numericPhone = contact.replace(/\D/g, '');
    if (numericPhone.length < 10) {
      setErrors({ contact: 'Valid 10-digit mobile required' });
      return;
    }

    setIsLoading(true);
    setErrors({});
    try {
      const user = await api.checkUser(contact);

      // Strict role verification for patient portal
      if (user.role !== 'patient') {
        toast.error('This identification belongs to a clinical staff portal');
        setErrors({ contact: 'Unauthorized portal access' });
        return;
      }

      setStep(1);
    } catch (error: any) {
      // If user not found, redirect to onboarding for new patients
      navigate('/onboarding', { state: { phone: contact } });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length < 4) {
      setErrors({ pin: '4-digit PIN required' });
      return;
    }

    setIsLoading(true);
    setErrors({});
    try {
      const data = await api.login(contact, pin);
      toast.success(`Welcome back, ${data.user.name}`);

      // Dynamic redirection based on role
      switch (data.user.role) {
        case 'doctor': navigate('/doctor'); break;
        case 'patient': navigate('/patient'); break;
        case 'pre-examiner': navigate('/pre-examiner'); break;
        case 'reception': navigate('/reception'); break;
        default: navigate('/onboarding');
      }
    } catch (error: any) {
      toast.error(error.message);
      setErrors({ pin: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <FullPageLoader isLoading={isLoading} />
      <InstructionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="min-h-screen bg-white flex selection:bg-blue-100 overflow-hidden relative">
        {/* Left Brand Strip */}
        <div className="hidden lg:flex w-[280px] bg-brand-primary flex-col justify-between p-12 text-white relative overflow-hidden shrink-0">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-[-10%] right-[-20%] w-[300px] h-[300px] rounded-full bg-white blur-3xl" />
          </div>

          <div className="relative z-10 space-y-20">
            <div className="flex gap-4">
              <Smartphone size={32} strokeWidth={1} />
              <Smartphone size={24} strokeWidth={1} className="mt-4 opacity-40" />
            </div>

            <div className="space-y-4">
              <h3 className="text-3xl font-[100] leading-tight uppercase">
                Touchless <br />
                <span className="font-[600]">Check-in</span>
              </h3>
              <p className="text-[10px] font-[400] uppercase  text-blue-100/60 leading-relaxed">
                Use your smartphone <br /> to manage your health <br /> seamlessly.
              </p>
            </div>
          </div>

          <div className="relative z-10">
            <div className="w-32 h-32">
              <img
                src="/med_portal_qr_code_1773143421553.png"
                alt="Access QR Code"
                className="w-full bg-white h-full object-contain"
              />
            </div>
            <p className="text-[9px] font-[600] uppercase text-white/40">Secure Digital Vault</p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative">
          <MarqueeInfo />

          <div className="flex-1 flex items-center justify-center p-4">
            <div className="flex flex-col md:flex-row items-center justify-center max-w-5xl w-full gap-8 md:gap-24">

              <motion.div
                initial={{ opacity: 0, x: -25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="flex-1 flex flex-col items-center md:items-end"
              >
                <div className="w-full max-w-[230px]">
                  <img src={BRAND_CONFIG.logo} alt="Logo" className="w-full h-auto" />
                </div>
              </motion.div>

              <div className="hidden md:flex flex-col items-center h-80 relative">
                <div className="w-[1px] h-full bg-brand-primary opacity-20 relative">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-primary rounded-full opacity-60" />
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-primary rounded-full opacity-60" />
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="flex-1 max-sm w-full"
              >
                <form onSubmit={handleLogin} className="space-y-10">
                  <div className="space-y-3">
                    <h2 className="text-4xl font-[300]" style={{ color: BRAND_CONFIG.theme.textDark }}>Login</h2>
                    <p className="text-gray-400 font-[400] text-sm">Step-by-step authentication for Dr-Meet.</p>
                  </div>

                  <div className="space-y-6">
                    <AnimatePresence mode="wait">
                      {step === 0 ? (
                        <motion.div
                          key="step0"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-10"
                        >
                          <div className="relative group">
                            <input
                              autoFocus
                              type="text"
                              maxLength={10}
                              value={contact}
                              onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                              placeholder="Contact Number"
                              className="w-full px-8 py-6 bg-slate-50/50 border border-slate-100 focus:border-brand-primary focus:bg-white rounded-[2rem] font-medium text-lg outline-none transition-all placeholder:text-slate-300 text-slate-600"
                            />
                          </div>
                          {errors.contact && <p className="text-red-500 text-[10px] font-bold uppercase ml-4 ">{errors.contact}</p>}

                          <button
                            onClick={handleContinue}
                            className="w-full py-5 bg-brand-primary text-white font-bold rounded-[1.2rem] hover:opacity-90 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 group text-xs uppercase "
                          >
                            GET IDENTIFICATION CODE
                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                          </button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="step1"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-8"
                        >
                          {/* Top Read-only Contact Display */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-300 uppercase  px-4">Contact Number</label>
                            <div className="w-full px-8 py-5 bg-slate-50/50 border border-slate-50 rounded-[2rem] font-medium text-lg text-slate-300">
                              {contact}
                            </div>
                          </div>

                          {/* Title */}
                          <div className="space-y-6">
                            <h3 className="text-[11px] font-bold text-brand-primary uppercase ">Enter 4-Digit Code</h3>

                            {/* OTP Input Squares */}
                            <div className="flex gap-4">
                              {[0, 1, 2, 3].map((i) => (
                                <div key={i} className="w-16 h-16 bg-slate-50/50 border border-slate-50 rounded-2xl flex items-center justify-center focus-within:border-brand-primary/30 transition-all">
                                  <input
                                    ref={inputRefs[i]}
                                    type="text"
                                    maxLength={1}
                                    value={pin[i] || ''}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Backspace' && !pin[i] && i > 0) {
                                        inputRefs[i - 1].current?.focus();
                                      }
                                    }}
                                    onChange={(e) => {
                                      const val = e.target.value.replace(/\D/g, '');
                                      const newPin = pin.split('');

                                      if (val) {
                                        newPin[i] = val.slice(-1);
                                        setPin(newPin.join('').slice(0, 4));
                                        if (i < 3) {
                                          inputRefs[i + 1].current?.focus();
                                        }
                                      } else {
                                        newPin[i] = '';
                                        setPin(newPin.join(''));
                                      }
                                    }}
                                    className="w-full h-full text-center bg-transparent border-none outline-none font-bold text-2xl text-slate-800 focus:text-brand-primary"
                                  />
                                </div>
                              ))}
                            </div>

                            <p className="text-[9px] font-bold text-red-500 uppercase  pl-1">Enter 4-Digit OTP</p>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between gap-4">
                              <button
                                onClick={handleLogin}
                                disabled={isLoading || pin.length < 4}
                                className="flex-1 py-4.5 bg-[#0f172a] text-white font-bold rounded-[1rem] hover:bg-black transition-all flex items-center justify-center gap-2 group text-[10px] uppercase  h-14"
                              >
                                {isLoading ? 'Verifying...' : 'Verify & Continue'}
                              </button>

                              <div className="text-[10px] font-bold text-slate-300 uppercase ">
                                Resend in 24s
                              </div>
                            </div>

                            <button
                              onClick={() => { setStep(0); setPin(''); }}
                              className="text-[10px] font-bold text-slate-400 uppercase  flex items-center gap-2 hover:text-brand-primary transition-colors"
                            >
                              ← Change Number?
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="w-full flex items-center justify-center gap-3 py-4 border border-slate-100 hover:bg-slate-50 transition-all rounded-[1.5rem] text-[10px] font-bold text-slate-400 uppercase  group"
                    >
                      <HelpCircle size={16} className="text-brand-primary" />
                      System Information
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
