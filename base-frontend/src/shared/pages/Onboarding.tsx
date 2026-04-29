import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Check
} from 'lucide-react';
import { BRAND_CONFIG } from '../../config/branding';
import FullPageLoader from '../components/FullPageLoader';

// --- Shared Components ---

const FloatingInput: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  maxLength?: number;
  error?: string;
  verified?: boolean;
  isNumeric?: boolean;
  className?: string;
  textarea?: boolean;
  rows?: number;
}> = ({ label, value, onChange, type = "text", maxLength, error, verified, isNumeric, className, textarea, rows = 4 }) => {
  const [isFocused, setIsFocused] = useState(false);
  const isActive = isFocused || (value && value.length > 0);

  return (
    <div className={`relative w-full ${className}`}>
      <div
        className={`relative flex items-center w-full rounded-2xl border-2 transition-all duration-300 bg-[#F8FAFC] 
          ${textarea ? 'py-4' : 'min-h-[64px]'}
          ${isFocused ? 'border-brand-primary bg-white shadow-xl shadow-blue-50/50' : 'border-transparent'}
          ${error && !isFocused ? 'border-red-300 bg-red-50/30' : ''}`}
      >
        <label
          className={`absolute left-5 transition-all duration-300 pointer-events-none font-[500]
            ${isActive
              ? '-top-2.5 left-4 px-2 bg-white text-[11px] font-[600] uppercase  text-brand-primary z-10'
              : textarea ? 'top-6 text-gray-400 text-base' : 'top-1/2 -translate-y-1/2 text-gray-400 text-base'
            }`}
        >
          {label}
        </label>

        {textarea ? (
          <textarea
            value={value}
            rows={rows}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent border-none px-5 py-2 focus:ring-0 font-[500] text-lg transition-all duration-300 text-gray-900 mt-2"
            style={{ color: BRAND_CONFIG.theme.textDark }}
          />
        ) : (
          <input
            type={type}
            value={value}
            maxLength={maxLength}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => {
              const val = e.target.value;
              if (isNumeric) {
                if (val === '' || /^\d+$/.test(val)) onChange(val);
              } else {
                onChange(val);
              }
            }}
            className={`w-full bg-transparent border-none px-5 focus:ring-0 font-[500] text-lg transition-all duration-300
              ${isActive ? 'opacity-100 mt-2' : 'opacity-0'}`}
            style={{ color: BRAND_CONFIG.theme.textDark }}
          />
        )}
        {verified && !textarea && <CheckCircle2 className="mr-5 text-green-500" size={20} />}
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-[10px] font-[600] mt-1.5 ml-4 uppercase "
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

const StepHeader: React.FC<{ title: string; subtitle: string; current: number; total: number }> = ({ title, subtitle, current, total }) => (
  <div className="mb-10">
    <div className="flex items-center gap-1.5 mb-6">
      {[...Array(total)].map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-700 ${i <= current ? 'w-8 bg-brand-primary' : 'w-2 bg-gray-100'}`}
        />
      ))}
    </div>
    <h2 className="text-4xl font-[500]  mb-2" style={{ color: BRAND_CONFIG.theme.textDark }}>{title}</h2>
    <p className="text-gray-500 font-[400] text-sm leading-relaxed">{subtitle}</p>
  </div>
);

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const totalSteps = 5;

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    email: '',
    otp: '',
    isEmailVerified: false,
    showOtp: false,
    age: '',
    sex: '',
    dob: '',
    weight: '',
    occupation: '',
    chiefComplaints: '',
    healthHistory: {} as { [key: string]: string },
    medications: '',
    pastHistory: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const nextStep = () => setStep((s) => Math.min(s + 1, totalSteps - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleVerifyEmail = () => {
    if (!formData.email.includes('@')) {
      setErrors({ ...errors, email: 'Enter valid email' });
      return;
    }
    setFormData({ ...formData, showOtp: true });
    setErrors({ ...errors, email: '' });
  };

  const handleOtpVerify = () => {
    if (formData.otp === '12345') {
      setFormData({ ...formData, isEmailVerified: true, showOtp: false });
    } else {
      setErrors({ ...errors, otp: 'Invalid 12345' });
    }
  };

  const toggleHealthItem = (item: string) => {
    const newHistory = { ...formData.healthHistory };
    if (newHistory[item] !== undefined) delete newHistory[item];
    else newHistory[item] = '';
    setFormData({ ...formData, healthHistory: newHistory });
  };

  const updateHealthDetail = (item: string, detail: string) => {
    setFormData({
      ...formData,
      healthHistory: { ...formData.healthHistory, [item]: detail }
    });
  };

  const calculateAge = (dobString: string) => {
    if (!dobString) return '';
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age < 0 ? '' : age.toString();
  };

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => { navigate('/patient'); }, 2000);
  };

  const healthItems = [
    "Illness / Injury / Infection / Surgery",
    "Stomach / Gas / Motion problem",
    "Headache / Stress",
    "Allergies / Drug reaction / Blood test",
    "Skin / Muscle / Dental problem",
    "Eyes / Mouth / Nail problem",
    "Brain / Heart problem / BP",
    "Genetic / Family history",
    "TB / Cancer / Depression"
  ];

  const femaleSpecific = [
    "Pregnant woman / Lactating woman",
    "Menstruation / Gynic problem / Contraceptive pill"
  ];

  return (
    <>
      <FullPageLoader isLoading={loading} message="Creating your profile..." />
      <div className="min-h-screen bg-white flex items-center justify-center p-4 selection:bg-blue-100 overflow-x-hidden">
        <div className="flex flex-col md:flex-row items-center justify-center max-w-6xl w-full gap-8 md:gap-24">

          {/* Left Side: Logo & Brand (Same as Login) */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex-1 flex flex-col items-center md:items-end"
          >
            <div className="w-full max-w-[200px] md:max-w-[230px]">
              <img
                src={BRAND_CONFIG.logo}
                alt={`${BRAND_CONFIG.name} Logo`}
                className="w-full h-auto"
              />
            </div>
          </motion.div>

          {/* Vertical Divider (Same as Login) */}
          <div className="hidden md:flex flex-col items-center h-[500px] relative">
            <div className="w-[1px] h-full bg-brand-primary opacity-20 relative">
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-primary rounded-full opacity-60" />
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-primary rounded-full opacity-60" />
            </div>
          </div>

          {/* Right Side: Form Content */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex-1 max-w-md w-full"
          >
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <StepHeader
                    title="Welcome!"
                    subtitle="We couldn't find your account. Let's create a profile for you."
                    current={0}
                    total={totalSteps}
                  />

                  <FloatingInput label="Full Name" value={formData.fullName} onChange={(v) => setFormData({ ...formData, fullName: v })} />
                  <FloatingInput label="Permanent Address" value={formData.address} onChange={(v) => setFormData({ ...formData, address: v })} />

                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch gap-3">
                      <FloatingInput
                        label="Email Address"
                        value={formData.email}
                        onChange={(v) => setFormData({ ...formData, email: v })}
                        error={errors.email}
                        verified={formData.isEmailVerified}
                      />
                      {!formData.isEmailVerified && !formData.showOtp && (
                        <button
                          onClick={handleVerifyEmail}
                          className="px-6 py-4 bg-brand-primary text-white rounded-xl font-[500] hover:opacity-90 transition-all text-xs uppercase  whitespace-nowrap"
                        >
                          Verify
                        </button>
                      )}
                    </div>

                    {formData.showOtp && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                        <FloatingInput
                          label="5-digit OTP"
                          value={formData.otp}
                          onChange={(v) => setFormData({ ...formData, otp: v })}
                          error={errors.otp}
                          maxLength={5}
                          isNumeric
                        />
                        <button
                          onClick={handleOtpVerify}
                          className="px-6 py-4 bg-[#231F20] text-white rounded-xl font-[500] hover:opacity-90 transition-all text-xs uppercase  whitespace-nowrap"
                        >
                          OK
                        </button>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <StepHeader
                    title="Profile Info"
                    subtitle="Provide your details to help us better assist you."
                    current={1}
                    total={totalSteps}
                  />

                  <div className="bg-[#F8FAFC] p-1 rounded-2xl border-2 border-transparent h-[64px] flex">
                    {['Male', 'Female'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setFormData({ ...formData, sex: s })}
                        className={`flex-1 rounded-xl text-xs font-[600] uppercase  transition-all ${formData.sex === s ? 'bg-white text-brand-primary shadow-sm' : 'text-gray-400'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FloatingInput
                      type="date"
                      label="Date of Birth"
                      value={formData.dob}
                      onChange={(v) => {
                        const age = calculateAge(v);
                        setFormData({ ...formData, dob: v, age: age });
                      }}
                    />
                    <FloatingInput label="Weight (kg)" value={formData.weight} onChange={(v) => setFormData({ ...formData, weight: v })} isNumeric />
                  </div>

                  <FloatingInput label="Occupation" value={formData.occupation} onChange={(v) => setFormData({ ...formData, occupation: v })} />
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <StepHeader
                    title="Reason for Visit"
                    subtitle="A brief clinical context of your current concern."
                    current={2}
                    total={totalSteps}
                  />

                  <FloatingInput
                    label="Chief Complaints"
                    value={formData.chiefComplaints}
                    onChange={(v) => setFormData({ ...formData, chiefComplaints: v })}
                    textarea
                    rows={8}
                  />
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <StepHeader
                    title="Health History"
                    subtitle="Select any that apply to you."
                    current={3}
                    total={totalSteps}
                  />

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {[...healthItems, ...(formData.sex === 'Female' ? femaleSpecific : [])].map((item, idx) => (
                      <div key={idx} className="space-y-3">
                        <button
                          onClick={() => toggleHealthItem(item)}
                          className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${formData.healthHistory[item] !== undefined ? 'border-brand-primary bg-blue-50/50 text-brand-primary' : 'border-transparent bg-[#F8FAFC] text-gray-500'}`}
                        >
                          <span className="text-sm font-[500] text-left">{item}</span>
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center border-2 ${formData.healthHistory[item] !== undefined ? 'bg-brand-primary border-brand-primary' : 'border-gray-200'}`}>
                            {formData.healthHistory[item] !== undefined && <Check size={12} className="text-white" />}
                          </div>
                        </button>

                        <AnimatePresence>
                          {formData.healthHistory[item] !== undefined && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <div className="bg-[#F8FAFC] rounded-xl border-2 border-brand-primary/30 p-1">
                                <input
                                  type="text"
                                  placeholder="Please describe..."
                                  value={formData.healthHistory[item]}
                                  onChange={(e) => updateHealthDetail(item, e.target.value)}
                                  className="w-full bg-transparent border-none focus:ring-0 text-sm py-2 px-3 text-gray-700 font-[500]"
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <StepHeader
                    title="Final Step"
                    subtitle="Tell us about any previous history."
                    current={4}
                    total={totalSteps}
                  />

                  <FloatingInput label="Are you taking any medicine?" value={formData.medications} onChange={(v) => setFormData({ ...formData, medications: v })} textarea rows={4} />
                  <FloatingInput label="Any past medical history?" value={formData.pastHistory} onChange={(v) => setFormData({ ...formData, pastHistory: v })} textarea rows={4} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls (Matches Login Button Style) */}
            <div className="mt-12 flex items-center gap-4">
              {step > 0 && (
                <button
                  onClick={prevStep}
                  className="flex items-center justify-center w-14 h-12 rounded-[8px] border-2 border-gray-100 text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all"
                >
                  <ArrowLeft size={20} />
                </button>
              )}

              <button
                onClick={step === totalSteps - 1 ? handleSubmit : nextStep}
                disabled={loading}
                className="px-8 h-12 rounded-[8px] bg-brand-primary text-white font-[200] hover:opacity-90 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 group text-sm uppercase"
              >
                {loading ? 'Submitting...' : step === totalSteps - 1 ? 'Finish' : 'Next'}
                {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </motion.div>
        </div>

        <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
      `}</style>
      </div>
    </>
  );
};

export default Onboarding;
