import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Smartphone,
  Lock,
  Stethoscope,
  ArrowLeft
} from 'lucide-react';
import { BRAND_CONFIG } from '../../../config/branding';
import FullPageLoader from '../../../shared/components/FullPageLoader';
import PortalFrame from '../../pre-examiner/components/PortalFrame';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const DoctorLogin: React.FC = () => {
  const [step, setStep] = useState(0); // 0: Mobile, 1: PIN
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Session recovery for authenticated doctors
  React.useEffect(() => {
    const token = localStorage.getItem('dr_meet_token');
    const userStr = localStorage.getItem('dr_meet_user');
    if (token && userStr && token !== 'undefined') {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'doctor') {
          navigate('/doctor');
        }
      } catch (e) {}
    }
  }, [navigate]);

  const handleContinue = async () => {
    if (!contact || contact.length < 10) {
      setErrors('Valid mobile number required');
      return;
    }

    setIsLoading(true);
    setErrors('');
    try {
      const user = await api.checkUser(contact);

      if (user.role !== 'doctor') {
        setErrors('Unauthorized role/portal mismatch');
        toast.error('This identification belongs to a different clinical portal');
        return;
      }

      setStep(1);
    } catch (error: any) {
      setErrors(error.message);
      toast.error('Identity not found in medical registry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length < 4) {
      setErrors('Security PIN is required');
      return;
    }

    setIsLoading(true);
    setErrors('');
    try {
      const data = await api.login(contact, pin, 'doctor');

      if (data.user.role !== 'doctor') {
        setErrors('Access denied: Unauthorized role');
        toast.error('This portal is for Doctors only');
        return;
      }

      toast.success('Doctor authenticated successfully');
      navigate('/doctor');
    } catch (error: any) {
      setErrors(error.message);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PortalFrame>
      <div className="flex-1 flex items-center justify-center p-4 bg-slate-50 overflow-y-auto">
        <FullPageLoader isLoading={isLoading} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-blue-900/5 border border-white my-4"
        >
          {/* Logo Section */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 border border-blue-100/50 shadow-sm">
              <Stethoscope size={28} className="text-blue-600" />
            </div>
            <img src={BRAND_CONFIG.logo} alt="Logo" className="w-40 mb-2" />
            <p className="text-[10px] font-bold text-blue-600 uppercase ">Doctor Login</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0) handleContinue();
              else handleLogin(e);
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">Welcome Back</h1>
              <p className="text-sm text-gray-400 font-medium">Enter your clinical credentials</p>
            </div>

            <AnimatePresence mode="wait">
              {step === 0 ? (
                <motion.div
                  key="mobile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="relative group">
                    <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      autoFocus
                      type="text"
                      maxLength={10}
                      value={contact}
                      onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                      placeholder="Mobile Number"
                      className="w-full pl-16 pr-6 py-5 bg-white border border-gray-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 rounded-2xl font-bold text-lg outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-5 bg-blue-600 text-white font-bold text-lg rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 group"
                  >
                    Authenticate Account
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="pin"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="text-gray-400 hover:text-blue-600 transition-colors flex items-center gap-1.5 group mb-6"
                    >
                      <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                      <span className="text-[10px] font-bold uppercase ">BACK</span>
                    </button>

                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100/30">
                        <Lock size={20} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800">Security PIN</h2>
                        <p className="text-[10px] text-gray-400 font-medium">Please enter your 4-digit clinical PIN</p>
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
                        className={`w-16 h-20 text-center text-2xl font-bold rounded-[1.25rem] border-2 transition-all outline-none ${pin.length === i ? 'border-blue-500 bg-white shadow-lg shadow-blue-50' : 'border-slate-50 bg-slate-50/20 shadow-none'
                          } focus:border-blue-500 focus:bg-white`}
                      />
                    ))}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading || pin.length < 4}
                      className="w-full py-6 bg-blue-600 text-white font-bold text-[10px] uppercase  rounded-[1.5rem] hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 group active:scale-[0.98]"
                    >
                      {isLoading ? 'Verifying...' : 'Initialize Dashboard'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {errors && <p className="text-red-500 text-[10px] font-bold uppercase mt-4 text-center  leading-relaxed px-4">{errors}</p>}
          </form>

          <div className="mt-8 pt-8 border-t border-gray-50 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[9px] font-bold text-gray-300 uppercase ">Medical Cloud Sync Active</span>
            </div>
            <p className="text-[10px] text-gray-400 font-medium text-center">Unauthorized access is strictly prohibited under Clinical Security Guidelines.</p>
          </div>
        </motion.div>
      </div>
    </PortalFrame>
  );
};

export default DoctorLogin;
