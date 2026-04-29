import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Lock, ChevronRight, ArrowLeft } from 'lucide-react';
import PortalFrame from '../../pre-examiner/components/PortalFrame';
import FullPageLoader from '../../../shared/components/FullPageLoader';
import { api } from '../../../shared/lib/api';
import { BRAND_CONFIG } from '../../../config/branding';
import toast from 'react-hot-toast';

const PatientLogin: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState('');

  // Auto-login for active patient sessions
  React.useEffect(() => {
    const token = localStorage.getItem('dr_meet_token');
    const userStr = localStorage.getItem('dr_meet_user');
    if (token && userStr && token !== 'undefined') {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'patient') {
          navigate('/patient');
        }
      } catch (e) {}
    }
  }, [navigate]);

  const handleContinue = async () => {
    if (contact.length < 10) {
      setErrors('Valid 10-digit mobile number required');
      return;
    }
    setErrors('');
    setIsLoading(true);
    try {
      const data = await api.checkUser(contact);
      if (data.exists && data.role === 'patient') {
        setStep(1);
      } else if (data.exists) {
        setErrors(`Unauthorized Identity: Registered as ${(data.role || 'unknown').toUpperCase()}`);
      } else {
        setErrors('Patient Identity Not Found in Registry');
      }
    } catch (err: any) {
      setErrors(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;

    setIsLoading(true);
    setErrors('');
    try {
      await api.login(contact, pin, 'patient');
      toast.success('Patient Identity Verified');
      navigate('/patient');
    } catch (err: any) {
      setErrors('Authentication Failed: Invalid PIN');
      toast.error('Identity Verification Failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PortalFrame>
      <div className="flex-1 flex items-center justify-center p-6">
        <FullPageLoader isLoading={isLoading} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm bg-white rounded-[2.5rem] p-8 border border-white"
        >
          <div className="flex flex-col items-center mb-6">
            <img src={BRAND_CONFIG.logo} alt="Logo" className="w-48 mb-2" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0) handleContinue();
              else handleLogin(e);
            }}
            className="space-y-4"
          >
            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-900 mb-1">Patient Login</h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase ">Access Medical Portal</p>
            </div>

            <AnimatePresence mode="wait">
              {step === 0 ? (
                <motion.div
                  key="patient-mobile"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="space-y-6"
                >
                  <div className="relative group">
                    <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-primary transition-colors" size={20} />
                    <input
                      autoFocus
                      type="text"
                      maxLength={10}
                      value={contact}
                      onChange={(e) => setContact(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Mobile Number"
                      className="w-full pl-16 pr-6 py-6 bg-white border-2 border-blue-100 focus:border-brand-primary rounded-3xl font-bold text-lg outline-none transition-all placeholder:text-slate-300 shadow-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-6 bg-[#0f172a] text-white font-bold text-xs uppercase  rounded-3xl transition-all flex items-center justify-center gap-3 group active:scale-95 shadow-lg"
                  >
                    CONTINUE TO VERIFY
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="patient-pin"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="text-[#94a3b8] hover:text-brand-primary transition-colors flex items-center gap-1.5 group mb-4"
                    >
                      <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                      <span className="text-[10px] font-bold uppercase ">BACK</span>
                    </button>

                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 border border-orange-100/30">
                        <Lock size={18} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-800">Identity PIN</h2>
                        <p className="text-[10px] text-slate-440 font-medium">Verify your registered PIN</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between gap-3 py-2">
                    {[0, 1, 2, 3].map((i) => (
                      <input
                        key={i}
                        autoFocus={i === 0}
                        type="text"
                        maxLength={1}
                        value={pin[i] || ''}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          if (val) {
                            const newPin = pin.split('');
                            newPin[i] = val;
                            const joined = newPin.join('');
                            setPin(joined);
                            // Move focus
                            if (i < 3) {
                              const next = e.target.nextElementSibling as HTMLInputElement;
                              if (next) next.focus();
                            }
                          } else {
                            const newPin = pin.split('');
                            newPin[i] = '';
                            setPin(newPin.join(''));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace' && !pin[i] && i > 0) {
                            const prev = (e.target as HTMLInputElement).previousElementSibling as HTMLInputElement;
                            if (prev) prev.focus();
                          }
                        }}
                        className={`w-14 h-16 text-center text-xl font-bold rounded-xl border-2 transition-all outline-none ${pin.length === i ? 'border-orange-400 bg-white' : 'border-slate-50 bg-slate-50/20'
                          } focus:border-orange-400 focus:bg-white`}
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || pin.length < 4}
                    className="w-full py-5 bg-[#0f172a] text-white font-bold text-[10px] uppercase  rounded-[1.5rem] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg mt-4"
                  >
                    ENTER PATIENT PORTAL
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            {errors && <p className="text-red-500 text-[10px] font-bold uppercase mt-4 text-center  leading-relaxed px-4">{errors}</p>}
          </form>

          <div className="mt-4 pt-4 flex items-center justify-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] font-medium text-slate-200 uppercase text-center ">DR.MEET PATIENT SYNC SECURE</span>
          </div>
        </motion.div>
      </div>
    </PortalFrame>
  );
};

export default PatientLogin;
