import { useView } from '../../../contexts/ViewContext';

const hideSteppersCSS = `
  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type=number] {
    -moz-appearance: textfield;
  }
`;
import React, { useState, useEffect, useMemo } from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { api } from '../../../shared/lib/api';

import toast from 'react-hot-toast';
import {
  ChevronRight,
  Activity,
  CheckCircle2,
  Clock,
  X,
  Plus,
  Minus,
  Thermometer,
  Scale,
  Check,
  RotateCcw,
  History,
  Heart,
  Droplet,
  FlaskConical,
  Dna,
  Zap,
  AlertTriangle,
  User,
  Calendar,
  Stethoscope,
  TrendingUp,
  List,
  Ruler,
  ClipboardList
} from 'lucide-react';
import {
  LineChart, Line, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import FullPageLoader from '../../../shared/components/FullPageLoader';

// Animated Medical Icons (Using Lucide + Framer Motion)
const BeatingHeart = () => (
  <motion.div
    animate={{
      scale: [0.95, 1.15, 0.95],
    }}
    transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
    className="text-red-500"
  >
    <Heart size={20} fill="currentColor" />
  </motion.div>
);

const PulsingBlood = () => (
  <motion.div
    animate={{
      fillOpacity: [0.4, 1, 0.4],
      scale: [1, 1.1, 1]
    }}
    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    className="text-rose-500"
  >
    <Droplet size={20} fill="currentColor" />
  </motion.div>
);

const GlowingTube = () => (
  <motion.div className="relative">
    <motion.div
      animate={{ opacity: [0.1, 0.4, 0.1], scale: [0.8, 1.2, 0.8] }}
      transition={{ duration: 2, repeat: Infinity }}
      className="absolute inset-0 bg-emerald-400 blur-xl rounded-full"
    />
    <motion.div
      animate={{
        rotate: [0, 15, -15, 0],
      }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="text-emerald-500 relative"
    >
      <FlaskConical size={20} fill="currentColor" fillOpacity={0.2} />
    </motion.div>
  </motion.div>
);

const FloatingDNA = () => (
  <motion.div
    animate={{
      rotateY: [0, 360],
      y: [0, -4, 0]
    }}
    transition={{
      rotateY: { duration: 3, repeat: Infinity, ease: "linear" },
      y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
    }}
    className="text-indigo-500"
  >
    <Dna size={22} />
  </motion.div>
);

// Calendar Component
const SimpleCalendar = ({ selectedDate, onSelect, onClose }: { selectedDate: string, onSelect: (date: string) => void, onClose: () => void }) => {
  const currentYear = 2026;
  const currentMonth = "Apr";
  const currentMonthIndex = 3;
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonthIndex, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const leadingBlanks = Array.from({ length: firstDayOfMonth }, (_, i) => `blank-${i}`);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="absolute right-0 top-full mt-4 bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-gray-100 p-8 z-[150] w-[340px]"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-base font-semibold text-gray-900">April 2026</h4>
          <p className="text-[10px] font-medium text-gray-400 uppercase ">Select Date</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-2xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
          <div key={d} className="text-[10px] font-bold text-gray-300 text-center py-2 uppercase">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {[...leadingBlanks, ...days].map((cell) => {
          if (typeof cell === 'string') {
            return <div key={cell} className="h-10 w-10" aria-hidden="true" />;
          }

          const d = cell;
          const dateStr = `${currentMonth} ${d}`;
          const isSelected = selectedDate === dateStr;
          const today = new Date();
          const isCurrentMonth = today.getMonth() === currentMonthIndex && today.getFullYear() === currentYear;
          const isCurrent = isCurrentMonth && d === today.getDate();

          return (
            <button
              key={d}
              onClick={() => {
                onSelect(dateStr);
                onClose();
              }}
              className={`relative h-10 w-10 rounded-2xl text-[11px] font-semibold transition-all flex items-center justify-center
                ${isSelected ? 'bg-brand-primary text-white shadow-lg shadow-blue-100' : 'text-gray-600 hover:bg-gray-50'}
                ${isCurrent && !isSelected ? 'text-brand-primary border border-brand-primary/20 bg-brand-primary/5' : ''}
              `}
            >
              {d}
            </button>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
        <button
          onClick={() => {
            const today = new Date();
            const label = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            onSelect(label);
          }}
          className="text-[10px] font-bold text-brand-primary uppercase hover:opacity-70"
        >
          Go to Today
        </button>
        <span className="text-[10px] font-medium text-gray-400 italic">April 2026</span>
      </div>
    </motion.div>
  );
};

interface VitalData {
  temp: number;
  pulse: number;
  spo2: number;
  weight: number;
  height: number;
  bp: string;
}

interface ProfileData {
  address: string;
  occupation: string;
  medications: string;
  pastHistory: string;
  healthHistory?: { [key: string]: string };
}

interface HairAttributes {
  color: string;
  condition: string;
  type: string;
}

interface Patient {
  id: string;
  patientId: number;
  token: string;
  name: string;
  age: number;
  gender: string;
  time?: string;
  type?: string;
  reason?: string;
  status?: string;
  appointmentId?: number;
  completedAt?: string;
  recordedVitals?: VitalData;
  recordedProfile?: ProfileData;
  recordedSymptoms?: string[];
  recordedEmergency?: boolean;
  recordedHairStage?: string;
  recordedHairAttributes?: HairAttributes;
  recordedScalpCondition?: string[];
  recordedOtherHairProblems?: string;
  recordedSkinDiagnosis?: string;
  isRecorded?: boolean;
}

interface FormData {
  vitals: VitalData;
  profileData: ProfileData;
  symptoms: string[];
  isEmergency: boolean;
  hairStage: string;
  hairAttributes: HairAttributes;
  scalpCondition: string[];
  otherHairProblems: string;
  skinDiagnosis: string;
}

const DEFAULT_VITALS: VitalData = {
  temp: 98.6,
  pulse: 72,
  spo2: 98,
  weight: 65,
  height: 170,
  bp: '120/80'
};

const parseNumericVital = (val: any, fallback: number) => {
  if (val === undefined || val === null || val === '') return fallback;
  const parsed = typeof val === 'string' ? parseFloat(val.replace(/[^\d.]/g, '')) : Number(val);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeVitals = (source?: Partial<VitalData> | null): VitalData => ({
  temp: parseNumericVital(source?.temp, DEFAULT_VITALS.temp),
  pulse: parseNumericVital(source?.pulse, DEFAULT_VITALS.pulse),
  spo2: parseNumericVital(source?.spo2, DEFAULT_VITALS.spo2),
  weight: parseNumericVital(source?.weight, DEFAULT_VITALS.weight),
  height: parseNumericVital(source?.height, DEFAULT_VITALS.height),
  bp: typeof source?.bp === 'string' && source.bp.trim() ? source.bp : DEFAULT_VITALS.bp
});

const FormOverlay = ({ patient, onClose, onSubmit, onEmergencyToggle, readOnly, asPage = false, patientMedicalStatus, patientAppointments = [] }: {
  patient: any;
  onClose: () => void;
  onSubmit: (id: string, data: any) => void;
  onEmergencyToggle: (id: string, isEmergency: boolean) => void;
  readOnly: boolean;
  asPage?: boolean;
  patientMedicalStatus?: any;
  patientAppointments?: any[];
}) => {
  const { isTablet: _ } = useView();

  const pageScaleStyle = undefined;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [symptoms, setSymptoms] = useState<string[]>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    const backendSymptoms = patient.recordedSymptoms || [];
    if (saved) {
      const data = JSON.parse(saved);
      if (Array.isArray(data.symptoms)) return Array.from(new Set([...backendSymptoms, ...data.symptoms]));
    }
    return backendSymptoms;
  });

  const [showHistory, setShowHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<'list' | 'graph'>('list');

  const [isEmergency, setIsEmergency] = useState<boolean>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (typeof data.isEmergency === 'boolean') return data.isEmergency;
    }
    return patient.recordedEmergency || false;
  });

  const COMMON_MEDS = [
    'Paracetamol', 'Metformin', 'Amlodipine', 'Omeprazole',
    'Atorvastatin', 'Levothyroxine', 'Albuterol', 'Losartan',
    'Gabapentin', 'Sertraline'
  ];

  const COMMON_CONDITIONS = [
    'Hypertension', 'Diabetes', 'Asthma', 'Thyroid',
    'Arthritis', 'Anxiety', 'GERD', 'Cholesterol',
    'Migraine', 'Back Pain'
  ];

  const [profileData, setProfileData] = useState<ProfileData>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    const backendProfile = patient.recordedProfile || {
      address: '',
      occupation: '',
      medications: '',
      pastHistory: '',
      healthHistory: {} as { [key: string]: string },
    };
    if (saved) {
      const data = JSON.parse(saved);
      if (data.profileData) {
        return {
          ...backendProfile,
          ...data.profileData,
          healthHistory: {
            ...(backendProfile.healthHistory || {}),
            ...(data.profileData.healthHistory || {})
          }
        };
      }
    }
    return backendProfile;
  });

  const [vitals, setVitals] = useState<VitalData>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.vitals) return data.vitals;
    }
    return normalizeVitals(patient.recordedVitals);
  });

  const [touchedVitals, setTouchedVitals] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (Array.isArray(data.touchedVitals)) return new Set(data.touchedVitals);
    }
    return new Set();
  });

  const [formTab, setFormTab] = useState<'vitals' | 'checklist' | 'profile' | 'hair'>('vitals');

  const [hairStage, setHairStage] = useState<string>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.hairStage) return data.hairStage;
    }
    return patient.recordedHairStage || '';
  });

  const [hairAttributes, setHairAttributes] = useState<HairAttributes>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.hairAttributes) return data.hairAttributes;
    }
    return patient.recordedHairAttributes || { color: '', condition: '', type: '' };
  });

  const [scalpCondition, setScalpCondition] = useState<string[]>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (Array.isArray(data.scalpCondition)) return data.scalpCondition;
    }
    return patient.recordedScalpCondition || [];
  });

  const [otherHairProblems] = useState<string>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.otherHairProblems) return data.otherHairProblems;
    }
    return patient.recordedOtherHairProblems || '';
  });

  const [skinDiagnosis, setSkinDiagnosis] = useState<string>(() => {
    const saved = localStorage.getItem(`pe-session-${patient.id}`);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.skinDiagnosis) return data.skinDiagnosis;
    }
    return patient.recordedSkinDiagnosis || '';
  });

  const SCALP_OPTIONS = ['Normal', 'Dry', 'Oily', 'Unhealthy', 'Dandruff', 'Inflamed', 'Itchy', 'Redness', 'Scaling'];
  const HAIR_COLORS = ['Black', 'Brown', 'Blonde', 'Red', 'Grey', 'White', 'Dyed', 'Highlight'];
  const HAIR_CONDITIONS_LIST = ['Normal', 'Dry', 'Oily', 'Thinning', 'Damaged', 'Brittle', 'Greasy', 'Frizzy', 'Color Treated', 'Split Ends', 'Healthy'];
  const HAIR_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily', 'Bald'];

  useEffect(() => {
    // Pulse high-fidelity diagnostic registry synchronization
    if (patientMedicalStatus) {
      const saved = localStorage.getItem(`pe-session-${patient.id}`);
      const savedData = saved ? JSON.parse(saved) : null;
      const savedProfile = savedData?.profileData;

      // 1. Hydrate Profile Data (Longitudinal) - Robust Deep Merge
      setProfileData(prev => {
        const normalizeToString = (val: any) => {
          if (Array.isArray(val)) return val.join(', ');
          return String(val || '');
        };

        const nextMedications = normalizeToString(savedProfile?.medications || patientMedicalStatus.current_medications || prev.medications);
        const nextPastHistory = normalizeToString(savedProfile?.pastHistory || patientMedicalStatus.past_history || prev.pastHistory);

        let backendHistory = patientMedicalStatus.medical_history;
        if (typeof backendHistory === 'string' && backendHistory.trim()) {
          try { backendHistory = JSON.parse(backendHistory); } catch (e) { backendHistory = {}; }
        } else if (!backendHistory || typeof backendHistory !== 'object') {
          backendHistory = {};
        }

        // Deep merge health history: keep local session changes but hydrate missing facts from backend
        const nextHealthHistory = {
          ...backendHistory,
          ...(prev.healthHistory || {}),
          ...(savedProfile?.healthHistory || {}),
          'Blood Group': patientMedicalStatus.blood_group || (prev.healthHistory as any)?.['Blood Group'] || ''
        };

        return {
          ...prev,
          medications: nextMedications,
          pastHistory: nextPastHistory,
          healthHistory: nextHealthHistory
        };
      });

      // 2. Hydrate Visit-Specific Assessments (If not already in transient session or if in readOnly mode)
      if (!savedData || readOnly) {
        setVitals({
          temp: parseFloat(String(patientMedicalStatus.temperature || '98.6').replace(/[^\d.]/g, '')),
          pulse: parseInt(String(patientMedicalStatus.heart_rate || '72')),
          spo2: parseInt(String(patientMedicalStatus.oxygen_saturation || '98')),
          weight: parseFloat(String(patientMedicalStatus.body_weight || '65')),
          height: parseFloat(String(patientMedicalStatus.height || '170')),
          bp: patientMedicalStatus.bp || '120/80'
        });

        const parseJson = (val: any) => {
          if (!val) return [];
          if (Array.isArray(val)) return val;
          try { return JSON.parse(val); } catch (e) { return []; }
        };

        setSymptoms(parseJson(patientMedicalStatus.clinical_checklist));
        setHairStage(patientMedicalStatus.pattern_stage || '');
        setScalpCondition(parseJson(patientMedicalStatus.scalp_analysis));
        setHairAttributes({
          color: patientMedicalStatus.hair_color || '',
          condition: patientMedicalStatus.hair_condition || '',
          type: patientMedicalStatus.hair_type || ''
        });
        setSkinDiagnosis(patientMedicalStatus.clinical_diagnosis_notes || '');
      }
    }
  }, [patientMedicalStatus, readOnly, patient.id]);

  useEffect(() => {
    if (readOnly) return;
    const sessionData = {
      vitals,
      touchedVitals: Array.from(touchedVitals),
      symptoms,
      profileData,
      hairStage,
      hairAttributes,
      scalpCondition,
      skinDiagnosis
    };
    localStorage.setItem(`pe-session-${patient.id}`, JSON.stringify(sessionData));
  }, [vitals, touchedVitals, symptoms, profileData, hairStage, hairAttributes, scalpCondition, skinDiagnosis, patient.id, readOnly]);

  const setVitalDirect = (key: keyof VitalData, val: string) => {
    if (key === 'bp' || readOnly) return;
    const num = val === '' ? 0 : parseFloat(val);
    setVitals(prev => ({ ...prev, [key]: isNaN(num) ? prev[key as keyof VitalData] : num }));
    setTouchedVitals(prev => new Set(prev).add(key));
  };

  const handleVitalsChange = (key: keyof VitalData, delta: number) => {
    if (readOnly) return;
    setVitals(prev => {
      const current = Number(prev[key]);
      const newVal = isNaN(current) ? delta : current + delta;
      return { ...prev, [key]: newVal > 0 ? Number(newVal.toFixed(1)) : 0 };
    });
    setTouchedVitals(prev => new Set(prev).add(key));
  };

  const toggleSymptom = (symptom: string) => {
    if (readOnly) return;
    setSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const MetricStepper: React.FC<{
    label: string,
    value: number,
    keyName: keyof typeof vitals,
    unit: string,
    icon: any,
    color: string,
    step?: number,
    hideButtons?: boolean
  }> = ({ label, value, keyName, unit, icon: Icon, color, step = 1, hideButtons = false }) => (
    <div className="p-5 bg-[#f8f9fa] rounded-[2rem] border border-transparent hover:border-gray-100 transition-all flex flex-col justify-between h-[120px] relative shadow-sm">
      <label className="text-[8px] font-bold text-gray-400 uppercase  block">{label}</label>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-3">
          <Icon className={color} size={22} strokeWidth={2} />
          <div className="flex items-start gap-1.5">
            <input
              type="number"
              value={Number.isFinite(value) ? value : DEFAULT_VITALS[keyName as keyof VitalData]}
              disabled={readOnly}
              placeholder="--"
              onChange={(e) => setVitalDirect(keyName, e.target.value)}
              className="w-[4.8rem] bg-transparent border-none p-0 focus:ring-0 font-bold text-2xl text-[#0f172a] leading-none h-8 disabled:opacity-60 placeholder:text-gray-200"
            />
            <span className="text-[8px] font-bold text-gray-300 uppercase  pt-1">{unit}</span>
          </div>
        </div>

        {!hideButtons && (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={readOnly}
              onClick={() => handleVitalsChange(keyName, -step)}
              className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-red-500 active:scale-95 transition-all"
            >
              <Minus size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => handleVitalsChange(keyName, step)}
              className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-brand-primary active:scale-95 transition-all"
            >
              <Plus size={18} strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const highDensityData = Array.from({ length: 20 }, (_) => ({
    val: 60 + Math.random() * 40,
    val2: 40 + Math.random() * 20,
    val3: 80 + Math.random() * 10,
  }));

  const symptomList = [
    'None (Asymptomatic)', 'Fever', 'Cough', 'Cold', 'Body Pain',
    'Headache', 'Vomiting', 'Diarrhea',
    'Chest Pain', 'Breathing Difficulty'
  ];

  const toggleHealthItem = (item: string) => {
    if (readOnly) return;
    const newHistory = { ...(profileData.healthHistory || {}) };
    if (newHistory[item] !== undefined) delete newHistory[item];
    else newHistory[item] = '';
    setProfileData({ ...profileData, healthHistory: newHistory });
  };

  const updateHealthDetail = (item: string, detail: string) => {
    if (readOnly) return;
    setProfileData({
      ...profileData,
      healthHistory: { ...(profileData.healthHistory || {}), [item]: detail }
    });
  };

  const toggleChip = (field: 'medications' | 'pastHistory', value: string) => {
    if (readOnly) return;
    setProfileData((prev: ProfileData) => {
      const current = String(prev[field] || '').split(', ').filter((v: string) => v);
      const exists = current.includes(value);
      const next = exists
        ? current.filter((v: string) => v !== value)
        : [...current, value];
      return { ...prev, [field]: next.join(', ') };
    });
  };

  const healthItems = [
    "Illness / Injury / Infection / Surgery",
    "Stomach / Gas / Motion problem",
    "Headache / Stress",
    "Allergies / Drug reaction",
    "Skin / Muscle / Dental problem",
    "Eyes / Mouth / Nail problem",
    "Brain / Heart problem / BP",
    "Genetic / Family history",
    "TB / Cancer / Depression"
  ];

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (readOnly) {
      onClose();
      return;
    }
    // Comprehensive Section Validation
    const missingSections = [];
    
    // Vitals Validation Removed: Allow submission without all parameters

    // 2. Patient Profile Validation
    if (!profileData.medications || !profileData.pastHistory) missingSections.push("Patient Profile");

    // 3. Clinical Checklist Validation
    if (symptoms.length === 0) missingSections.push("Clinical Checklist");

    // 4. Hair & Scalp Condition Validation
    const incompleteHair = !hairStage || scalpCondition.length === 0;
    if (incompleteHair) missingSections.push("Hair Condition Assessment");

    if (missingSections.length > 0) {
      toast.error(`Form Incomplete: Please record ${missingSections.join(", ")}.`, {
        icon: '⚠️',
        style: { borderRadius: '1.5rem', background: '#1e293b', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
      });
      return;
    }

    setIsSubmitting(true);
    try {
      localStorage.removeItem(`pe-session-${patient.id}`);
      await onSubmit(patient.id, {
        vitals,
        profileData,
        symptoms,
        isEmergency,
        hairStage,
        hairAttributes,
        scalpCondition,
        otherHairProblems,
        skinDiagnosis
      });
      toast.success(`Vitals recorded for ${patient.name}`, {
        style: {
          border: '1px solid #10B981',
          padding: '16px',
          color: '#065F46',
        },
      });
    } catch (err) {
      toast.error('Failed to store vitals in clinical registry');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={asPage ? { opacity: 0, y: 12 } : { y: '100%' }}
      animate={asPage ? { opacity: 1, y: 0 } : { y: 0 }}
      exit={asPage ? { opacity: 0, y: 12 } : { y: '100%' }}
      transition={asPage ? { duration: 0.25, ease: 'easeOut' } : { type: 'spring', damping: 25, stiffness: 200 }}
      className={asPage
        ? 'absolute inset-0 bg-white z-[80] flex flex-col overflow-hidden'
        : 'absolute inset-x-0 bottom-0 top-[8%] bg-white z-[100] rounded-t-[3.5rem] shadow-[0_-20px_60px_rgba(0,0,0,0.15)] border-t border-gray-100 flex flex-col overflow-hidden'}
    >
      <style>{hideSteppersCSS}</style>
      <div
        style={pageScaleStyle}
        className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden p-4 md:p-6"
      >
        <div className="flex items-center justify-between mb-16 shrink-0 pt-4 px-2">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-[1.25rem] bg-[#0f172a] text-white flex items-center justify-center font-bold shadow-xl shadow-gray-200 text-lg ">
              T-{patient.token}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0f172a] mb-1.5 leading-none ">{patient.name}</h2>
              <p className="text-[11px] font-medium text-[#0052cc] italic leading-tight opacity-80">"{patient.reason || 'Routine health checkup and blood report review'}"</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={async () => {
                if (readOnly) return;
                const nextStatus = !isEmergency;
                setIsEmergency(nextStatus);
                try {
                  if (patient.appointmentId) {
                    await api.updateEmergencyStatus(patient.appointmentId, nextStatus);
                    onEmergencyToggle(patient.id, nextStatus);
                    toast.success(nextStatus ? 'Marked as Emergency' : 'De-marked as Emergency');
                  }
                } catch (err) {
                  toast.error('Triage synchronization failed');
                  setIsEmergency(!nextStatus); // Revert
                }
              }}
              className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center transition-all shadow-sm
                ${isEmergency
                  ? 'bg-red-500 text-white shadow-red-200 animate-pulse'
                  : 'bg-red-50 text-red-500 hover:bg-red-100'}`}
            >
              <AlertTriangle size={20} strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center transition-all shadow-sm
                ${showHistory ? 'bg-orange-500 text-white shadow-lg' : 'bg-[#fff4ed] text-orange-600 hover:bg-orange-100'}`}
            >
              <History size={20} strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={isSubmitting}
              className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center transition-all shadow-xl shadow-gray-200
                ${readOnly ? 'bg-gray-100 text-gray-500' : 'bg-[#0f172a] text-white hover:bg-black'}`}
            >
              {isSubmitting ? <RotateCcw className="animate-spin" size={20} strokeWidth={2} /> : <CheckCircle2 size={20} strokeWidth={2} />}
            </button>
          </div>
        </div>
        <div className={`flex items-center gap-4 mb-6 shrink-0 w-full`}>
          <div className="flex bg-[#f8f9fa] p-1.5 rounded-[2rem] relative w-full h-20 items-center">
            {[
              { id: 'vitals', label: 'Vitals Entry' },
              { id: 'profile', label: 'Patient Profile' },
              { id: 'checklist', label: 'Clinical Checklist' },
              { id: 'hair', label: 'Hair Condition' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFormTab(tab.id as any);
                  setShowHistory(false);
                }}
                className={`flex-1 relative z-10 h-16 flex flex-col justify-center text-[10px] font-bold uppercase  transition-colors duration-300 ${formTab === tab.id && !showHistory ? 'text-[#0052cc]' : 'text-[#94a3b8] hover:text-[#475569]'}`}
              >
                {formTab === tab.id && !showHistory && (
                  <motion.div
                    layoutId="formTabPill"
                    className="absolute inset-0 bg-white rounded-[1.5rem] shadow-sm z-[-1]"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="whitespace-nowrap px-4">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar relative">
          <AnimatePresence mode="wait">
            {!showHistory ? (
              <motion.form
                key="vitals"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className="space-y-6 pb-10"
              >
                <div className="pb-10 space-y-4">
                  <AnimatePresence mode="wait">
                    {formTab === 'vitals' ? (
                      <motion.div
                        key="vitals-grid"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-2 gap-5 pt-2"
                      >
                        <MetricStepper
                          label="Core Temperature"
                          value={vitals.temp}
                          keyName="temp"
                          unit="°F"
                          icon={Thermometer}
                          color="text-orange-500"
                          step={0.1}
                        />
                        <MetricStepper
                          label="Resting Heart Rate"
                          value={vitals.pulse}
                          keyName="pulse"
                          unit="BPM"
                          icon={Heart}
                          color="text-red-500"
                          step={1}
                        />
                        <div className="p-5 bg-[#f8f9fa] rounded-[2rem] transition-all flex flex-col justify-between h-[120px] shadow-sm">
                          <label className="text-[8px] font-bold text-gray-400 uppercase  block">Blood Pressure</label>
                          <div className="flex items-center gap-4 mt-auto">
                            <Activity className="text-blue-500" size={22} strokeWidth={2} />
                            <input
                              type="text"
                              value={vitals.bp ?? ''}
                              disabled={readOnly}
                              placeholder="-- / --"
                              onChange={(e) => {
                                setVitals((prev: VitalData) => ({ ...prev, bp: e.target.value }));
                                setTouchedVitals(prev => new Set(prev).add('bp'));
                              }}
                              className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-2xl text-[#0f172a] leading-none h-8 disabled:opacity-60 placeholder:text-gray-200"
                            />
                          </div>
                        </div>
                        <MetricStepper
                          label="Oxygen Saturation"
                          value={vitals.spo2}
                          keyName="spo2"
                          unit="SpO2"
                          icon={Zap}
                          color="text-teal-500"
                          step={1}
                          hideButtons={false}
                        />
                        <MetricStepper
                          label="Body Weight"
                          value={vitals.weight}
                          keyName="weight"
                          unit="KG"
                          icon={Scale}
                          color="text-purple-500"
                          step={0.5}
                        />
                        <MetricStepper
                          label="Patient Height"
                          value={vitals.height}
                          keyName="height"
                          unit="CM"
                          icon={Ruler}
                          color="text-indigo-500"
                          step={1}
                        />
                      </motion.div>
                    ) : formTab === 'profile' ? (
                      <motion.div
                        key="profile-grid"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8 pt-4"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-2 ml-1">
                            <Activity size={12} className="text-brand-primary/40" />
                            <label className="text-[9px] font-bold text-gray-400 uppercase block">Medical History Checklist</label>
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            {healthItems.map((item, idx) => {
                              const isActive = (profileData.healthHistory || {})[item] !== undefined;
                              return (
                                <div key={idx} className="space-y-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleHealthItem(item)}
                                    className={`w-full flex items-center justify-between p-3.5 px-5 rounded-2xl border transition-all duration-300
                                    ${isActive ? 'bg-white border-brand-primary/20 shadow-md shadow-blue-50/50' : 'bg-white border-gray-100 hover:border-gray-200 shadow-sm shadow-gray-100/10'}
                                    ${readOnly ? 'cursor-default' : ''}`}
                                  >
                                    <span className={`font-bold text-xs transition-colors ${isActive ? 'text-brand-primary' : 'text-gray-500'}`}>
                                      {item}
                                    </span>
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300
                                    ${isActive ? 'bg-brand-primary border-brand-primary' : 'bg-white border-gray-100'}`}>
                                      {isActive ? <Check size={12} className="text-white" /> : <Plus size={12} className="text-gray-300" />}
                                    </div>
                                  </button>
                                  <AnimatePresence>
                                    {isActive && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                      >
                                        <input
                                          type="text"
                                          placeholder="Add clinical details..."
                                          value={(profileData.healthHistory || {})[item]}
                                          onChange={(e) => updateHealthDetail(item, e.target.value)}
                                          disabled={readOnly}
                                          className="w-full bg-white border border-brand-primary/10 rounded-xl text-xs py-3 px-4 font-medium focus:ring-4 focus:ring-brand-primary/5 outline-none transition-all disabled:opacity-60"
                                        />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block mb-4 ml-1">Current Medications</label>
                            <div className="flex flex-wrap gap-2">
                              {COMMON_MEDS.map(med => (
                                <button
                                  key={med}
                                  type="button"
                                  onClick={() => toggleChip('medications', med)}
                                  className={`px-4 py-2 rounded-xl text-[10px] border font-bold transition-all
                                  ${profileData.medications.includes(med)
                                      ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                      : 'bg-white border-gray-100 text-gray-400 hover:border-brand-primary/30 hover:text-brand-primary'}`}
                                >
                                  {med}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block mb-4 ml-1">Past Medical History</label>
                            <div className="flex flex-wrap gap-2">
                              {COMMON_CONDITIONS.map(cond => (
                                <button
                                  key={cond}
                                  type="button"
                                  onClick={() => toggleChip('pastHistory', cond)}
                                  className={`px-4 py-2 rounded-xl text-[10px] border font-bold transition-all
                                  ${profileData.pastHistory.includes(cond)
                                      ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                      : 'bg-white border-gray-100 text-gray-400 hover:border-brand-primary/30 hover:text-brand-primary'}`}
                                >
                                  {cond}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>


                      </motion.div>
                    ) : formTab === 'hair' ? (
                      <motion.div
                        key="hair-content"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8 pt-4"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-4 ml-1">
                            <Activity size={14} className="text-brand-primary" />
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block">
                              {patient.gender === 'Male' ? 'Pattern Stage (Male)' : 'Pattern Stage (Female)'}
                            </label>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[

                              { label: 'Stage I', desc: 'Minimal recession' },
                              { label: 'Stage II', desc: 'Slight recession' },
                              { label: 'Stage III', desc: 'Deep recession' },
                              { label: 'Stage III Vertex', desc: 'Vertex thinning' },
                              { label: 'Stage IV', desc: 'Significant loss' },
                              { label: 'Stage V', desc: 'Severe recession' },
                              { label: 'Stage VI', desc: 'Large bald area' },
                              { label: 'Stage VII', desc: 'Total vertex loss' }






                            ].map((stage) => {
                              const isActive = hairStage === stage.label;
                              return (
                                <button
                                  key={stage.label}
                                  type="button"
                                  onClick={() => !readOnly && setHairStage(stage.label)}
                                  className={`flex flex-col p-4 rounded-2xl border-2 transition-all duration-300 relative group
                                  ${isActive
                                      ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                      : 'bg-white border-gray-100 text-gray-900 hover:border-brand-primary/20 hover:bg-gray-50/50'}`}
                                >
                                  <span className={`font-bold uppercase  text-[9px] mb-1 ${isActive ? 'text-blue-100' : 'text-gray-400'}`}>
                                    {stage.label}
                                  </span>
                                  <p className="font-bold text-xs leading-tight">
                                    {stage.desc}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>



                        <div className="grid grid-cols-3 gap-4">
                          <div className="bg-gray-50/50 p-4 rounded-[1.5rem] border border-gray-100/60 transition-all hover:border-brand-primary/20 group">
                            <label className="text-[8px] font-bold text-gray-400 uppercase block mb-2.5 ml-1 transition-colors group-hover:text-brand-primary">Hair Color</label>
                            <select
                              value={hairAttributes.color}
                              onChange={(e) => setHairAttributes({ ...hairAttributes, color: e.target.value })}
                              disabled={readOnly}
                              className="w-full bg-white rounded-xl border-none focus:ring-4 focus:ring-brand-primary/5 font-bold text-gray-900 text-[11px] py-2.5 px-4 transition-all disabled:opacity-60 shadow-sm appearance-none cursor-pointer"
                            >
                              <option value="">Select Color</option>
                              {HAIR_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <div className="bg-gray-50/50 p-4 rounded-[1.5rem] border border-gray-100/60 transition-all hover:border-brand-primary/20 group">
                            <label className="text-[8px] font-bold text-gray-400 uppercase block mb-2.5 ml-1 transition-colors group-hover:text-brand-primary">Hair Condition</label>
                            <select
                              value={hairAttributes.condition}
                              onChange={(e) => setHairAttributes({ ...hairAttributes, condition: e.target.value })}
                              disabled={readOnly}
                              className="w-full bg-white rounded-xl border-none focus:ring-4 focus:ring-brand-primary/5 font-bold text-gray-900 text-[11px] py-2.5 px-4 transition-all disabled:opacity-60 shadow-sm appearance-none cursor-pointer"
                            >
                              <option value="">Select Condition</option>
                              {HAIR_CONDITIONS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <div className="bg-gray-50/50 p-4 rounded-[1.5rem] border border-gray-100/60 transition-all hover:border-brand-primary/20 group">
                            <label className="text-[8px] font-bold text-gray-400 uppercase block mb-2.5 ml-1 transition-colors group-hover:text-brand-primary">Hair Type</label>
                            <select
                              value={hairAttributes.type}
                              onChange={(e) => setHairAttributes({ ...hairAttributes, type: e.target.value })}
                              disabled={readOnly}
                              className="w-full bg-white rounded-xl border-none focus:ring-4 focus:ring-brand-primary/5 font-bold text-gray-900 text-[11px] py-2.5 px-4 transition-all disabled:opacity-60 shadow-sm appearance-none cursor-pointer"
                            >
                              <option value="">Select Type</option>
                              {HAIR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-0">
                          <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100/60">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block mb-4 ml-1">Scalp Analysis</label>
                            <div className="flex flex-wrap gap-2">
                              {SCALP_OPTIONS.map(opt => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    if (readOnly) return;
                                    setScalpCondition(prev =>
                                      prev.includes(opt) ? prev.filter(s => s !== opt) : [...prev, opt]
                                    );
                                  }}
                                  className={`px-4 py-2 rounded-xl text-[10px] border font-bold transition-all
                                  ${scalpCondition.includes(opt)
                                      ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                      : 'bg-white border-gray-100 text-gray-400 hover:border-brand-primary/30 hover:text-brand-primary'}`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100/60">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block mb-4 ml-1">Clinical Diagnosis & Notes</label>
                            <textarea
                              value={skinDiagnosis}
                              onChange={(e) => setSkinDiagnosis(e.target.value)}
                              placeholder="Enter diagnosis notes..."
                              rows={3}
                              disabled={readOnly}
                              className="w-full bg-white rounded-2xl border-2 border-gray-100 focus:border-brand-primary/20 focus:ring-0 resize-none font-bold text-gray-900 placeholder:text-gray-300 text-sm py-4 px-6 transition-all disabled:opacity-60"
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="checklist-content"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8 pt-4"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-4 ml-1">
                            <ClipboardList size={14} className="text-teal-600" />
                            <label className="text-[10px] font-bold text-gray-400 uppercase  block">Symptoms Checklist</label>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {symptomList.map((symptom) => {
                              const isSelected = symptoms.includes(symptom);
                              return (
                                <button
                                  key={symptom}
                                  type="button"
                                  onClick={() => toggleSymptom(symptom)}
                                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left
                                  ${isSelected
                                      ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                                      : 'bg-white border-gray-100 text-gray-600 hover:border-gray-200'}`}
                                >
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all
                                  ${isSelected ? 'border-white bg-white/20' : 'border-gray-200 bg-white'}`}>
                                    {isSelected && <CheckCircle2 size={14} />}
                                  </div>
                                  <span className="font-bold text-xs uppercase ">
                                    {symptom}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="pb-10 space-y-6"
              >
                <div className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-50/50">
                  <h4 className="text-[10px] font-bold text-blue-900/50 uppercase  mb-4 ml-1">Patient Fast-Profile</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                      <p className="text-[10px] text-gray-400 uppercase font-[500]  mb-1">Blood Group</p>
                      <p className="text-lg font-bold text-gray-900">{patientAppointments?.[0]?.blood_group || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                      <p className="text-[10px] text-gray-400 uppercase font-[500]  mb-1">Clinical Status</p>
                      <p className="text-lg font-bold text-emerald-600">{patientMedicalStatus?.blood_status || 'Stable'}</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                      <p className="text-[10px] text-gray-400 uppercase font-[500]  mb-1">Last Update</p>
                      <p className="text-lg font-bold text-gray-900">
                        {patientMedicalStatus?.updated_at
                          ? new Date(patientMedicalStatus.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
                          : 'No Record'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-2 mt-8 mb-6">
                    <div className="flex items-baseline gap-4">
                      <h4 className="text-xl font-bold text-gray-900">Historical Visit Logs</h4>
                      <span className="text-xs font-medium text-gray-400">Total {patientAppointments.length} Records</span>
                    </div>
                    <div className="flex bg-gray-100/80 p-1.5 rounded-[1.4rem] relative border border-gray-100/50 shadow-inner">
                      <button
                        type="button"
                        onClick={() => setHistoryTab('list')}
                        className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${historyTab === 'list' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        {historyTab === 'list' && (
                          <motion.div
                            layoutId="historyTabActive"
                            className="absolute inset-0 bg-white rounded-[0.9rem] shadow-sm z-[-1]"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        <List size={22} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistoryTab('graph')}
                        className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${historyTab === 'graph' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        {historyTab === 'graph' && (
                          <motion.div
                            layoutId="historyTabActive"
                            className="absolute inset-0 bg-white rounded-[0.9rem] shadow-sm z-[-1]"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        <TrendingUp size={22} />
                      </button>
                    </div>
                  </div>

                  {historyTab === 'list' ? (
                    <div className="grid grid-cols-1 gap-4 pb-20">
                      {patientAppointments.map((visit, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            // Archive current temporary work if switching to historical review
                            setVitals(normalizeVitals({
                              temp: visit.temperature,
                              pulse: visit.heart_rate,
                              spo2: visit.oxygen_saturation,
                              weight: visit.body_weight,
                              height: visit.height,
                              bp: visit.registered_bp || visit.bp
                            }));

                            const parseJson = (val: any) => {
                              if (!val) return [];
                              if (Array.isArray(val)) return val;
                              try { return JSON.parse(val); } catch (e) { return []; }
                            };

                            setSymptoms(parseJson(visit.clinical_checklist));
                            
                            // Synchronize history profile data
                            setProfileData(prev => ({
                              ...prev,
                              healthHistory: parseJson(visit.medical_history)
                            }));

                            // Synchronize hair biomarkers from history
                            setHairStage(visit.pattern_stage || '');
                            setScalpCondition(parseJson(visit.scalp_analysis));
                            setSkinDiagnosis(visit.clinical_diagnosis_notes || '');
                            setFormTab('vitals');
                            setShowHistory(false);
                            toast.success(`Reviewing records from ${new Date(visit.appointment_date).toLocaleDateString()}`);
                          }}
                          className="p-6 bg-white rounded-[2.5rem] border border-[#f1f3f6] cursor-pointer transition-all hover:bg-slate-50 hover:border-brand-primary/20 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] group flex items-center gap-6"
                        >
                          {/* Icon Circle */}
                          <div className="w-14 h-14 rounded-full bg-white border border-[#f1f3f6] flex items-center justify-center text-[#94a3b8] shrink-0 group-hover:text-brand-primary group-hover:border-brand-primary/20 transition-all duration-500 shadow-sm">
                            <History size={22} strokeWidth={1.5} />
                          </div>

                          {/* Visit Details */}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1.5">
                              <h4 className="text-[18px] font-bold text-[#1e293b] ">
                                {new Date(visit.appointment_date).toLocaleDateString([], { month: 'short', year: 'numeric', day: 'numeric' })}
                              </h4>
                              <span className="px-3 py-1 bg-[#f1f3f6] text-[#64748b] rounded-full text-[9px] font-bold uppercase ">
                                {visit.status === 'completed' ? 'COMPLETED' : 'FOLLOW-UP'}
                              </span>
                              {visit.is_emergency === 1 && (
                                <span className="px-3 py-1 bg-[#f1f3f6] text-[#64748b] rounded-full text-[9px] font-bold uppercase  border border-gray-200">
                                  Emergency
                                </span>
                              )}
                            </div>
                            <p className="text-[14px] font-medium text-[#64748b] ">
                              Past Vitals:
                              <span className="text-slate-900 ml-1">
                                {visit.temperature || '--'}°F •
                                {visit.heart_rate || '--'} BPM •
                                {visit.oxygen_saturation || '--'}% SpO2 •
                                {visit.registered_bp || visit.bp || '--'} mmHg •
                                {visit.body_weight || '--'} KG •
                                {visit.height || '--'} CM
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-6 pb-20">
                      {/* Heart Rate Activity */}
                      <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden transition-all duration-300 group h-[240px]">
                        <div className="relative z-10 flex justify-between items-start">
                          <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase ">Heart-rate Activity</p>
                            <div className="flex items-baseline gap-2 mt-2">
                              <h4 className="text-3xl font-bold text-gray-900 group-hover:text-red-600 transition-colors  transition-all duration-300">{patientMedicalStatus?.heart_rate || '--'}</h4>
                              <span className="text-[11px] font-bold text-gray-400 uppercase ">BPM</span>
                            </div>
                          </div>
                          <div className="p-4 bg-red-50 rounded-[1.5rem] transition-transform">
                            <BeatingHeart />
                          </div>
                        </div>

                        <div className="h-32 -mx-8 -mb-4 opacity-100 transition-opacity">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={highDensityData}>
                              <Line
                                type="monotone"
                                dataKey="val"
                                stroke="#EF4444"
                                strokeWidth={3}
                                dot={false}
                                animationDuration={2000}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Blood Status Histogram */}
                      <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between relative transition-all duration-300 group h-[240px]">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase ">Blood Status</p>
                            <div className="flex items-baseline gap-2 mt-2">
                              <h4 className="text-3xl font-bold text-gray-900 group-hover:text-red-500  transition-all duration-300">{patientMedicalStatus?.bp || '--'}</h4>
                              <span className="text-[11px] font-bold text-gray-400 uppercase ">mmHg</span>
                            </div>
                          </div>
                          <div className="p-4 bg-red-50 rounded-[1.5rem] transition-transform">
                            <PulsingBlood />
                          </div>
                        </div>
                        <div className="h-28 flex items-end gap-[4px] px-2 mb-2">
                          {Array.from({ length: 18 }).map((_, i) => (
                            <div key={i} className="flex-1 flex flex-col gap-[3px] h-full justify-end">
                              <div
                                className={`w-full rounded-full transition-all duration-700 ${i % 3 === 0 ? 'bg-red-400' : 'bg-red-100'}`}
                                style={{ height: `${30 + Math.random() * 60}%` }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Blood Count Multi-Wave */}
                      <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between relative transition-all duration-300 group h-[240px]">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase ">Blood Count</p>
                            <div className="flex items-baseline gap-2 mt-2">
                              <h4 className="text-3xl font-bold text-gray-900 group-hover:text-blue-600  transition-all duration-300">{patientMedicalStatus?.blood_count || '80-90'}</h4>
                              <span className="text-[11px] font-bold text-gray-400 uppercase ">K/μL</span>
                            </div>
                          </div>
                          <div className="p-4 bg-blue-50 rounded-[1.5rem] transition-transform">
                            <FloatingDNA />
                          </div>
                        </div>
                        <div className="h-32 -mx-8 -mb-4 opacity-100 transition-opacity">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={highDensityData}>
                              <Area type="monotone" dataKey="val2" stroke="#94A3B8" fill="none" strokeWidth={1} />
                              <Area type="monotone" dataKey="val" stroke="#3B82F6" fill="none" strokeWidth={3} />
                              <Area type="monotone" dataKey="val3" stroke="#F87171" fill="none" strokeWidth={1} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Glucose Level Gradient */}
                      <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between relative transition-all duration-300 group h-[240px]">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase ">Glucose Level</p>
                            <div className="flex items-baseline gap-2 mt-2">
                              <h4 className="text-3xl font-bold text-gray-900 group-hover:text-emerald-600  transition-all duration-300">{patientMedicalStatus?.glucose_level || '230/ml'}</h4>
                              <span className="text-[11px] font-bold text-gray-400 uppercase ">mg/dL</span>
                            </div>
                          </div>
                          <div className="p-4 bg-emerald-50 rounded-[1.5rem] transition-transform">
                            <GlowingTube />
                          </div>
                        </div>
                        <div className="h-32 -mx-8 -mb-4 opacity-100 transition-opacity">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={highDensityData}>
                              <defs>
                                <linearGradient id="colorGluc" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                </linearGradient>
                              </defs>
                              <Area type="monotone" dataKey="val2" stroke="#10B981" fillOpacity={1} fill="url(#colorGluc)" strokeWidth={3} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

const QueueManagement: React.FC = () => {
  const { isFullScreen } = useView();

  const [items, setItems] = useState<Patient[]>([]);
  const [, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    // Synchronized daily clinical baseline format
    return `${months[today.getMonth()]} ${today.getDate()}`;
  });

  const getTodayStr = () => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[today.getMonth()]} ${today.getDate()}`;
  };
  const pastDates = useMemo(() => {
    return [...Array(5)].map((_, i) => {
      const d = new Date();
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      d.setDate(d.getDate() - (4 - i));
      return `${months[d.getMonth()]} ${d.getDate()}`;
    });
  }, []);


  const [history, setHistory] = useState<Patient[]>([]);
  const [activeExamId, setActiveExamId] = useState<string | null>(() => {
    const saved = localStorage.getItem('pe-active-exam-id');
    const savedDate = localStorage.getItem('pe-active-exam-date');
    const todayStr = getTodayStr();
    // Only restore if the saved examination date matches the current daily baseline
    if (saved && savedDate === todayStr) return saved;
    return null;
  });
  const [activeQueueTab] = useState<'all' | 'progress'>('all');
  const [pendingExamPatient, setPendingExamPatient] = useState<Patient | null>(null);
  const [selectedForForm, setSelectedForForm] = useState<{ patient: Patient, readOnly: boolean } | null>(null);
  const [patientMedicalStatus, setPatientMedicalStatus] = useState<any>(null);
  const [patientAppointments, setPatientAppointments] = useState<any[]>([]);
  const [time, setTime] = useState(new Date());
  const [workstationStatus, setWorkstationStatus] = useState<'offline' | 'online' | 'break'>(() => {
    const saved = localStorage.getItem('pre-examiner-workstation-status');
    if (saved === 'online' || saved === 'offline' || saved === 'break') return saved as any;
    return localStorage.getItem('pre-examiner-workstation-active') === 'true' ? 'online' : 'offline';
  });

  useEffect(() => {
    localStorage.setItem('pre-examiner-workstation-status', workstationStatus);
    localStorage.setItem('pre-examiner-workstation-active', workstationStatus === 'online' ? 'true' : 'false');
  }, [workstationStatus]);

  // Synchronize workstation status pulse with clinical database for real-time visibility
  useEffect(() => {
     const syncStatus = async () => {
       if (localStorage.getItem('dr_meet_token')) {
         try {
           const dbStatus = workstationStatus === 'break' ? 'On Break' : (workstationStatus === 'online' ? 'Available' : 'Available');
           await api.updateProfile({ status: dbStatus });
           console.log(`[Queue Sync] Workstation pulses as ${dbStatus}`);
         } catch (err) {
           console.error('[Queue Sync] Authorization pulse failure:', err);
         }
       }
     };
     syncStatus();
  }, [workstationStatus]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [isChangingDate, setIsChangingDate] = useState(false);
  const [fetchTrigger, setFetchTrigger] = useState(0);
  const isToday = selectedDate === (() => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[today.getMonth()]} ${today.getDate()}`;
  })();
  const showForm = Boolean(selectedForForm?.patient);
  const showFormAsPage = isFullScreen && showForm;

  useEffect(() => {
    const fetchQueueAndHistory = async () => {
      try {
        setIsLoading(true);

        let formattedDate = undefined;
        if (selectedDate) {
          const now = new Date();
          const months: { [key: string]: number } = {
            Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
            Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
          };
          const parts = selectedDate.split(' ');
          let monthIdx = months[parts[0]];
          let dayVal = parseInt(parts[1]);

          if (monthIdx === undefined) {
            monthIdx = months[parts[1]];
            dayVal = parseInt(parts[0]);
          }

          if (monthIdx !== undefined && !isNaN(dayVal)) {
            const dateObj = new Date(now.getFullYear(), monthIdx, dayVal);
            const y = dateObj.getFullYear();
            const m = String(dateObj.getMonth() + 1).padStart(2, '0');
            const d = String(dateObj.getDate()).padStart(2, '0');
            formattedDate = `${y}-${m}-${d}`;
          }
        }

        // Fallback to today's date string if formattedDate is still empty
        if (!formattedDate) {
          const today = new Date();
          formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        }

        const appointmentsData = await api.getAppointments({ date: formattedDate, limit: 1000, onlyCheckedIn: true });
        const appointments = appointmentsData.appointments;

        // Split into queue (ready) and history (completed)
        const queueItems = appointments.filter((a: any) => !a.vitals_completed && a.status !== 'pre-exam-completed' && a.status !== 'completed');
        const historyItems = appointments.filter((a: any) => a.vitals_completed || a.status === 'pre-exam-completed' || a.status === 'completed');


        const mappedQueue: Patient[] = (queueItems || []).map((a: any, idx: number) => ({
          id: (a.appointment_id || a.id || idx).toString(),
          patientId: a.patient_id,
          appointmentId: a.appointment_id || a.id,
          token: (idx + 1).toString().padStart(2, '0'),
          name: a.patient_name || a.patient || 'Walk-in Patient',
          age: a.patient_age || 0,
          gender: a.patient_gender ? (a.patient_gender.charAt(0).toUpperCase() + a.patient_gender.slice(1).toLowerCase()) : 'Unknown',
          time: a.appointment_timings || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
          isRecorded: false,
          type: a.is_emergency ? 'Emergency' : (a.previous_visits > 0 ? 'Follow-up' : 'New Visit'),
          reason: a.reason || 'Diagnostic Consultation',
          status: a.status || 'ready',
          recordedEmergency: !!a.is_emergency,
          recordedVitals: a.ms_created_at ? {
            temp: a.last_temp,
            pulse: a.last_pulse,
            spo2: a.last_spo2,
            weight: a.last_weight,
            height: a.last_height,
            bp: a.last_bp
          } : undefined,
          recordedSymptoms: a.last_checklist 
            ? (Array.isArray(a.last_checklist) ? a.last_checklist : (typeof a.last_checklist === 'string' && a.last_checklist.startsWith('[') ? JSON.parse(a.last_checklist) : [a.last_checklist]))
            : [],
          recordedProfile: {
            address: '',
            occupation: '',
            medications: a.last_meds ? (Array.isArray(a.last_meds) ? a.last_meds.join(', ') : String(a.last_meds)) : '',
            pastHistory: a.last_past_history ? (Array.isArray(a.last_past_history) ? a.last_past_history.join(', ') : String(a.last_past_history)) : '',
            healthHistory: (() => {
            let history = {};
            try {
              if (typeof a.last_medical_history === 'string' && a.last_medical_history.trim()) {
                history = JSON.parse(a.last_medical_history);
              } else if (a.last_medical_history && typeof a.last_medical_history === 'object') {
                history = a.last_medical_history;
              }
            } catch (e) { console.error('History Parse Error:', e); }
            return { ...history, 'Blood Group': a.last_blood_group || '' };
          })()
          },
          recordedHairStage: a.last_hair_stage || '',
          recordedHairAttributes: {
            color: a.last_hair_color || '',
            condition: a.last_hair_condition || '',
            type: a.last_hair_type || ''
          },
          recordedScalpCondition: [],
          recordedSkinDiagnosis: ''
        }));

        const mappedHistory: Patient[] = (historyItems || []).map((pe: any, idx: number) => ({
          id: (pe.appointment_id || pe.id || `hist_${idx}`).toString(),
          patientId: pe.patient_id,
          appointmentId: pe.appointment_id || pe.id,
          token: (idx + 1).toString().padStart(2, '0'),
          name: pe.patient_name || pe.patient || 'Walk-in Patient',
          age: pe.patient_age || 0,
          gender: pe.patient_gender ? (pe.patient_gender.charAt(0).toUpperCase() + pe.patient_gender.slice(1).toLowerCase()) : 'Unknown',
          time: pe.appointment_timings || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'Examination',
          reason: pe.reason || 'Diagnostic Consultation',
          status: 'completed',
          date: pe.appointment_date || pe.date,
          isRecorded: !!pe.ms_created_at,
          completedAt: pe.ms_created_at ? new Date(pe.ms_created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : (pe.appointment_timings || 'Scheduled'),
          recordedSymptoms: pe.last_checklist
            ? (Array.isArray(pe.last_checklist) ? pe.last_checklist : (typeof pe.last_checklist === 'string' && pe.last_checklist.startsWith('[') ? JSON.parse(pe.last_checklist) : [pe.last_checklist]))
            : [],
          recordedVitals: pe.ms_created_at ? {
            temp: pe.last_temp,
            pulse: pe.last_pulse,
            spo2: pe.last_spo2,
            weight: pe.last_weight,
            height: pe.last_height,
            bp: pe.last_bp
          } : undefined,
          recordedProfile: {
            address: '',
            occupation: '',
            medications: pe.last_meds
              ? (Array.isArray(pe.last_meds) ? pe.last_meds.join(', ') : pe.last_meds.toString())
              : '',
            pastHistory: pe.last_past_history
              ? (Array.isArray(pe.last_past_history) ? pe.last_past_history.join(', ') : pe.last_past_history.toString())
              : '',
            healthHistory: (() => {
            let history = {};
            try {
              if (typeof pe.last_medical_history === 'string' && pe.last_medical_history.trim()) {
                history = JSON.parse(pe.last_medical_history);
              } else if (pe.last_medical_history && typeof pe.last_medical_history === 'object') {
                history = pe.last_medical_history;
              }
            } catch (e) { console.error('History Parse Error:', e); }
            return { ...history, 'Blood Group': pe.last_blood_group || '' };
          })()
          },
          recordedHairStage: pe.last_hair_stage,
          recordedScalpCondition: pe.last_scalp_analysis
            ? (Array.isArray(pe.last_scalp_analysis) ? pe.last_scalp_analysis : (typeof pe.last_scalp_analysis === 'string' && pe.last_scalp_analysis.startsWith('[') ? JSON.parse(pe.last_scalp_analysis) : [pe.last_scalp_analysis]))
            : [],
          recordedSkinDiagnosis: pe.last_clinical_notes,
          recordedHairAttributes: {
            color: pe.last_hair_color || '',
            condition: pe.last_hair_condition || '',
            type: pe.last_hair_type || ''
          }
        }));

        setItems(mappedQueue.filter(p => p.status !== 'pre-exam-completed' && p.status !== 'completed'));
        setHistory(mappedHistory.filter(p => p.status === 'pre-exam-completed' || p.status === 'completed'));

        // Clinical Authorization Pulse: Clear stale workstation locks only if patient is missing from THEIR OWN date's queue
        const savedDate = localStorage.getItem('pe-active-exam-date');
        if (activeExamId && savedDate === selectedDate && !mappedQueue.some(p => p.id === activeExamId)) {
          setActiveExamId(null);
        }
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setInterval(() => setTime(new Date()), 1000);
    fetchQueueAndHistory();

    // Authorized real-time synchronization pulse (3 seconds) for the pre-examiner queue and history
    const queuePulseInterval = setInterval(fetchQueueAndHistory, 3000);

    return () => {
      clearInterval(timer);
      clearInterval(queuePulseInterval);
    };
  }, [selectedDate, fetchTrigger]);

  useEffect(() => {
    if (activeExamId) {
      localStorage.setItem('pe-active-exam-id', activeExamId);
      localStorage.setItem('pe-active-exam-date', selectedDate);
    } else if (activeExamId === null) {
      // Handle the case where we might be clearing a session
      // Only clear if the saved date matches selectedDate (today) to prevent stale clearing
      const savedDate = localStorage.getItem('pe-active-exam-date');
      const todayStr = getTodayStr();
      if (savedDate === todayStr && selectedDate === todayStr) {
        localStorage.removeItem('pe-active-exam-id');
        localStorage.removeItem('pe-active-exam-date');
      }
    }
  }, [activeExamId, selectedDate]);

  useEffect(() => {
    if (selectedForForm?.patient?.id) {
      const fetchPatientData = async () => {
        try {
          const [status, appointments] = await Promise.all([
            api.getPreExaminerMedicalStatus(selectedForForm.patient.patientId),
            api.getPreExaminerPatientAppointments(selectedForForm.patient.patientId)
          ]);
          setPatientMedicalStatus(status);
          setPatientAppointments(appointments || []);
        } catch (err) {
          console.error(err);
          setPatientMedicalStatus(null);
          setPatientAppointments([]);
        }
      };
      fetchPatientData();
    } else {
      setPatientMedicalStatus(null);
      setPatientAppointments([]);
    }
  }, [selectedForForm, fetchTrigger]);

  const handleDateChange = (date: string) => {
    setIsChangingDate(true);
    setTimeout(() => {
      setSelectedDate(date);
      setFetchTrigger(prev => prev + 1);
      setIsChangingDate(false);
      setShowCalendar(false);
    }, 800);
  };

  const handleEmergencyToggle = (id: string, isEmergency: boolean) => {
    // Pulse high-fidelity UI synchronization for emergency authorizations
    const updatePatient = (p: Patient) => ({
      ...p,
      recordedEmergency: isEmergency,
      type: isEmergency ? 'Emergency' : (p.type === 'Emergency' ? 'New Visit' : p.type)
    });
    setItems(prev => prev.map(item => item.id === id ? updatePatient(item) : item));
    setHistory(prev => prev.map(item => item.id === id ? updatePatient(item) : item));
  };

  const handleFormSubmit = async (id: string, formData: FormData) => {
    try {
      // Synchronize high-fidelity medical status data pulse
      const patient = items.find(item => item.id === id) || history.find(item => item.id === id);
      const medicalStatusData = {
        patient_id: patient?.patientId,
        appointment_id: patient?.appointmentId,
        temperature: formData.vitals.temp,
        heart_rate: formData.vitals.pulse,
        bp: formData.vitals.bp,
        oxygen_saturation: formData.vitals.spo2,
        body_weight: formData.vitals.weight,
        height: formData.vitals.height,
        blood_group: formData.profileData.healthHistory?.['Blood Group'] || null,
        clinical_checklist: formData.symptoms,
        pattern_stage: formData.hairStage,
        scalp_analysis: formData.scalpCondition, // Fixed Mapping: Clinical scalp options
        clinical_diagnosis_notes: formData.skinDiagnosis, // Fixed Mapping: Authorized Dx notes
        // Authorized archival for hair specific biomarkers
        hair_color: formData.hairAttributes?.color || null,
        hair_condition: formData.hairAttributes?.condition || null,
        hair_type: formData.hairAttributes?.type || null,
        medical_history: formData.profileData.healthHistory || {},
        current_medications: formData.profileData.medications || [],
        past_history: formData.profileData.pastHistory || []
      };

      await api.saveMedicalStatus(medicalStatusData);
      
      // Update appointment status to 'pre-exam-completed' to pulse atomic queue movement
      if (patient?.appointmentId) {
        await api.updateAppointmentStatus(patient.appointmentId, 'pre-exam-completed');
      }


      // Pulse high-fidelity UI synchronization
      if (patient) {
        const isNewTriage = items.some(item => item.id === id);
        const updatedPatient = {
          ...patient,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recordedVitals: formData.vitals,
          recordedProfile: formData.profileData,
          recordedSymptoms: formData.symptoms,
          recordedEmergency: formData.isEmergency,
          recordedHairStage: formData.hairStage,
          recordedHairAttributes: formData.hairAttributes,
          recordedScalpCondition: formData.scalpCondition,
          recordedOtherHairProblems: formData.otherHairProblems,
          recordedSkinDiagnosis: formData.skinDiagnosis,
          status: 'completed'
        };

        if (isNewTriage) {
          // Move from Queue to History pulse
          setItems(prev => prev.filter(item => item.id !== id));
          setHistory(prev => [updatedPatient, ...prev]);
        } else {
          // Update in History archival pulse
          setHistory(prev => prev.map(item => item.id === id ? updatedPatient : item));
        }
      }

      // Optimistic real-time pulse for workstation metadata
      if (id === activeExamId) setActiveExamId(null);

      setPatientMedicalStatus((prev: any) => ({
        ...prev,
        ...medicalStatusData,
        updated_at: new Date().toISOString()
      }));

      if (id === activeExamId) setActiveExamId(null);
      setSelectedForForm(null);
    } catch (error) {
      console.error('Clinical Archival pulse failed:', error);
      toast.error('Diagnostic synchronization failed. Please verify workstation connectivity.');
    }
  };

  return (
    <div className={`flex flex-col h-full bg-[#FBFCFE] relative transition-all duration-500 p-4 md:p-2 lg:p-0`}>
      <AnimatePresence>
        {workstationStatus === 'offline' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[200] bg-white/60 backdrop-blur-md flex items-center justify-center p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-xs w-full bg-white p-10 rounded-[3rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.15)] border border-gray-50 flex flex-col items-center"
            >
              <div className="w-20 h-16 rounded-[2rem] bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-6">
                <Stethoscope size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Workstation Ready</h2>
              <p className="text-[11px] text-gray-400 font-medium mb-8 leading-relaxed">
                Connect to the clinical queue and start examining patients.
              </p>
              <button
                onClick={() => {
                  setWorkstationStatus('online');
                  localStorage.setItem('pre-examiner-workstation-active', 'true');
                  toast.success('Workstation Active');
                }}
                className="w-full py-4 bg-gray-900 text-white font-bold text-[10px] uppercase rounded-2xl hover:bg-black transition-all shadow-xl shadow-gray-200"
              >
                Start Examining
              </button>
            </motion.div>
          </motion.div>
        )}

        {workstationStatus === 'break' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[150] bg-white/40 backdrop-blur-[2px] flex items-center justify-center text-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="max-w-xs w-full bg-white/80 backdrop-blur-md p-10 rounded-[3rem] shadow-xl border border-white flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-[2rem] bg-orange-50 text-orange-500 flex items-center justify-center mb-6">
                <Clock size={32} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Workstation on Break</h2>
              <p className="text-xs text-gray-400 font-medium mb-8">
                Your queue position is paused.
              </p>
              <button
                onClick={async () => {
                  try {
                    await api.updateProfile({ status: 'Available' });
                    setWorkstationStatus('online');
                  } catch (err) {
                    toast.error('Failed to resume workstation');
                  }
                }}
                className="px-8 py-4 bg-orange-500 text-white font-semibold text-xs uppercase rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
              >
                Resume Work
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Workstation Ready Portal Gate */}
        {workstationStatus === 'offline' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[300] bg-white/60 backdrop-blur-xl flex items-center justify-center text-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-[340px] w-full bg-white p-12 rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] border border-gray-50 flex flex-col items-center"
            >
              <div className="w-16 h-16 flex items-center justify-center mb-6">
                <Stethoscope size={40} className="text-[#0052cc]" strokeWidth={1.5} />
              </div>
              <h2 className="text-xl font-bold text-[#1e293b] mb-2 ">Workstation Ready</h2>
              <p className="text-[12px] text-[#64748b] font-normal mb-10 leading-relaxed max-w-[200px]">
                Connect to the clinical queue and start examining patients.
              </p>
              <button
                onClick={async () => {
                   try {
                     await api.updateProfile({ status: 'Available' });
                     setWorkstationStatus('online');
                   } catch (err) {
                     toast.error('Failed to sync workstation status');
                   }
                }}
                className="w-full py-5 bg-[#0f172a] text-white font-bold text-[10px] uppercase  rounded-[2rem] hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3"
              >
                START EXAMINING
              </button>
            </motion.div>
          </motion.div>
        )}
        {pendingExamPatient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPendingExamPatient(null)}
            className="absolute inset-0 z-[250] bg-white/60 backdrop-blur-md flex items-center justify-center p-8 text-center"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-xs w-full bg-white p-10 rounded-[3rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.15)] border border-gray-50 flex flex-col items-center"
            >
              <div className="w-20 h-16 rounded-[2rem] bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-6">
                <Stethoscope size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Record Vitals</h2>
              <p className="text-[11px] text-gray-400 font-medium mb-8 leading-relaxed">
                You are about to start medical examination for <span className="text-gray-900 font-bold">{pendingExamPatient.name}</span>.
              </p>
              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={() => {
                    setSelectedForForm({ patient: pendingExamPatient, readOnly: false });
                    setActiveExamId(pendingExamPatient.id);
                    setPendingExamPatient(null);
                  }}
                  className="w-full py-4 bg-gray-900 text-white font-bold text-[10px] uppercase rounded-2xl hover:bg-black transition-all shadow-xl shadow-gray-200"
                >
                  Start Examining
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showFormAsPage && (
        <div className={`pt-8 pb-6 flex items-end justify-between shrink-0 transition-all duration-500 ${isFullScreen ? 'px-8' : 'px-4'}`}>
          <div className="flex items-end gap-6">
            <div className="hidden md:flex flex-col mb-1 relative">
              <span className="text-[12px] font-semibold text-[#0052cc] uppercase mb-1.5  leading-none">
                Pre-Examiner
              </span>
              <div className="w-full h-px bg-gray-100 mb-2" />
              <div className="flex items-center text-gray-900 mb-1.5">
                <span className="text-2xl font-semibold tabular-nums ">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400 font-bold text-[10px] uppercase ">
                <Calendar size={12} strokeWidth={2.5} />
                {(() => {
                  if (isToday) return time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
                  // Parse selectedDate ("Apr 16") to include weekday
                  const parts = selectedDate.split(' ');
                  const months: { [key: string]: number } = {
                    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
                    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
                  };
                  const dateObj = new Date(2026, months[parts[0]] || 0, parseInt(parts[1]) || 1);
                  return dateObj.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
                })()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`w-12 h-12 rounded-[1rem] border transition-all flex items-center justify-center shadow-sm
              ${showCalendar
                  ? 'text-[#0052cc] border-[#0052cc]/20 bg-[#0052cc]/5'
                  : 'bg-white text-gray-400 border-gray-100/80 hover:bg-gray-50'}`}
            >
              <Calendar size={20} strokeWidth={2} />
            </button>

            <AnimatePresence>
              {showCalendar && (
                <SimpleCalendar
                  selectedDate={selectedDate}
                  onSelect={(date) => handleDateChange(date)}
                  onClose={() => setShowCalendar(false)}
                />
              )}
            </AnimatePresence>

            <button
              onClick={async () => {
                try {
                  const newStatus = workstationStatus === 'break' ? 'online' : 'break';
                  const dbStatus = newStatus === 'break' ? 'On Break' : 'Available';
                  await api.updateProfile({ status: dbStatus });
                  setWorkstationStatus(newStatus);
                } catch (err) {
                  toast.error('Failed to update status');
                }
              }}
              className={`px-6 h-12 rounded-[1rem] border transition-all font-bold text-[10px] uppercase  flex items-center gap-2 shadow-sm
              ${workstationStatus === 'break'
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-[#475569] border-gray-100/80 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              {workstationStatus === 'break' ? (
                <><RotateCcw size={15} strokeWidth={2} /> Resume</>
              ) : (
                <><History size={15} strokeWidth={2} className="text-[#64748b]" /> Take a Break</>
              )}
            </button>

            {isToday && (
              <div className="flex bg-white rounded-[1rem] border border-gray-100/80 shadow-sm ml-2 h-16 w-20 items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
                <div className="flex flex-col items-center justify-center translate-y-px">
                  <span className="text-[22px] font-semibold leading-none text-[#0052cc]">{items.length}</span>
                  <span className="text-[9px] font-medium mt-1.5 text-[#0052cc] uppercase ">In Queue</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className={`flex-1 min-h-0 relative ${showFormAsPage ? 'overflow-hidden' : 'overflow-y-auto'} no-scrollbar transition-all duration-500 ${isFullScreen ? 'px-8' : 'px-6'}`}>
        {showFormAsPage && selectedForForm?.patient ? (
          <FormOverlay
            key={selectedForForm.patient.id}
            patient={selectedForForm.patient}
            readOnly={selectedForForm.readOnly}
            onClose={() => setSelectedForForm(null)}
            onSubmit={handleFormSubmit}
            onEmergencyToggle={handleEmergencyToggle}
            asPage
            patientMedicalStatus={patientMedicalStatus}
            patientAppointments={patientAppointments}
          />
        ) : (
          <>
            {(items.length > 0) && (
              <>
                <Reorder.Group
                  axis="y"
                  values={items.filter(item => activeQueueTab === 'all' || item.id === activeExamId)}
                  onReorder={setItems}
                  className="flex flex-col gap-6"
                >
                  {items.filter(item => activeQueueTab === 'all' || item.id === activeExamId).map((item) => (
                    <Reorder.Item
                      key={item.id}
                      value={item}
                      whileDrag={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }}
                      onClick={() => {
                        // Direct access if already in progress pulse
                        if (item.id === activeExamId) {
                          setSelectedForForm({ patient: item, readOnly: false });
                        } else if (activeExamId) {
                          toast.error('Workstation Busy: An examination for another patient is already in progress.', {
                            icon: '⚠️',
                            style: { borderRadius: '1.5rem', background: '#1e293b', color: '#fff', fontSize: '10px', fontWeight: 'bold' }
                          });
                        } else {
                          setPendingExamPatient(item);
                        }
                      }}
                      className="p-2.5 rounded-2xl border border-gray-100 flex items-center gap-4 cursor-pointer group transition-all duration-500 bg-white hover:shadow-2xl hover:shadow-gray-100/30"
                      style={{
                        borderColor: item.type === 'Emergency'
                          ? '#ef4444'
                          : [
                            '#10b98130', // Rahul (Teal)
                            '#f59e0b30', // Priya (Orange)
                            '#ef444430', // Amit (Red)
                            '#10b98130'  // Sneha (Teal)
                          ][items.indexOf(item) % 4]
                      }}
                    >
                      {/* Drag Handle (Dots) */}
                      <div className="touch-none cursor-grab active:cursor-grabbing px-1 text-slate-200 group-hover:text-slate-300 transition-colors">
                        <div className="grid grid-cols-2 gap-1.5 opacity-50">
                          {[...Array(6)].map((_, i) => (
                            <div key={i} className="w-1 h-1 bg-current rounded-full" />
                          ))}
                        </div>
                      </div>

                      {/* Token Box (Small Rounded Square Badge) */}
                      <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shrink-0 border border-slate-50 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.06)] transition-all duration-500 group-hover:scale-105">
                        <span className="text-sm font-semibold text-slate-900 tabular-nums">{item.token}</span>
                      </div>

                      {/* Patient Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-900 text-lg transition-colors flex items-center gap-2">
                          <span className="truncate">{item.name}</span>
                          {item.id === activeExamId && (
                            <motion.div
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100/50"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                              <span className="text-[8px] font-semibold text-blue-600 uppercase leading-none">In Progress</span>
                            </motion.div>
                          )}
                        </h4>

                        <div className="flex items-center gap-3 text-slate-400 font-medium text-[10px] mt-1 opacity-80">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} className="opacity-40" />
                            <span className="tabular-nums">{item.time}</span>
                          </div>

                          <span className="text-slate-200">·</span>

                          <div>{Number(item.age) === 0 ? 'Newly Born' : `${item.age} Y/O`}</div>

                          <span className="text-slate-200">·</span>

                          <div className="flex items-center gap-1.5 capitalize">
                            {item.gender.toLowerCase() === 'male' ? (
                              <div className="w-4 h-4 rounded-full border border-brand-primary/30 flex items-center justify-center">
                                <User size={8} className="text-brand-primary" />
                              </div>
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-rose-200 flex items-center justify-center">
                                <User size={8} className="text-rose-400" />
                              </div>
                            )}
                            <span className="text-slate-500">{item.gender}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Chevron */}
                      <div className="w-10 h-10 rounded-full bg-slate-50/50 flex items-center justify-center text-slate-300 group-hover:bg-brand-primary/5 group-hover:text-brand-primary transition-all duration-500 shadow-sm border border-slate-100 group-hover:border-brand-primary/10">
                        <ChevronRight size={18} strokeWidth={2} />
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>

                {items.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                  >
                    <div className="w-20 h-20 rounded-[2.5rem] bg-green-50 text-green-500 flex items-center justify-center">
                      <CheckCircle2 size={40} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">Queue Cleared</h3>
                      <p className="text-xs text-gray-400 font-medium max-w-[200px] mt-2 leading-relaxed">All patients have been pre-examined successfully.</p>
                    </div>
                  </motion.div>
                )}
              </>
            )}

            <div className="mt-12 space-y-6 pb-20">
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-[10px] font-medium text-gray-400 uppercase">Clinical History</h3>
                <div className="flex gap-2">
                  {pastDates.map((date) => (
                    <button
                      key={date}
                      onClick={() => handleDateChange(date)}
                      className={`px-4 py-1.5 rounded-full text-[10px] font-medium transition-all
                          ${selectedDate === date
                          ? 'bg-brand-primary text-white shadow-md shadow-blue-100'
                          : 'bg-white text-gray-400 border border-gray-100 hover:border-gray-200'}`}
                    >
                      {date === (() => {
                        const today = new Date();
                        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                        return `${months[today.getMonth()]} ${today.getDate()}`;
                      })() ? 'Today' : date}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {history.length > 0 ? (
                  history.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedForForm({ patient: item, readOnly: !isToday || item.status === 'completed' });
                      }}
                      className="p-3.5 rounded-2xl border border-gray-100 flex items-center gap-5 cursor-pointer hover:border-brand-primary/20 bg-white shadow-sm hover:shadow-2xl hover:shadow-gray-100/30 transition-all group"
                    >
                      {/* Token Box (Small Rounded Square Badge) */}
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 border border-slate-50 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.06)] transition-all duration-500 group-hover:scale-105">
                        <span className="text-base font-semibold text-slate-900 tabular-nums">{item.token}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-900 text-xl  transition-colors group-hover:text-brand-primary">{item.name}</h4>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400 font-medium text-[11px] mt-1.5 opacity-80">
                          <div className="flex items-center gap-2">
                            <Clock size={14} className="opacity-40" />
                            <span>{item.isRecorded ? 'Recorded at ' : 'Scheduled at '}{item.completedAt}</span>
                          </div>
                          {item.recordedSkinDiagnosis && (
                            <>
                              <span className="text-slate-200">·</span>
                              <span className="bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full font-semibold uppercase text-[9px] ">Dx: {item.recordedSkinDiagnosis}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Action Chevron */}
                      <div className="w-12 h-12 rounded-full bg-slate-50/50 flex items-center justify-center text-slate-300 group-hover:bg-brand-primary/5 group-hover:text-brand-primary transition-all duration-500 shadow-sm border border-slate-100 group-hover:border-brand-primary/10">
                        <ChevronRight size={20} strokeWidth={2} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-10 text-center bg-gray-50/50 rounded-[2rem] border border-dashed border-gray-200">
                    <p className="text-[10px] font-medium text-gray-400 uppercase">No records found for {selectedDate}</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      <AnimatePresence>
        {!showFormAsPage && selectedForForm?.patient && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedForForm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm z-[90]"
            />
            <FormOverlay
              key={selectedForForm.patient.id}
              patient={selectedForForm.patient}
              readOnly={selectedForForm.readOnly}
              onClose={() => setSelectedForForm(null)}
              onSubmit={handleFormSubmit}
              onEmergencyToggle={handleEmergencyToggle}
              patientMedicalStatus={patientMedicalStatus}
              patientAppointments={patientAppointments}
            />
          </>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <FullPageLoader isLoading={isChangingDate} message="Retrieving Clinical Records..." />
    </div>
  );
};

export default QueueManagement;
