import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Smartphone,
  Lock,
  ArrowLeft
} from 'lucide-react';
import { BRAND_CONFIG } from '../../../config/branding';
import FullPageLoader from '../../../shared/components/FullPageLoader';
import PortalFrame from '../components/PortalFrame';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const PreExaminerLogin: React.FC = () => {
  const [step, setStep] = useState(0); // 0: Mobile, 1: PIN
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();



  const handleContinue = async () => {
    if (!contact || contact.length < 10) {
      setErrors('Valid 10-digit mobile number required');
      return;
    }

    setIsLoading(true);
    setErrors('');
    try {
      const user = await api.checkUser(contact);

      if (user.role !== 'pre-examiner') {
        setErrors('Unauthorized role/portal mismatch');
        toast.error('This identification belongs to a different clinical portal');
        return;
      }

      setStep(1);
    } catch (error: any) {
      setErrors(error.message);
      toast.error('Staff member not found in medical registry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length < 4) {
      setErrors('Security PIN required');
      return;
    }

    setIsLoading(true);
    setErrors('');
    try {
      const data = await api.login(contact, pin, 'pre-examiner');

      if (data.user.role !== 'pre-examiner') {
        setErrors('Access denied: Unauthorized role');
        toast.error('This portal is for Pre-Examiners only');
        return;
      }

      toast.success('Pre-Examiner workstation unlocked');
      navigate('/pre-examiner');
    } catch (error: any) {
      setErrors(error.message);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PortalFrame>
      <div className="flex-1 flex items-center justify-center p-6">
        <FullPageLoader isLoading={isLoading} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-[2.5rem] p-10 border border-white"
        >
          {/* Logo Section */}
          <div className="flex flex-col items-center mb-10">
            <img src={BRAND_CONFIG.logo} alt="Logo" className="w-48 mb-4" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0) handleContinue();
              else handleLogin(e);
            }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Staff Login</h1>
              <p className="text-sm text-gray-400 font-medium ">Enter your registered mobile number</p>
            </div>

            <AnimatePresence mode="wait">
              {step === 0 ? (
                <motion.div
                  key="pre-mobile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="relative group">
                    <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary transition-colors" size={20} />
                    <input
                      autoFocus
                      type="text"
                      maxLength={10}
                      value={contact}
                      onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                      placeholder="Mobile Number"
                      className="w-full pl-16 pr-6 py-6 border-2 border-slate-100 focus:border-blue-400 rounded-3xl font-bold text-xl outline-none transition-all shadow-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-6 bg-[#0f172a] text-white font-bold text-xs  uppercase rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg"
                  >
                    CONTINUE TO SECURITY PIN
                    <ChevronRight size={18} />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="pre-pin"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="text-[#94a3b8] hover:text-brand-primary transition-colors flex items-center gap-1.5 group mb-4"
                    >
                      <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                      <span className="text-[10px] font-bold uppercase ">BACK</span>
                    </button>

                    <div className="flex items-center gap-4 mb-2">
                      <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 border border-orange-100/30">
                        <Lock size={20} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900">Security PIN</h2>
                        <p className="text-[10px] text-gray-400 font-medium">Verify your high-security staff PIN</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between gap-3 py-4">
                    {[0, 1, 2, 3].map((i) => (
                      <input
                        key={i}
                        autoFocus={i === 0}
                        type="password"
                        maxLength={1}
                        value={pin[i] || ''}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val) {
                            const newPin = pin.split('');
                            newPin[i] = val;
                            const joined = newPin.join('');
                            setPin(joined);
                            // Move focus
                            if (i < 3) {
                              const inputs = e.target.parentElement?.querySelectorAll('input');
                              if (inputs && inputs[i + 1]) (inputs[i + 1] as HTMLInputElement).focus();
                            }
                          } else {
                            const newPin = pin.split('');
                            newPin[i] = '';
                            setPin(newPin.join(''));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace' && !pin[i] && i > 0) {
                            const inputs = (e.target as HTMLInputElement).parentElement?.querySelectorAll('input');
                            if (inputs && inputs[i - 1]) (inputs[i - 1] as HTMLInputElement).focus();
                          }
                        }}
                        className={`w-16 h-20 text-center text-2xl font-bold rounded-2xl border-2 transition-all outline-none ${pin.length === i ? 'border-orange-400 bg-white' : 'border-slate-50 bg-slate-50/20 shadow-none'
                          } focus:border-orange-400 focus:bg-white`}
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || pin.length < 4}
                    className="w-full py-6 bg-[#0f172a] text-white font-bold text-[10px] uppercase  rounded-3xl transition-all shadow-lg active:scale-95"
                  >
                    {isLoading ? 'VERIFYING...' : 'ACCESS WORKSTATION'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            {errors && <p className="text-red-500 text-[10px] font-bold uppercase mt-4 text-center  leading-relaxed px-4">{errors}</p>}
          </form>

          <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] font-bold text-[#94a3b8] uppercase ">WORKSTATION SECURITY SYNC ACTIVE</span>
          </div>
        </motion.div>
      </div>
    </PortalFrame>
  );
};

export default PreExaminerLogin;
