import React, { useState, useEffect, useRef } from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { useView } from '../../../contexts/ViewContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  GripVertical,
  ChevronRight,
  Activity,
  CheckCircle2,
  Clock,
  X,
  Plus,
  Thermometer,
  Scale,
  Check,
  RotateCcw,
  History,
  TrendingUp,
  List,
  Heart,
  Droplet,
  FlaskConical,
  Dna,
  Zap,
  AlertTriangle,
  Users,
  User,
  UserCircle,
  Calendar,
  Stethoscope,
  Search,
  Bell,
  BarChart3,
  IndianRupee,
  CalendarIcon
} from 'lucide-react';
import {
  LineChart, Line, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import FullPageLoader from '../../../shared/components/FullPageLoader';
import { api } from '../../../shared/lib/api';

// ==================== Animated Medical Icons ====================
const BeatingHeart = () => (
  <motion.span
    animate={{
      scale: [0.95, 1.15, 0.95],
    }}
    transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
    className="text-red-500 inline-block"
  >
    <Heart size={20} fill="currentColor" />
  </motion.span>
);

const PulsingBlood = () => (
  <motion.span
    animate={{
      fillOpacity: [0.4, 1, 0.4],
      scale: [1, 1.1, 1]
    }}
    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    className="text-rose-500 inline-block"
  >
    <Droplet size={20} fill="currentColor" />
  </motion.span>
);

const GlowingTube = () => (
  <motion.span className="relative inline-block">
    <motion.span
      animate={{ opacity: [0.1, 0.4, 0.1], scale: [0.8, 1.2, 0.8] }}
      transition={{ duration: 2, repeat: Infinity }}
      className="absolute inset-0 bg-emerald-400 blur-xl rounded-full"
    />
    <motion.span
      animate={{
        rotate: [0, 15, -15, 0],
      }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="text-emerald-500 relative inline-block"
    >
      <FlaskConical size={20} fill="currentColor" fillOpacity={0.2} />
    </motion.span>
  </motion.span>
);

const FloatingDNA = () => (
  <motion.span
    animate={{
      rotateY: [0, 360],
      y: [0, -4, 0]
    }}
    transition={{
      rotateY: { duration: 3, repeat: Infinity, ease: "linear" },
      y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
    }}
    className="text-indigo-500 inline-block"
  >
    <Dna size={20} />
  </motion.span>
);

// ==================== Mock Data & Interfaces ====================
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
  token: string;
  name: string;
  age: number;
  gender: string;
  time?: string;
  type?: string;
  reason?: string;
  status?: string;
  completedAt?: string;
  patient_id?: string;
  recordedVitals?: VitalData;
  recordedProfile?: ProfileData;
  recordedSymptoms?: string[];
  recordedEmergency?: boolean;
  recordedHairStage?: string;
  recordedHairAttributes?: HairAttributes;
  recordedScalpCondition?: string[];
  recordedOtherHairProblems?: string;
  recordedSkinDiagnosis?: string;
  prescription?: PrescriptionItem[];
  recordedLabs?: string[];
  recordedFollowUpDate?: string;
  appointmentDateLabel?: string;
}

interface PrescriptionItem {
  id: string;
  medicine: string;
  dosage: string;
  timing: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
    night: boolean;
  };
  duration: string;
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
  prescription: PrescriptionItem[];
  selectedLabs: string[];
  followUpDate: string;
}


const highDensityData = Array.from({ length: 20 }, () => ({
  val: 60 + Math.random() * 40,
  val2: 40 + Math.random() * 20,
  val3: 80 + Math.random() * 10,
}));

// ==================== Date Helpers ====================
const getTodayLabel = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const getMonthLabel = (date: Date) => date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const getRecentDateLabels = (count: number) => {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - index));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });
};
const getDateLabelFromValue = (value?: string | null) => {
  if (!value) return '';

  const strValue = String(value);

  // If it's a full ISO string or has time, use new Date(value) to respect timezone
  if (strValue.includes('T') || strValue.includes(':')) {
    const parsed = new Date(strValue);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }

  // Pure date strings mapping (YYYY-MM-DD or DD-MM-YYYY)
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(strValue);
  const indianDateMatch = /^(\d{2})-(\d{2})-(\d{4})$/.exec(strValue);

  if (isoDateMatch) {
    const [, year, month, day] = isoDateMatch;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (indianDateMatch) {
    const [, day, month, year] = indianDateMatch;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const fallback = new Date(strValue);
  return Number.isNaN(fallback.getTime()) ? '' : fallback.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ==================== SimpleCalendar ====================
const SimpleCalendar = ({ selectedDate, onSelect, onClose }: { selectedDate: string, onSelect: (date: string) => void, onClose: () => void }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const monthName = getMonthLabel(today);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="absolute right-0 top-full mt-4 bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-gray-100 p-8 z-[150] w-[340px]"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-base font-semibold text-gray-900">{monthName}</h4>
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
        {Array.from({ length: firstDayOffset }).map((_, index) => (
          <div key={`pad-${index}`} className="h-10 w-10" />
        ))}
        {days.map(d => {
          const dateStr = new Date(year, month, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          const isSelected = selectedDate === dateStr;
          const isFuture = d > today.getDate();
          const hasHistory = d <= today.getDate();
          const isCurrent = d === today.getDate();

          return (
            <button
              key={d}
              onClick={() => {
                if (!isFuture) {
                  onSelect(dateStr);
                  onClose();
                }
              }}
              disabled={isFuture}
              className={`relative h-10 w-10 rounded-2xl text-[11px] font-semibold transition-all flex items-center justify-center
                ${isSelected ? 'bg-brand-primary text-white shadow-lg shadow-blue-100' : 'text-gray-600'}
                ${isFuture ? 'text-gray-100 opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}
                ${isCurrent && !isSelected ? 'text-brand-primary border border-brand-primary/20 bg-brand-primary/5' : ''}
              `}
            >
              {d}
              {hasHistory && !isSelected && !isFuture && (
                <div className={`absolute bottom-1.5 w-1 h-1 rounded-full ${isCurrent ? 'bg-brand-primary' : 'bg-brand-primary/40'}`} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
        <button
          onClick={() => onSelect(getTodayLabel())}
          className="text-[10px] font-bold text-brand-primary uppercase hover:opacity-70"
        >
          Go to Today
        </button>
        <span className="text-[10px] font-medium text-gray-400 italic">{monthName}</span>
      </div>
    </motion.div>
  );
};

// ==================== FormOverlay ====================
const FormOverlay: React.FC<{
  patient: Patient;
  onClose: () => void;
  onSubmit: (id: string, data: FormData) => void;
  onAutoSave?: (id: string, partial: Partial<Patient>) => void;
  readOnly?: boolean;
}> = ({ patient, onClose, onSubmit, onAutoSave, readOnly }) => {
  const { isFullScreen } = useView();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [symptoms, setSymptoms] = useState<string[]>(patient.recordedSymptoms || []);
  const [showHistory, setShowHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<'list' | 'graph'>('list');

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

  const DOSAGE_OPTIONS = [
    '1 tab', '2 tabs', '1/2 tab', '1 tsp (5ml)', '2 tsp (10ml)',
    '1 drop', '2 drops', 'Apply locally', 'As directed'
  ];

  const DURATION_OPTIONS = [
    '1 day', '3 days', '5 days', '7 days (1 week)', '10 days',
    '15 days', '30 days (1 month)', '3 months', 'Ongoing'
  ];

  const [realHistory, setRealHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [patientDetails, setPatientDetails] = useState<any>(null);

  const [profileData, setProfileData] = useState<ProfileData>(patient.recordedProfile || {
    address: '',
    occupation: '',
    medications: '',
    pastHistory: '',
    healthHistory: {},
  });

  const [vitals, setVitals] = useState<VitalData>(patient.recordedVitals || {
    temp: 98.6,
    pulse: 72,
    spo2: 98,
    weight: 65,
    height: 170,
    bp: '120/80'
  });

  const [formTab, setFormTab] = useState<'vitals' | 'checklist' | 'profile' | 'hair' | 'prescription'>('vitals');
  const [hairStage, setHairStage] = useState<string>(patient.recordedHairStage || '');
  const [hairAttributes, setHairAttributes] = useState<HairAttributes>(patient.recordedHairAttributes || { color: '', condition: '', type: '' });
  const [scalpCondition, setScalpCondition] = useState<string[]>(patient.recordedScalpCondition || []);
  const [otherHairProblems, setOtherHairProblems] = useState(patient.recordedOtherHairProblems || '');
  const [skinDiagnosis, setSkinDiagnosis] = useState(patient.recordedSkinDiagnosis || '');
  const [prescription, setPrescription] = useState<PrescriptionItem[]>(patient.prescription || []);
  const [selectedLabs, setSelectedLabs] = useState<string[]>([]);
  const [followUp, setFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [newMedicine, setNewMedicine] = useState({
    medicine: '',
    dosage: '',
    duration: '',
    timing: { morning: false, afternoon: false, evening: false, night: false }
  });

  const MEDICINE_DEFAULTS: Record<string, any> = {
    'Minoxidil 5%': { dosage: 'Apply locally', duration: '3 months', timing: { morning: false, afternoon: false, evening: false, night: true } },
    'Finasteride 1mg': { dosage: '1 tab', duration: '3 months', timing: { morning: false, afternoon: false, evening: false, night: true } },
    'Biotin Forte': { dosage: '1 tab', duration: '3 months', timing: { morning: true, afternoon: false, evening: false, night: false } },
    'Paracetamol': { dosage: '1 tab', duration: '3 days', timing: { morning: true, afternoon: true, evening: false, night: true } },
    'Metformin': { dosage: '1 tab', duration: 'Ongoing', timing: { morning: true, afternoon: false, evening: false, night: true } },
    'Omeprazole': { dosage: '1 tab', duration: '15 days', timing: { morning: true, afternoon: false, evening: false, night: false } },
  };

  const handleMedicineChange = (medicine: string) => {
    if (!medicine) {
      setNewMedicine({ medicine: '', dosage: '', duration: '', timing: { morning: false, afternoon: false, evening: false, night: false } });
      return;
    }

    // High-fidelity archival reflection: Check historical database records first
    const historicalMatch = realHistory.find(h => 
      h.prescribed_medicine && h.prescribed_medicine.split(', ').includes(medicine)
    );

    if (historicalMatch) {
      const meds = historicalMatch.prescribed_medicine.split(', ');
      const idx = meds.indexOf(medicine);
      if (idx !== -1) {
        const dosages = (historicalMatch.dosage || '').split(', ');
        const durations = (historicalMatch.dosage_duration || '').split(', ');
        const timings = (historicalMatch.timing_pattern || '').split(', ');
        
        const timingStr = timings[idx] || '0-0-0-0';
        const [m, a, e, n] = timingStr.split('-').map((v: string) => v === '1');

        setNewMedicine({
          medicine,
          dosage: dosages[idx] || '',
          duration: durations[idx] || '',
          timing: { morning: m, afternoon: a, evening: e, night: n }
        });
        return;
      }
    }

    const defaults = MEDICINE_DEFAULTS[medicine] || { dosage: '1 tab', duration: '5 days', timing: { morning: false, afternoon: false, evening: false, night: false } };
    setNewMedicine({ medicine, ...defaults });
  };

  const MetricStepper = ({ label, value, unit, icon: Icon, color }: any) => (
    <div className="p-4 bg-gray-50 rounded-3xl border border-gray-100 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <label className="text-[10px] font-medium text-gray-400 uppercase">{label}</label>
        <Icon className={color} size={16} />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold text-gray-900">{value}</span>
        <span className="text-[10px] font-medium text-gray-400">{unit}</span>
      </div>
    </div>
  );

  const toggleHealthItem = (item: string) => {
    if (readOnly) return;
    setProfileData(prev => {
      const next = { ...prev.healthHistory };
      if (item in next) {
        delete next[item];
      } else {
        next[item] = '';
      }
      return { ...prev, healthHistory: next };
    });
  };

  const updateHealthDetail = (item: string, detail: string) => {
    if (readOnly) return;
    setProfileData(prev => ({
      ...prev,
      healthHistory: { ...prev.healthHistory, [item]: detail }
    }));
  };
  
  const hasHydratedFromMS = useRef(false);

  useEffect(() => {
    if (patient.patient_id) {
      hasHydratedFromMS.current = false;
      const fetchPatientInfo = async () => {
        setIsLoadingHistory(true);
        try {
          const details = await api.getPatientDetails(patient.patient_id!);
          setPatientDetails(details);
          
          const history = details.history || [];
          const medicalRecords = details.medical_records || [];
          
          // Map standalone medical status records (not linked to appointments) into the history view
          const linkedApptIds = new Set(history.map((h: any) => String(h.id)));
          const standaloneRecords = medicalRecords.filter((mr: any) => 
            !mr.appointment_id || !linkedApptIds.has(String(mr.appointment_id))
          );
          
          const virtualHistory = standaloneRecords.map((mr: any) => ({
            id: `mr-${mr.id}`,
            date: mr.created_at,
            doctor: 'Diagnostic Bay',
            specialization: 'Vital Signs Recording',
            reason: 'Pre-Examination / Clinical Update',
            status: 'completed',
            isVirtual: true,
            ...mr
          }));
          
          setRealHistory([...history, ...virtualHistory].sort((a, b) => 
            new Date(b.date || b.created_at).getTime() - new Date(a.date || a.created_at).getTime()
          ));
        } catch (err) {
          console.error("Failed to sync patient diagnostic details:", err);
        } finally {
          setIsLoadingHistory(false);
        }
      };
      fetchPatientInfo();
    }
  }, [patient.patient_id]);

  const TIMING_OPTIONS = [
    { label: 'Once Daily (Morning)', value: 'morning' },
    { label: 'Once Daily (Night)', value: 'night' },
    { label: 'Twice Daily (M + N)', value: 'mn' },
    { label: 'Thrice Daily (M + A + N)', value: 'man' },
    { label: 'Four Times (M + A + E + N)', value: 'maen' },
    { label: 'Before Food (Morning)', value: 'bfm' },
    { label: 'After Food (Night)', value: 'afn' },
    { label: 'As Needed (SOS)', value: 'sos' }
  ];

  const HAIR_COLORS = ['Black', 'Brown', 'Blonde', 'Red', 'Grey', 'White', 'Dyed', 'Highlight'];
  const HAIR_CONDITIONS_LIST = ['Normal', 'Dry', 'Oily', 'Thinning', 'Damaged', 'Brittle', 'Greasy', 'Frizzy', 'Color Treated', 'Split Ends', 'Healthy'];
  const HAIR_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily', 'Bald'];
  const SCALP_OPTIONS = ['Normal', 'Dry', 'Oily', 'Unhealthy', 'Dandruff', 'Inflamed', 'Itchy', 'Redness', 'Scaling'];
  const LAB_TESTS = [
    'Complete Blood Count (CBC)',
    'Thyroid Profile (T3, T4, TSH)',
    'Serum Ferritin',
    'Vitamin B12',
    'Vitamin D3',
    'Scalp Biopsy',
    'Skin Scraping for Fungus',
    'Hormone Panel (PCOS)',
    'Iron Studies'
  ];


  useEffect(() => {
    if (patient?.patient_id) {
      // Load from localStorage first if available
      const saved = localStorage.getItem(`dr-session-${patient.id}`);
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.vitals) setVitals(data.vitals);
          if (data.profileData) setProfileData(data.profileData);
          if (data.symptoms) setSymptoms(data.symptoms);
          if (data.hairStage) setHairStage(data.hairStage);
          if (data.hairAttributes) setHairAttributes(data.hairAttributes);
          if (data.scalpCondition) setScalpCondition(data.scalpCondition);
          if (data.skinDiagnosis) setSkinDiagnosis(data.skinDiagnosis);
          if (data.prescription) setPrescription(data.prescription);
          if (data.selectedLabs) setSelectedLabs(data.selectedLabs);
          if (data.followUpDate) setFollowUpDate(data.followUpDate);
          if (data.followUp !== undefined) setFollowUp(data.followUp);
          if (data.newMedicine) setNewMedicine(data.newMedicine);
        } catch (e) { console.error("Failed to load session", e); }
      } else {
        // Fallback to patient records if no local draft exists
        setVitals(patient.recordedVitals || {
          temp: 98.6, pulse: 72, spo2: 98, weight: 65, height: 170, bp: '120/80'
        });
        setSymptoms(patient.recordedSymptoms || []);
        setProfileData(patient.recordedProfile || {
          address: '', occupation: '', medications: '', pastHistory: '', healthHistory: {}
        });
        setHairStage(patient.recordedHairStage || '');
        setHairAttributes(patient.recordedHairAttributes || { color: '', condition: '', type: '' });
        setScalpCondition(patient.recordedScalpCondition || []);
        setSkinDiagnosis(patient.recordedSkinDiagnosis || '');
        setOtherHairProblems(patient.recordedOtherHairProblems || '');
        setPrescription(patient.prescription || []);
        setSelectedLabs(patient.recordedLabs || []);
        setFollowUpDate(patient.recordedFollowUpDate || '');
        setFollowUp(!!patient.recordedFollowUpDate);
      }
    }
  }, [patient?.patient_id, patient?.id]);

  useEffect(() => {
    if (readOnly || !patient.id) return;
    const sessionData = {
      vitals,
      profileData,
      symptoms,
      hairStage,
      hairAttributes,
      scalpCondition,
      skinDiagnosis,
      prescription,
      selectedLabs,
      followUpDate,
      followUp,
      newMedicine
    };
    localStorage.setItem(`dr-session-${patient.id}`, JSON.stringify(sessionData));
  }, [vitals, profileData, symptoms, hairStage, hairAttributes, scalpCondition, skinDiagnosis, prescription, selectedLabs, followUpDate, followUp, newMedicine, patient.id, readOnly]);

  useEffect(() => {
    if (patientDetails?.medical_status) {
      const ms = patientDetails.medical_status;
      if (!readOnly && !patient.recordedVitals) {
        setVitals({
          temp: parseFloat(String(ms.temperature || '98.6').replace(/[^\d.]/g, '')),
          pulse: parseInt(String(ms.heart_rate || '72')),
          spo2: parseInt(String(ms.oxygen_saturation || '98')),
          weight: parseFloat(String(ms.body_weight || '65')),
          height: parseFloat(String(ms.height || '170')),
          bp: ms.bp || '120/80'
        });

        if (ms.clinical_checklist) {
          try {
            const symptomsList = Array.isArray(ms.clinical_checklist) 
              ? ms.clinical_checklist 
              : (typeof ms.clinical_checklist === 'string' && ms.clinical_checklist.startsWith('[') ? JSON.parse(ms.clinical_checklist) : []);
            if (symptomsList.length > 0) setSymptoms(symptomsList);
          } catch (e) { console.error("Symptoms sync error", e); }
        }
      }

      setProfileData(prev => {
        const nextMedications = (() => {
          try {
            if (Array.isArray(ms.current_medications)) return ms.current_medications.join(', ');
            if (typeof ms.current_medications === 'string' && ms.current_medications.startsWith('[')) return JSON.parse(ms.current_medications).join(', ');
            return ms.current_medications || prev.medications || '';
          } catch (e) { return ms.current_medications || prev.medications || ''; }
        })();

        const nextPastHistory = (() => {
          try {
            if (Array.isArray(ms.past_history)) return ms.past_history.join(', ');
            if (typeof ms.past_history === 'string' && ms.past_history.startsWith('[')) return JSON.parse(ms.past_history).join(', ');
            return ms.past_history || prev.pastHistory || '';
          } catch (e) { return ms.past_history || prev.pastHistory || ''; }
        })();

        const nextHealthHistory = (() => {
          try {
            const base = typeof ms.medical_history === 'string' 
              ? JSON.parse(ms.medical_history) 
              : (ms.medical_history || {});
            return { ...prev.healthHistory, ...base, 'Blood Group': ms.blood_group || (prev.healthHistory as any)?.['Blood Group'] || '' };
          } catch (e) { return prev.healthHistory; }
        })();

        return {
          ...prev,
          medications: nextMedications,
          pastHistory: nextPastHistory,
          healthHistory: nextHealthHistory
        };
      });

      if (ms.prescribed_medicine && (!hasHydratedFromMS.current || prescription.length === 0)) {
        hasHydratedFromMS.current = true;
        try {
          const meds = ms.prescribed_medicine.split(', ');
          const dosages = (ms.dosage || '').split(', ');
          const durations = (ms.dosage_duration || '').split(', ');
          const timings = (ms.timing_pattern || '').split(', ');

          const parsedMeds = meds.map((m: string, i: number) => {
            const t = (timings[i] || '0-0-0-0').split('-');
            return {
              id: Math.random().toString(36).substr(2, 9),
              medicine: m,
              dosage: dosages[i] || '',
              duration: durations[i] || '',
              timing: {
                morning: t[0] === '1',
                afternoon: t[1] === '1',
                evening: t[2] === '1',
                night: t[3] === '1'
              }
            };
          });
          setPrescription(parsedMeds);

          // Functional archival reflection: Prefill form fields with the first saved medication
          if (parsedMeds.length > 0) {
            setNewMedicine({
              medicine: parsedMeds[0].medicine,
              dosage: parsedMeds[0].dosage,
              duration: parsedMeds[0].duration,
              timing: parsedMeds[0].timing
            });
          }
        } catch (e) { console.error("Prescription hydration pulse failure:", e); }
      }

      if (ms.lab && (!selectedLabs || selectedLabs.length === 0)) {
        setSelectedLabs(ms.lab.split(', ').map((l: string) => l.trim()));
      }

      if (ms.follow_up_date && !followUpDate) {
        const formatted = new Date(ms.follow_up_date).toISOString().split('T')[0];
        setFollowUpDate(formatted);
        setFollowUp(true);
      }

      if (ms.scalp_analysis && (!scalpCondition || scalpCondition.length === 0)) {
        try {
          const scalpList = Array.isArray(ms.scalp_analysis)
            ? ms.scalp_analysis
            : (typeof ms.scalp_analysis === 'string' && ms.scalp_analysis.startsWith('[') ? JSON.parse(ms.scalp_analysis) : []);
          if (scalpList.length > 0) setScalpCondition(scalpList);
        } catch (e) { console.error("Scalp sync error", e); }
      }

      if (!readOnly) {
        if (ms.pattern_stage && !hairStage) setHairStage(ms.pattern_stage);

        if (ms.hair_color && !hairAttributes.color) {
          setHairAttributes(prev => ({ ...prev, color: ms.hair_color }));
        }
        if (ms.hair_condition && !hairAttributes.condition) {
          setHairAttributes(prev => ({ ...prev, condition: ms.hair_condition }));
        }
        if (ms.hair_type && !hairAttributes.type) {
          setHairAttributes(prev => ({ ...prev, type: ms.hair_type }));
        }
      }
    }
  }, [patientDetails, readOnly]);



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

  const symptomList = [
    'Fever', 'Cough', 'Cold', 'Body Pain',
    'Headache', 'Vomiting', 'Diarrhea',
    'Chest Pain', 'Breathing Difficulty'
  ];

  const handleAutoSave = async (updates: any) => {
    if (readOnly || !onAutoSave) return;
    try {
      const payload = {
        patient_id: patient.patient_id,
        appointment_id: patient.id,
        ...updates
      };
      await api.saveMedicalStatus(payload);
      const partialPatient: Partial<Patient> = {};
      if (updates.prescribed_medicine !== undefined) partialPatient.prescription = updates.prescription_list || prescription;
      if (updates.lab !== undefined) partialPatient.recordedLabs = updates.lab_list || selectedLabs;
      if (updates.follow_up_date !== undefined) partialPatient.recordedFollowUpDate = updates.follow_up_date;
      onAutoSave(patient.id, partialPatient);
    } catch (e) { console.error("[Auto-Save] Synchronous archival failed:", e); }
  };

  const addMedicine = () => {
    if (!newMedicine.medicine) return;
    const updated = [...prescription, { ...newMedicine, id: Math.random().toString(36).substr(2, 9) }];
    setPrescription(updated);
    setNewMedicine({ medicine: '', dosage: '', duration: '', timing: { morning: false, afternoon: false, evening: false, night: false } });
    handleAutoSave({
      prescribed_medicine: updated.map(p => p.medicine).join(', '),
      dosage: updated.map(p => p.dosage).join(', '),
      dosage_duration: updated.map(p => p.duration).join(', '),
      timing_pattern: updated.map(p => {
        const t = p.timing;
        return `${t.morning ? 1 : 0}-${t.afternoon ? 1 : 0}-${t.evening ? 1 : 0}-${t.night ? 1 : 0}`;
      }).join(', '),
      prescription_list: updated
    });
  };

  const removeMedicine = (id: string) => {
    const updated = prescription.filter(p => p.id !== id);
    setPrescription(updated);
    handleAutoSave({
      prescribed_medicine: updated.map(p => p.medicine).join(', '),
      dosage: updated.map(p => p.dosage).join(', '),
      dosage_duration: updated.map(p => p.duration).join(', '),
      timing_pattern: updated.map(p => {
        const t = p.timing;
        return `${t.morning ? 1 : 0}-${t.afternoon ? 1 : 0}-${t.evening ? 1 : 0}-${t.night ? 1 : 0}`;
      }).join(', '),
      prescription_list: updated
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (readOnly) {
      onClose();
      return;
    }

    // Comprehensive Clinical Validation
    const missingFields = [];
    if (prescription.length === 0) missingFields.push("Prescription (At least one medicine)");

    if (missingFields.length > 0) {
      toast.error(`Consultation Incomplete: Please provide ${missingFields.join(" and ")}.`, {
        icon: '📝',
        style: { borderRadius: '1.5rem', background: '#1e293b', color: '#fff', fontSize: '11px', fontWeight: 'bold' }
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(patient.id, {
        vitals,
        profileData,
        symptoms,
        isEmergency: false,
        hairStage,
        hairAttributes,
        scalpCondition,
        otherHairProblems,
        skinDiagnosis,
        prescription,
        selectedLabs,
        followUpDate
      });
      
      toast.success(`Checkup completed for ${patient.name}`, {
        style: {
          border: '1px solid #10B981',
          padding: '16px',
          color: '#065F46',
        },
      });
      localStorage.removeItem(`dr-session-${patient.id}`);
    } catch (err) {
      toast.error('Failed to save consultation records');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={isFullScreen ? { opacity: 0, scale: 0.98, y: 0 } : { opacity: 1, scale: 1, y: '100%' }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={isFullScreen ? { opacity: 0, scale: 0.98, y: 0 } : { opacity: 1, scale: 1, y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className={`absolute inset-x-0 bottom-0 bg-white z-[100] flex flex-col p-8 transition-all duration-500
        ${isFullScreen ? 'top-0 rounded-none' : 'top-[10%] rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] border-t border-gray-100'}`}
    >
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="min-w-[3.5rem] h-12 px-3 rounded-2xl bg-gray-900 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-gray-200 whitespace-nowrap">
            {patient.token}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 leading-tight">{patient.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs font-medium text-brand-primary opacity-80 italic">"{patient.reason}"</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            title={showHistory ? 'Back to Vitals' : 'View History'}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all
              ${showHistory ? 'bg-orange-50 text-orange-600 shadow-inner' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
          >
            {showHistory ? <RotateCcw size={20} /> : <History size={20} />}
          </button>

          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isSubmitting}
            title={readOnly ? 'Close Review' : 'Submit Record'}
            className={`w-11 h-11 rounded-2xl font-semibold text-xs uppercase transition-all shadow-xl flex items-center justify-center gap-2
              ${readOnly
                ? 'bg-gray-100 text-gray-500 hover:bg-gray-200 shadow-none'
                : 'bg-gray-900 text-white hover:bg-black shadow-gray-200'}`}
          >
            {isSubmitting ? (
              <RotateCcw className="animate-spin" size={18} />
            ) : (
              <CheckCircle2 size={20} />
            )}
          </button>

          <div className="w-[1px] h-6 bg-gray-100 mx-1" />

          <button
            onClick={onClose}
            title="Close"
            className="w-11 h-11 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6 shrink-0">
        <div className="flex bg-gray-100/80 p-1 rounded-[0.9rem] relative border border-gray-100/50 w-full">
          {[
            { id: 'vitals', label: 'Vitals Entry' },
            { id: 'profile', label: 'Patient Profile' },
            { id: 'checklist', label: 'Clinical Checklist' },
            { id: 'hair', label: 'Hair Condition' },
            { id: 'prescription', label: "Doctor's Input" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFormTab(tab.id as any)}
              className={`flex-1 relative z-10 py-2.5 rounded-xl text-[10px] font-medium uppercase transition-colors duration-300 ${formTab === tab.id ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {formTab === tab.id && (
                <motion.div
                  layoutId="formTabPill"
                  className="absolute inset-0 bg-white rounded-[0.7rem] shadow-sm z-[-1]"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {!showHistory ? (
            <motion.form
              key="vitals"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleSubmit}
              className="h-full space-y-6 overflow-y-auto no-scrollbar pb-10"
            >
              <div className="h-full overflow-y-auto no-scrollbar pb-10 space-y-8">
                <AnimatePresence mode="wait">
                  {formTab === 'vitals' ? (
                    <motion.div
                      key="vitals-grid"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="grid grid-cols-2 gap-4"
                    >
                      <MetricStepper
                        label="Temperature"
                        value={vitals.temp}
                        unit="°F"
                        icon={Thermometer}
                        color="text-orange-500"
                      />
                      <MetricStepper
                        label="Heart Rate"
                        value={vitals.pulse}
                        unit="BPM"
                        icon={Heart}
                        color="text-red-500"
                      />
                      <div className="p-4 bg-gray-50 rounded-3xl border border-gray-100">
                        <label className="text-[10px] font-medium text-gray-400 uppercase block mb-2">Blood Pressure</label>
                        <div className="flex items-center gap-3">
                          <Activity className="text-blue-500" size={18} />
                          <input
                            type="text"
                            value={vitals.bp}
                            disabled={true}
                            className="w-full bg-transparent border-none p-0 focus:ring-0 font-semibold text-xl text-gray-900 h-8 opacity-60 cursor-not-allowed"
                            readOnly
                          />
                        </div>
                      </div>
                      <MetricStepper
                        label="Saturation"
                        value={vitals.spo2}
                        unit="SpO2"
                        icon={Zap}
                        color="text-teal-500"
                      />
                      <MetricStepper
                        label="Weight"
                        value={vitals.weight}
                        unit="KG"
                        icon={Scale}
                        color="text-purple-500"
                      />
                      <MetricStepper
                        label="Height"
                        value={vitals.height}
                        unit="CM"
                        icon={Activity}
                        color="text-indigo-500"
                      />
                    </motion.div>
                  ) : formTab === 'profile' ? (
                    <motion.div
                      key="profile-grid"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="space-y-6"
                    >
                      <div className="p-4 bg-gray-50 rounded-3xl border border-gray-100">
                        <label className="text-[10px] font-medium text-gray-400 uppercase block mb-4">Medical History Checklist</label>
                        <div className="space-y-3">
                          {healthItems.map((item, idx) => (
                            <div key={idx} className="space-y-2">
                              <button
                                type="button"
                                onClick={() => toggleHealthItem(item)}
                                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all ${item in (profileData.healthHistory || {}) ? 'bg-white border-brand-primary text-brand-primary' : 'border-transparent bg-white/50 text-gray-500'} cursor-default`}
                              >
                                <span className="text-xs font-medium text-left">{item}</span>
                                <div className={`w-5 h-5 rounded-lg flex items-center justify-center border ${item in (profileData.healthHistory || {}) ? 'bg-brand-primary border-brand-primary' : 'border-gray-200'}`}>
                                  {item in (profileData.healthHistory || {}) && <Check size={12} className="text-white" />}
                                </div>
                              </button>
                              <AnimatePresence>
                                {(profileData.healthHistory || {})[item] !== undefined && item !== 'Blood Group' && (
                                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <input
                                      type="text"
                                      placeholder="Describe..."
                                      value={(profileData.healthHistory || {})[item] || ''}
                                      onChange={(e) => updateHealthDetail(item, e.target.value)}
                                      disabled={true}
                                      className="w-full bg-white rounded-xl border border-brand-primary/20 focus:ring-4 focus:ring-brand-primary/5 text-xs py-2 px-3 text-gray-700 font-medium opacity-60 cursor-not-allowed"
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 flex flex-col">
                          <label className="text-[10px] font-medium text-gray-400 uppercase block mb-4">Current Medications</label>
                          <div className="flex flex-wrap gap-2">
                            {COMMON_MEDS.map(med => (
                              <button
                                key={med}
                                type="button"
                                onClick={() => {}}
                                className={`px-4 py-2 rounded-xl text-[10px] font-medium transition-all border
                                  ${profileData.medications.includes(med)
                                    ? 'bg-brand-primary border-brand-primary text-white shadow-md shadow-blue-100'
                                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}
                                  cursor-default opacity-60`}
                              >
                                {med}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 flex flex-col">
                          <label className="text-[10px] font-medium text-gray-400 uppercase block mb-4">Past Medical History</label>
                          <div className="flex flex-wrap gap-2">
                            {COMMON_CONDITIONS.map(cond => (
                              <button
                                key={cond}
                                type="button"
                                onClick={() => {}}
                                className={`px-4 py-2 rounded-xl text-[10px] font-medium transition-all border
                                  ${profileData.pastHistory.includes(cond)
                                    ? 'bg-brand-primary border-brand-primary text-white shadow-md shadow-blue-100'
                                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}
                                  cursor-default opacity-60`}
                              >
                                {cond}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>


                      <div className="p-4 bg-gray-50 rounded-3xl border border-gray-100">
                        <label className="text-[10px] font-medium text-gray-400 uppercase block mb-3 ml-1">Blood Group</label>
                        <div className="grid grid-cols-4 gap-2">
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                            <button
                              key={bg}
                              type="button"
                              onClick={() => {}}
                              disabled={true}
                              className={`py-3 rounded-2xl text-[10px] font-bold transition-all border
                                ${(profileData.healthHistory || {})['Blood Group'] === bg
                                  ? 'bg-brand-primary border-brand-primary text-white shadow-md shadow-blue-100'
                                  : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}
                                cursor-default opacity-60`}
                            >
                              {bg}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-brand-primary/5 rounded-3xl border border-brand-primary/10">
                          <label className="text-[10px] font-bold text-brand-primary uppercase block mb-1 ml-1">Hair Condition</label>
                          <p className="text-xs font-bold text-gray-900 ml-1">{hairAttributes.condition || 'Not Specified'}</p>
                        </div>
                        <div className="p-4 bg-brand-primary/5 rounded-3xl border border-brand-primary/10">
                          <label className="text-[10px] font-bold text-brand-primary uppercase block mb-1 ml-1">Pattern Stage</label>
                          <p className="text-xs font-bold text-gray-900 ml-1">{hairStage || 'Not Recorded'}</p>
                        </div>
                      </div>
                    </motion.div>
                  ) : formTab === 'hair' ? (
                    <motion.div
                      key="hair-content"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">
                            Hair Condition Assessment
                          </label>
                          <p className="text-[11px] font-medium text-gray-900 mt-1">
                            {patient.gender === 'Male' ? 'Norwood Scale (Male Pattern)' : 'Ludwig Scale (Female Pattern)'}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase  ${patient.gender === 'Male' ? 'bg-blue-50 text-blue-500' : 'bg-rose-50 text-rose-500'}`}>
                          {patient.gender}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Stage I', desc: 'Minimal recession' },
                          { label: 'Stage II', desc: 'Slight recession' },
                          { label: 'Stage III', desc: 'Deep recession' },
                          { label: 'Stage III Vertex', desc: 'Vertex thinning' },
                          { label: 'Stage IV', desc: 'Significant loss' },
                          { label: 'Stage V', desc: 'Severe recession' },
                          { label: 'Stage VI', desc: 'Large bald area' },
                          { label: 'Stage VII', desc: 'Total vertex loss' }
                        ].map((stage) => (
                          <button
                            key={stage.label}
                            type="button"
                            onClick={() => {
                              if (readOnly) return;
                              setHairStage(stage.label);
                              handleAutoSave({ pattern_stage: stage.label });
                            }}
                            className={`flex flex-col p-4 rounded-3xl border-2 transition-all text-left group relative overflow-hidden
                              ${hairStage === stage.label
                                ? 'bg-[#0052cc] border-[#0052cc] text-white shadow-lg shadow-blue-100'
                                : 'bg-white border-gray-100 text-gray-600 hover:border-gray-200'}
                              ${readOnly ? 'cursor-default opacity-60' : ''}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[11px] font-bold uppercase  ${hairStage === stage.label ? 'text-white' : 'text-gray-900'}`}>
                                {stage.label}
                              </span>
                              {hairStage === stage.label && (
                                <motion.div layoutId="check-hair" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                  <CheckCircle2 size={16} />
                                </motion.div>
                              )}
                            </div>
                            <p className={`text-[9px] font-medium leading-tight ${hairStage === stage.label ? 'text-white/80' : 'text-gray-400'}`}>
                              {stage.desc}
                            </p>

                            <div className={`mt-4 w-full h-12 rounded-xl flex items-center justify-between px-3 ${hairStage === stage.label ? 'bg-white/10' : 'bg-gray-50'}`}>
                              <div className="flex flex-col gap-1 w-full">
                                <div className={`h-1 rounded-full ${hairStage === stage.label ? 'bg-white/40' : 'bg-gray-200'}`} style={{ width: '80%' }} />
                                <div className={`h-1 rounded-full ${hairStage === stage.label ? 'bg-white/20' : 'bg-gray-100'}`} style={{ width: '40%' }} />
                              </div>
                              <User size={20} className={hairStage === stage.label ? 'text-white/40' : 'text-gray-200'} />
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50 flex gap-3">
                        <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-orange-800 font-medium leading-relaxed">
                          The {patient.gender === 'Male' ? 'Norwood' : 'Ludwig'} scale is used to classify the stages of pattern hair loss. Select the stage that most accurately represents the patient's current condition.
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-gray-100 space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Hair Color</label>
                            <select
                              value={hairAttributes.color}
                              onChange={(e) => {
                                setHairAttributes({ ...hairAttributes, color: e.target.value });
                                handleAutoSave({ hair_color: e.target.value });
                              }}
                              disabled={true}
                              className={`w-full bg-gray-50 rounded-2xl border-none text-xs py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 appearance-none font-medium opacity-60 cursor-not-allowed`}
                            >
                              <option value="">Select Color</option>
                              {HAIR_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Hair Condition</label>
                            <select
                              value={hairAttributes.condition}
                              onChange={(e) => {
                                setHairAttributes({ ...hairAttributes, condition: e.target.value });
                                handleAutoSave({ hair_condition: e.target.value });
                              }}
                              disabled={true}
                              className={`w-full bg-gray-50 rounded-2xl border-none text-xs py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 appearance-none font-medium opacity-60 cursor-not-allowed`}
                            >
                              <option value="">Select Condition</option>
                              {HAIR_CONDITIONS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Hair Type</label>
                            <select
                              value={hairAttributes.type}
                              onChange={(e) => {
                                setHairAttributes({ ...hairAttributes, type: e.target.value });
                                handleAutoSave({ hair_type: e.target.value });
                              }}
                              disabled={true}
                              className={`w-full bg-gray-50 rounded-2xl border-none text-xs py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 appearance-none font-medium opacity-60 cursor-not-allowed`}
                            >
                              <option value="">Select Type</option>
                              {HAIR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Scalp Analysis</label>
                          <div className="flex flex-wrap gap-2">
                            {SCALP_OPTIONS.map(opt => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  if (readOnly) return;
                                  const next = scalpCondition.includes(opt) ? scalpCondition.filter(s => s !== opt) : [...scalpCondition, opt];
                                  setScalpCondition(next);
                                  handleAutoSave({ scalp_analysis: next });
                                }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all border
                                  ${scalpCondition.includes(opt)
                                    ? 'bg-brand-primary border-brand-primary text-white shadow-md shadow-blue-100'
                                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}
                                  ${readOnly ? 'cursor-default opacity-60' : ''}`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Other Hair Problems</label>
                            <textarea
                              value={otherHairProblems}
                              onChange={(e) => setOtherHairProblems(e.target.value)}
                              placeholder="Describe hair problems in detail..."
                              rows={3}
                              disabled={true}
                              className="w-full bg-gray-50 rounded-2xl border-none text-xs py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 resize-none opacity-60 cursor-not-allowed"
                            />
                          </div>
                          <div className="space-y-2 text-right">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  mr-1 block">Clinical Diagnosis</label>
                            <div className="relative">
                              <textarea
                                value={skinDiagnosis}
                                onChange={(e) => {
                               setSkinDiagnosis(e.target.value);
                               handleAutoSave({ clinical_diagnosis_notes: e.target.value });
                             }}
                                placeholder="Enter preliminary diagnosis..."
                                rows={3}
                                disabled={readOnly}
                                className="w-full bg-brand-primary/5 rounded-2xl border-none text-xs py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 resize-none font-bold text-brand-primary placeholder:text-brand-primary/30 disabled:opacity-60"
                              />
                              <div className="absolute top-2 right-2 opacity-20 pointer-events-none">
                                <Stethoscope size={24} className="text-brand-primary" />
                              </div>
                            </div>
                            <p className="text-[9px] font-medium text-brand-primary/60 mt-1 italic ">Handwritten record mapped to digital intake</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : formTab === 'prescription' ? (
                    <motion.div
                      key="prescription-content"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="space-y-8"
                    >
                      <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold text-gray-900">Add New Prescription</h4>
                          <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full font-bold uppercase ">Active Consultation</span>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Select Medicine</label>
                            <select
                              value={newMedicine.medicine}
                              onChange={(e) => handleMedicineChange(e.target.value)}
                              className="w-full bg-white rounded-2xl border border-gray-100 text-xs py-3 px-4 focus:ring-4 focus:ring-brand-primary/5 outline-none font-medium"
                            >
                              <option value="">Choose Medicine...</option>
                              {COMMON_MEDS.map(m => <option key={m} value={m}>{m}</option>)}
                              <option value="Minoxidil 5%">Minoxidil 5%</option>
                              <option value="Finasteride 1mg">Finasteride 1mg</option>
                              <option value="Biotin Forte">Biotin Forte</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Dosage & Duration</label>
                            <div className="flex gap-2">
                              <select
                                value={newMedicine.dosage}
                                onChange={(e) => setNewMedicine({ ...newMedicine, dosage: e.target.value })}
                                className="w-full bg-white rounded-2xl border border-gray-100 text-xs py-3 px-4 focus:ring-4 focus:ring-brand-primary/5 outline-none font-medium appearance-none"
                              >
                                <option value="">Dosage...</option>
                                {DOSAGE_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                              </select>
                              <select
                                value={newMedicine.duration}
                                onChange={(e) => setNewMedicine({ ...newMedicine, duration: e.target.value })}
                                className="w-full bg-white rounded-2xl border border-gray-100 text-xs py-3 px-4 focus:ring-4 focus:ring-brand-primary/5 outline-none font-medium appearance-none"
                              >
                                <option value="">Duration...</option>
                                {DURATION_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Timing Schedule</label>
                          <select
                            className="w-full bg-white rounded-2xl border border-gray-100 text-xs py-3.5 px-4 focus:ring-4 focus:ring-brand-primary/5 outline-none font-medium appearance-none"
                            value={(() => {
                              const { morning, afternoon, evening, night } = newMedicine.timing;
                              const pattern = `${morning ? 1 : 0}-${afternoon ? 1 : 0}-${evening ? 1 : 0}-${night ? 1 : 0}`;
                              if (pattern === '1-1-1-1') return 'maen';
                              if (pattern === '1-1-0-1') return 'man';
                              if (pattern === '1-0-0-1') return 'mn';
                              if (pattern === '1-0-0-0') return 'morning';
                              if (pattern === '0-0-0-1') return 'night';
                              
                              if ((newMedicine as any).is_sos) return 'sos';
                              if ((newMedicine as any).is_bfm) return 'bfm';
                              if ((newMedicine as any).is_afn) return 'afn';
                              
                              return '';
                            })()}
                            onChange={(e) => {
                              const val = e.target.value;
                              const t = { morning: false, afternoon: false, evening: false, night: false };
                              let is_sos = false, is_bfm = false, is_afn = false;
                              
                              if (val === 'morning') t.morning = true;
                              if (val === 'night') t.night = true;
                              if (val === 'mn') { t.morning = true; t.night = true; }
                              if (val === 'man') { t.morning = true; t.afternoon = true; t.night = true; }
                              if (val === 'maen') { t.morning = true; t.afternoon = true; t.evening = true; t.night = true; }
                              if (val === 'bfm') { t.morning = true; is_bfm = true; }
                              if (val === 'afn') { t.night = true; is_afn = true; }
                              if (val === 'sos') is_sos = true;
                              
                              setNewMedicine({ ...newMedicine, timing: t, is_sos, is_bfm, is_afn } as any);
                            }}
                          >
                            <option value="">Select Timing Pattern...</option>
                            {TIMING_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        </div>

                        <button
                          type="button"
                          disabled={!newMedicine.medicine}
                          onClick={addMedicine}
                          className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold text-[10px] uppercase shadow-lg shadow-brand-primary/20 hover:bg-brand-primary/90 transition-all disabled:opacity-50"
                        >
                          Add to Prescription
                        </button>
                      </div>

                      <div className="space-y-6 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Additional Actions</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div
                            onClick={() => setIsLabModalOpen(true)}
                            className="p-4 bg-white rounded-3xl border border-gray-100 flex items-center justify-between group hover:border-brand-primary/50 transition-all text-left relative cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                                <Droplet size={18} />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-900">Recommend Lab</p>
                                <p className="text-[9px] text-gray-400">{selectedLabs.length > 0 ? `${selectedLabs.length} tests selected` : 'Suggest investigations'}</p>
                              </div>
                            </div>
                            <Plus size={14} className="text-gray-300 group-hover:text-amber-600" />

                            <AnimatePresence>
                              {isLabModalOpen && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                  className="absolute bottom-full left-0 w-[240px] bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-4 mb-4 z-[100] space-y-3 pointer-events-auto"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="flex items-center justify-between mb-2 px-1">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase ">Select Lab Tests</span>
                                    <button type="button" onClick={() => setIsLabModalOpen(false)}><X size={12} className="text-gray-400" /></button>
                                  </div>
                                  <div className="max-h-[200px] overflow-y-auto no-scrollbar space-y-1">
                                    {LAB_TESTS.map(lab => (
                                      <button
                                        key={lab}
                                        type="button"
                                        onClick={() => {
                                          const next = selectedLabs.includes(lab) ? selectedLabs.filter(l => l !== lab) : [...selectedLabs, lab];
                                          setSelectedLabs(next);
                                          handleAutoSave({ lab: next.join(', ') });
                                        }}
                                        className={`w-full text-left p-2 rounded-xl text-[10px] font-medium transition-all ${selectedLabs.includes(lab) ? 'bg-amber-50 text-amber-700 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                                      >
                                        {lab}
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="p-4 bg-white rounded-3xl border border-gray-100 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${followUp ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-300'}`}>
                                  <CalendarIcon size={18} />
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-gray-900">Follow-up</p>
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      id="followUp"
                                      checked={followUp}
                                      onChange={(e) => {
                                        const val = e.target.checked;
                                        setFollowUp(val);
                                        if (!val) {
                                          setFollowUpDate('');
                                          handleAutoSave({ follow_up_date: null });
                                        }
                                      }}
                                      className="w-3 h-3 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
                                    />
                                    <label htmlFor="followUp" className="text-[9px] text-gray-400 font-medium cursor-pointer uppercase">Mark Required</label>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {followUp && (
                              <motion.input
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                type="date"
                                value={followUpDate}
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => {
                                  setFollowUpDate(e.target.value);
                                  handleAutoSave({ follow_up_date: e.target.value });
                                }}
                                className="w-full bg-gray-50 rounded-xl border border-gray-100 text-[10px] py-2 px-3 focus:outline-none font-bold text-gray-600"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase  ml-1">Summary of Actions</h4>
                        <div className="space-y-3">
                          {prescription.map((item) => (
                            <div key={item.id} className="p-4 bg-white rounded-3xl border border-gray-100 flex items-center justify-between group">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-brand-primary/5 flex items-center justify-center text-brand-primary">
                                  <Activity size={18} />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{item.medicine}</p>
                                  <p className="text-[10px] text-gray-400 font-medium">{item.dosage} • {item.duration}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex gap-1">
                                  {Object.entries(item.timing).map(([k, v]) => v && (
                                    <span key={k} className="px-2 py-0.5 bg-gray-50 text-gray-500 rounded-md text-[8px] font-bold uppercase">{k.charAt(0)}</span>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeMedicine(item.id)}
                                  className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                          {selectedLabs.length > 0 && (
                            <div className="p-4 bg-amber-50/50 rounded-3xl border border-amber-100 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600">
                                  <Droplet size={18} />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">Lab Investigations</p>
                                  <p className="text-[9px] text-amber-600 font-bold uppercase">{selectedLabs.join(', ')}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLabs([]);
                                  handleAutoSave({ lab: null });
                                }}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-amber-300 hover:text-amber-600 transition-all"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}
                          {followUp && followUpDate && (
                            <div className="p-4 bg-emerald-50/50 rounded-3xl border border-emerald-100 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                                  <CalendarIcon size={18} />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">Scheduled Follow-up</p>
                                  <p className="text-[9px] text-emerald-600 font-bold uppercase">Date: {followUpDate}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setFollowUp(false);
                                  handleAutoSave({ follow_up_date: null });
                                }}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-emerald-300 hover:text-emerald-600 transition-all"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}
                          {prescription.length === 0 && selectedLabs.length === 0 && !followUp && (
                            <div className="py-10 text-center border-2 border-dashed border-gray-100 rounded-[2.5rem]">
                              <p className="text-[10px] font-medium text-gray-400 uppercase">No medicines or actions added yet</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="checklist-content"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="space-y-8"
                    >
                      <div className="space-y-4">
                        <label className="text-[10px] font-medium text-gray-400 uppercase ml-1">Symptoms Checklist</label>
                        <div className="grid grid-cols-2 gap-3">
                          {symptomList.map((symptom) => (
                            <button
                              key={symptom}
                              type="button"
                              onClick={() => {}}
                              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all text-left
                          ${symptoms.includes(symptom)
                                  ? 'bg-brand-primary border-brand-primary text-white shadow-lg shadow-blue-100'
                                  : 'bg-white border-gray-100 text-gray-600 hover:border-gray-200'}
                          ${readOnly ? 'cursor-default opacity-60' : ''}`}
                            >
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center
                          ${symptoms.includes(symptom) ? 'border-white bg-white/20' : 'border-gray-200'}`}>
                                {symptoms.includes(symptom) && <CheckCircle2 size={12} />}
                              </div>
                              <span className="text-xs font-medium leading-none">{symptom}</span>
                            </button>
                          ))}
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
              className="h-full overflow-y-auto no-scrollbar pb-10 space-y-6"
            >
              <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-50">
                <h4 className="text-sm font-semibold text-blue-900 mb-4">Patient Medical Profile</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white rounded-2xl border border-blue-100">
                    <p className="text-[10px] text-gray-400 uppercase font-medium mb-1">Blood Group</p>
                    <p className="font-semibold text-gray-900">{patientDetails?.medical_status?.blood_group || (patient.recordedProfile?.healthHistory as any)?.['Blood Group'] || 'Not Recorded'}</p>
                  </div>
                  <div className="p-3 bg-white rounded-2xl border border-blue-100">
                    <p className="text-[10px] text-gray-400 uppercase font-medium mb-1">Risk Factors / Symptoms</p>
                    <p className="font-semibold text-red-500">
                      {patient.recordedSymptoms && patient.recordedSymptoms.length > 0
                        ? patient.recordedSymptoms.join(', ')
                        : (patientDetails?.medical_status?.clinical_checklist && Array.isArray(patientDetails.medical_status.clinical_checklist)
                          ? patientDetails.medical_status.clinical_checklist.join(', ')
                          : 'None Recorded')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h4 className="text-sm font-semibold text-gray-900">Medical History</h4>
                  <div className="flex bg-gray-100/80 p-1 rounded-[0.9rem] relative border border-gray-100/50">
                    <button
                      onClick={() => setHistoryTab('list')}
                      className={`relative z-10 p-2 rounded-xl transition-colors duration-300 ${historyTab === 'list' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {historyTab === 'list' && (
                        <motion.div
                          layoutId="activeTabPill"
                          className="absolute inset-0 bg-white rounded-[0.7rem] shadow-sm z-[-1]"
                          transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <List size={16} />
                    </button>
                    <button
                      onClick={() => setHistoryTab('graph')}
                      className={`relative z-10 p-2 rounded-xl transition-colors duration-300 ${historyTab === 'graph' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {historyTab === 'graph' && (
                        <motion.div
                          layoutId="activeTabPill"
                          className="absolute inset-0 bg-white rounded-[0.7rem] shadow-sm z-[-1]"
                          transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <TrendingUp size={16} />
                    </button>
                  </div>
                </div>

                {historyTab === 'list' ? (
                  <div className="space-y-4">
                    {isLoadingHistory ? (
                      <div className="py-20 flex flex-col items-center justify-center gap-3">
                        <RotateCcw className="animate-spin text-brand-primary" size={24} />
                        <p className="text-[10px] font-bold text-gray-400 uppercase ">Retrieving Archival Records...</p>
                      </div>
                    ) : realHistory.length > 0 ? (
                      [...realHistory].reverse().map((visit, i) => {
                        const record = (patientDetails?.medical_records || []).find((r: any) => 
                          String(r.appointment_id) === String(visit.id)
                        ) || visit;
                        
                        return (
                          <div key={i} className="p-5 bg-gray-50 rounded-3xl border border-gray-100 flex flex-col gap-4 transition-all hover:bg-white hover:shadow-sm">
                            <div className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 shadow-sm">
                                <Clock size={18} />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-semibold text-gray-900 px-2.5 py-1 bg-white rounded-xl border border-gray-100 shadow-sm">
                                      {new Date(visit.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </p>
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-[9px] font-bold uppercase border border-blue-100">Dr. {visit.doctor}</span>
                                  </div>
                                  {visit.status === 'completed' && (
                                    <span className="flex items-center gap-1 text-[8px] font-bold text-emerald-500 uppercase bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                      <CheckCircle2 size={10} /> Evaluated
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-500 font-medium italic">Consultation: <span className="text-gray-900 not-italic">{visit.specialization}</span> • {visit.reason || 'Routine Follow-up'}</p>
                              </div>
                            </div>
                            
                            {record && (
                              <div className="ml-14 grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="p-2.5 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                  <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><Thermometer size={10} /> Temp</p>
                                  <p className="text-xs font-bold text-gray-900">{record.temperature || record.temp || '--'}°F</p>
                                </div>
                                <div className="p-2.5 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                  <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><Activity size={10} /> BP</p>
                                  <p className="text-xs font-bold text-gray-900">{record.bp || record.registered_bp || '--'}</p>
                                </div>
                                <div className="p-2.5 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                  <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><BeatingHeart /> Pulse</p>
                                  <p className="text-xs font-bold text-gray-900">{record.heart_rate || record.pulse || '--'} BPM</p>
                                </div>
                                <div className="p-2.5 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                  <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><PulsingBlood /> SPO2</p>
                                  <p className="text-xs font-bold text-gray-900">{record.oxygen_saturation || record.spo2 || '--'}%</p>
                                </div>
                                
                                {record.clinical_checklist && (
                                  <div className="col-span-full p-3 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                    <p className="text-[8px] font-bold text-gray-400 uppercase mb-2">Reported Symptoms</p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {(() => {
                                        try {
                                          const list = Array.isArray(record.clinical_checklist) 
                                            ? record.clinical_checklist 
                                            : JSON.parse(record.clinical_checklist);
                                          return list.map((s: string, idx: number) => (
                                            <span key={idx} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-semibold border border-indigo-100">{s}</span>
                                          ));
                                        } catch (e) { return <span className="text-[9px] text-gray-400">Archival data formatted as string</span>; }
                                      })()}
                                    </div>
                                  </div>
                                )}

                                {(record.scalp_analysis || record.pattern_stage) && (
                                  <div className="col-span-full p-3 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                    <p className="text-[8px] font-bold text-gray-400 uppercase mb-2">Scalp & Hair Analysis</p>
                                    <div className="flex flex-wrap gap-2">
                                      {record.pattern_stage && (
                                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-lg text-[9px] font-bold border border-blue-100">Stage: {record.pattern_stage}</span>
                                      )}
                                      {record.hair_color && <span className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-medium border border-gray-100">{record.hair_color}</span>}
                                      {record.hair_type && <span className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-medium border border-gray-100">{record.hair_type}</span>}
                                      {record.hair_condition && <span className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-medium border border-gray-100">{record.hair_condition}</span>}
                                      
                                      {(() => {
                                        try {
                                          if (!record.scalp_analysis) return null;
                                          const list = Array.isArray(record.scalp_analysis) 
                                            ? record.scalp_analysis 
                                            : JSON.parse(record.scalp_analysis);
                                          return list.map((s: string, idx: number) => (
                                            <span key={idx} className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-lg text-[9px] font-semibold border border-amber-100">{s}</span>
                                          ));
                                        } catch (e) { return null; }
                                      })()}
                                    </div>
                                    {record.clinical_diagnosis_notes && (
                                      <div className="mt-2 pt-2 border-t border-gray-50">
                                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-1">Diagnosis Notes</p>
                                        <p className="text-[10px] text-gray-700 font-medium leading-relaxed">{record.clinical_diagnosis_notes}</p>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {record.prescribed_medicine && (
                                  <div className="col-span-full p-3 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                    <p className="text-[8px] font-bold text-gray-400 uppercase mb-2">Prescribed Medications</p>
                                    <div className="space-y-1.5">
                                      {record.prescribed_medicine.split(', ').map((med: string, idx: number) => (
                                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50/50 rounded-xl border border-gray-100/50">
                                          <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-900">{med}</span>
                                            <span className="text-[8px] text-gray-400 font-medium">{record.dosage?.split(', ')[idx]} • {record.dosage_duration?.split(', ')[idx]}</span>
                                          </div>
                                          <div className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-lg text-[8px] font-bold border border-blue-100">
                                            {(() => {
                                              const pattern = record.timing_pattern?.split(', ')[idx] || '';
                                              if (pattern.includes('-')) {
                                                const t = pattern.split('-');
                                                const labels = [];
                                                if (t[0] === '1') labels.push('M');
                                                if (t[1] === '1') labels.push('A');
                                                if (t[2] === '1') labels.push('E');
                                                if (t[3] === '1') labels.push('N');
                                                return labels.join('+') || 'Pattern Not Set';
                                              }
                                              return pattern || 'Pattern Not Set';
                                            })()}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {(record.lab || record.follow_up_date) && (
                                  <div className="col-span-full grid grid-cols-2 gap-3 mt-1">
                                    {record.lab && (
                                      <div className="p-3 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1 text-amber-600"><FlaskConical size={10} /> Labs</p>
                                        <p className="text-[9px] font-bold text-gray-900 line-clamp-1">{record.lab}</p>
                                      </div>
                                    )}
                                    {record.follow_up_date && (
                                      <div className="p-3 bg-white rounded-2xl border border-gray-50 shadow-sm">
                                        <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1 text-emerald-600"><Calendar size={10} /> Next Visit</p>
                                        <p className="text-[9px] font-bold text-gray-900">{new Date(record.follow_up_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-20 text-center border-2 border-dashed border-gray-100 rounded-[2.5rem]">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">No prior clinical history discovered</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 pb-16">
                    <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between h-[190px] relative overflow-hidden">
                      <div className="relative z-10 flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-medium text-gray-400 uppercase">Heart-rate Activity</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-semibold text-gray-900">72</h4>
                            <span className="text-[10px] font-medium text-gray-400">BPM</span>
                          </div>
                        </div>
                        <BeatingHeart />
                      </div>
                      <div className="h-24 -mx-5 -mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={highDensityData}>
                            <Line type="monotone" dataKey="val" stroke="#EF4444" strokeWidth={1.5} dot={false} animationDuration={2000} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between h-[190px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-medium text-gray-400 uppercase">Blood Status</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-semibold text-gray-900">116/70</h4>
                            <span className="text-[10px] font-medium text-gray-400">mmHg</span>
                          </div>
                        </div>
                        <PulsingBlood />
                      </div>
                      <div className="h-20 flex items-end gap-[2px] px-1">
                        {Array.from({ length: 15 }).map((_, i) => (
                          <div key={i} className="flex-1 flex flex-col gap-[2px] h-full justify-end group cursor-help">
                            <div
                              className={`w-full rounded-sm transition-all duration-700 ${i === 12 ? 'bg-red-500' : 'bg-red-100'} group-hover:bg-red-400`}
                              style={{ height: `${20 + Math.random() * 60}%` }}
                            />
                            <div className="w-full h-[3px] rounded-full bg-red-500/20" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between h-[190px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-medium text-gray-400 uppercase">Blood Count</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-semibold text-gray-900">80-90</h4>
                            <span className="text-[10px] font-medium text-gray-400">K/μL</span>
                          </div>
                        </div>
                        <FloatingDNA />
                      </div>
                      <div className="h-24 -mx-5 -mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={highDensityData}>
                            <Area type="monotone" dataKey="val2" stroke="#94A3B8" fill="none" strokeWidth={1.5} />
                            <Area type="monotone" dataKey="val" stroke="#64748B" fill="none" strokeWidth={1.5} />
                            <Area type="monotone" dataKey="val3" stroke="#F87171" fill="none" strokeWidth={1.5} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between h-[190px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-medium text-gray-400 uppercase">Glucose Level</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-semibold text-gray-900">230/ml</h4>
                            <span className="text-[10px] font-medium text-gray-400">mg/dL</span>
                          </div>
                        </div>
                        <GlowingTube />
                      </div>
                      <div className="h-24 -mx-5 -mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={highDensityData}>
                            <defs>
                              <linearGradient id="colorGluc" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="val2" stroke="#10B981" fillOpacity={1} fill="url(#colorGluc)" strokeWidth={2} />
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
    </motion.div>
  );
};

// ==================== NotificationsPanel ====================
const NotificationsPanel: React.FC<{ items: Patient[]; onClose: () => void; isFullScreen?: boolean }> = ({ items, onClose, isFullScreen }) => {
  const notifications = items
    .filter(p => p.status === 'ready' || p.status === 'priority' || p.status === 'in_progress' || p.status === 'checked_in')
    .slice(0, 3)
    .map(p => ({
      title: p.status === 'priority' ? 'Urgent: Emergency Arrival' : 'New Patient Checked-In',
      msg: `Token ${p.token} (${p.name}) is waiting for consultation.`,
      time: p.time || 'Just now',
      urgent: p.status === 'priority' || p.status === 'in_progress'
    }));

  return (
    <motion.div
      initial={isFullScreen ? { opacity: 0, y: 20, scale: 0.98 } : { opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={isFullScreen ? { opacity: 0, y: 20, scale: 0.98 } : { opacity: 0, scale: 0.95, y: 10 }}
      className={`absolute mt-4 bg-white rounded-[2.5rem] border border-gray-100 p-8 z-[150] shadow-2xl transition-all duration-500
        ${isFullScreen
          ? 'left-0 top-full w-[400px] shadow-indigo-100/50'
          : 'left-6 top-full w-[340px] shadow-[0_20px_60px_rgba(0,0,0,0.15)]'}`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-base font-semibold text-gray-900">Notifications</h4>
          <p className="text-[10px] font-medium text-gray-400 uppercase ">Clinical Alerts</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-2xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
          <X size={20} />
        </button>
      </div>
      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((n, i) => (
            <div key={i} className={`flex gap-5 p-5 rounded-3xl border transition-all hover:scale-[1.02]
              ${n.urgent ? 'bg-indigo-50/30 border-indigo-100/50 shadow-sm' : 'bg-gray-50/50 border-gray-100/50'}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all
                ${n.urgent ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-blue-500 border border-gray-100'}`}>
                <Bell size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 leading-tight">{n.title}</p>
                <p className="text-[11px] text-gray-500 mt-1 leading-relaxed font-medium">{n.msg}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${n.urgent ? 'bg-indigo-500 animate-pulse' : 'bg-gray-300'}`} />
                  <p className={`text-[9px] font-bold uppercase  ${n.urgent ? 'text-indigo-600' : 'text-gray-400'}`}>{n.time}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-10 text-center">
            <div className="w-16 h-16 rounded-3xl bg-gray-50 flex items-center justify-center text-gray-200 mx-auto mb-4">
              <Bell size={32} />
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase ">No Active Alerts</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ==================== ToolsSidebar ====================
const ToolsSidebar: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-[300]">
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="absolute inset-0 bg-black/40 backdrop-blur-sm"
    />
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute top-0 right-0 bottom-0 w-[420px] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.05)] border-l border-gray-100 p-10 flex flex-col"
    >
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">Clinical Tools</h2>
          <p className="text-xs font-medium text-gray-400 uppercase mt-1">Intelligence & Insights</p>
        </div>
        <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
        <div className="p-8 bg-slate-900 rounded-[3rem] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
          <h4 className="text-sm font-bold uppercase  opacity-40 mb-6">AI Diagnosis Assistant</h4>
          <p className="text-xl font-medium leading-relaxed mb-8">Scan hair follicle patterns to detect early alopecia symptoms.</p>
          <button className="w-full py-4 bg-white text-slate-900 font-bold text-[10px] uppercase rounded-2xl flex items-center justify-center gap-2">
            <Zap size={14} fill="currentColor" /> Launch AI Scanner
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Growth Meter', icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: 'Pill Manager', icon: List, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { label: 'Patient Lab', icon: FlaskConical, color: 'text-rose-500', bg: 'bg-rose-50' },
            { label: 'DNA Profile', icon: Dna, color: 'text-indigo-500', bg: 'bg-indigo-50' },
            { label: 'Sentiment AI', icon: Heart, color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Live Stats', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-50' }
          ].map(tool => (
            <button key={tool.label} className="p-6 rounded-[2rem] border border-gray-100 bg-white hover:border-brand-primary/20 hover:shadow-xl hover:shadow-gray-100 transition-all flex flex-col items-center gap-4 text-center group">
              <div className={`w-14 h-14 rounded-[1.5rem] ${tool.bg} ${tool.color} flex items-center justify-center group-hover:scale-110 transition-all`}>
                <tool.icon size={24} />
              </div>
              <span className="text-[11px] font-bold text-gray-700 uppercase">{tool.label}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  </div>
);

// ==================== DoctorDashboard ====================
const DoctorDashboard: React.FC = () => {
  const { isFullScreen } = useView();
  const [items, setItems] = useState<Patient[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayLabel());
  const recentDates = getRecentDateLabels(4);

  const [history, setHistory] = useState<Patient[]>([]);
  const [selectedForForm, setSelectedForForm] = useState<{ patient: Patient, readOnly: boolean } | null>(null);
  const [time, setTime] = useState(new Date());
  const [workstationStatus, setWorkstationStatus] = useState<'offline' | 'online' | 'break'>(() => {
    return (localStorage.getItem('dr_meet_workstation_status') as any) || 'offline';
  });

  useEffect(() => {
    localStorage.setItem('dr_meet_workstation_status', workstationStatus);
  }, [workstationStatus]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [isChangingDate, setIsChangingDate] = useState(false);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Synchronize workstation status with server on mount/change to ensure global visibility
  useEffect(() => {
    const syncStatus = async () => {
      // Only sync if we have a valid auth session
      if (localStorage.getItem('dr_meet_token')) {
        try {
          const dbStatus = workstationStatus === 'break' ? 'On Break' : (workstationStatus === 'online' ? 'Available' : 'Available');
          await api.updateProfile({ status: dbStatus });
          console.log(`[Status Sync] Workstation identified as ${dbStatus}`);
        } catch (err) {
          console.error('[Status Sync] Failed to synchronize pulse:', err);
        }
      }
    };
    syncStatus();
  }, [workstationStatus]);

  const prevPatientIds = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    let isMounted = true;
    let initialLoad = true;

    const loadDoctorAppointments = async () => {
      if (initialLoad) setIsLoadingAppointments(true);

      try {
        const appointments = await api.getDoctorAppointments();
        const mapped: Patient[] = (appointments || []).map((appt: any, index: number) => {
          const appointmentId = appt.id ?? appt.appointment_id ?? index + 1;
          const tokenValue = typeof appointmentId === 'number' || /^\d+$/.test(String(appointmentId))
            ? String(appointmentId).padStart(2, '0')
            : String(appointmentId);
          const status = (appt.status || appt.appointment_status || 'scheduled').toString().toLowerCase();
          const isEmergency = Boolean(appt.is_emergency);
          const bpValue = appt.last_bp || appt.bp || '120/80';
          const appointmentDateLabel = getDateLabelFromValue(appt.appointment_date || appt.created_at);

          return {
            patient_id: String(appt.patient_id),
            id: String(appointmentId),
            token: `T-${tokenValue}`,
            name: appt.patient_name || appt.name || 'Patient',
            age: Number(appt.patient_age ?? appt.age ?? 0) || 0,
            gender: appt.patient_gender || appt.gender || 'Unknown',
            appointmentDateLabel,
            time: appt.appointment_timings || appt.time || '--:--',
            type: isEmergency ? 'Emergency' : (Number(appt.previous_visits) > 0 ? 'Follow-up' : 'New Visit'),
            reason: appt.reason || appt.notes || 'Consultation',
            status,
            completedAt: appt.appointment_timings || appt.time || '--:--',
            recordedVitals: appt.ms_created_at ? {
              temp: parseFloat(String(appt.last_temp || '98.6').replace(/[^\d.]/g, '')),
              pulse: parseFloat(String(appt.last_pulse || '72').replace(/[^\d.]/g, '')),
              spo2: parseFloat(String(appt.last_spo2 || '98').replace(/[^\d.]/g, '')),
              weight: parseFloat(String(appt.last_weight || '65').replace(/[^\d.]/g, '')),
              height: parseFloat(String(appt.last_height || '170').replace(/[^\d.]/g, '')),
              bp: String(bpValue)
            } : undefined,
            recordedProfile: {
              address: '',
              occupation: '',
              medications: (() => {
                try {
                  if (Array.isArray(appt.last_meds)) return appt.last_meds.join(', ');
                  if (typeof appt.last_meds === 'string' && appt.last_meds.trim()) {
                    const trimmed = appt.last_meds.trim();
                    if (trimmed.startsWith('[') && trimmed.endsWith(']')) return JSON.parse(trimmed).join(', ');
                    return trimmed;
                  }
                } catch (e) { console.error("Meds parse error", e, appt.last_meds); }
                return '';
              })(),
              pastHistory: (() => {
                try {
                  if (Array.isArray(appt.last_past_history)) return appt.last_past_history.join(', ');
                  if (typeof appt.last_past_history === 'string' && appt.last_past_history.trim()) {
                    const trimmed = appt.last_past_history.trim();
                    if (trimmed.startsWith('[') && trimmed.endsWith(']')) return JSON.parse(trimmed).join(', ');
                    return trimmed;
                  }
                } catch (e) { console.error("Past history parse error", e, appt.last_past_history); }
                return '';
              })(),
              healthHistory: (() => {
                try {
                  const raw = appt.last_medical_history;
                  let base = {};
                  if (typeof raw === 'string' && raw.trim()) {
                    base = JSON.parse(raw);
                  } else if (raw && typeof raw === 'object') {
                    base = raw;
                  }
                  return { ...base, 'Blood Group': appt.last_blood_group || '' };
                } catch (e) { 
                  console.error("Health history parse error", e);
                  return { 'Blood Group': appt.last_blood_group || '' };
                }
              })()
            },
            recordedSymptoms: (() => {
              try {
                if (Array.isArray(appt.last_checklist)) return appt.last_checklist;
                if (typeof appt.last_checklist === 'string' && appt.last_checklist.trim()) {
                  if (appt.last_checklist.startsWith('[')) return JSON.parse(appt.last_checklist);
                  return appt.last_checklist.split(',').map((s: string) => s.trim());
                }
              } catch (e) { console.error("Symptom parse error", e); }
              return [];
            })(),
            recordedEmergency: isEmergency,
            recordedHairStage: appt.last_hair_stage || '',
            recordedHairAttributes: {
              color: appt.last_hair_color || '',
              condition: appt.last_hair_condition || '',
              type: appt.last_hair_type || ''
            },
            recordedScalpCondition: (() => {
              try {
                if (Array.isArray(appt.last_scalp_analysis)) return appt.last_scalp_analysis;
                if (typeof appt.last_scalp_analysis === 'string' && appt.last_scalp_analysis.trim()) {
                  if (appt.last_scalp_analysis.startsWith('[')) return JSON.parse(appt.last_scalp_analysis);
                  return appt.last_scalp_analysis.split(',').map((s: string) => s.trim());
                }
              } catch (e) { console.error("Scalp parse error", e); }
              return [];
            })(),
            recordedSkinDiagnosis: appt.last_clinical_notes || '',
            recordedLabs: appt.last_lab ? appt.last_lab.split(', ').map((l: string) => l.trim()) : [],
            recordedFollowUpDate: appt.last_follow_up_date ? new Date(appt.last_follow_up_date).toISOString().split('T')[0] : '',
            prescription: (() => {
              try {
                if (!appt.last_prescribed_medicine) return [];
                const meds = appt.last_prescribed_medicine.split(', ');
                const dosages = (appt.last_dosage || '').split(', ');
                const durations = (appt.last_dosage_duration || '').split(', ');
                const timings = (appt.last_timing_pattern || '').split(', ');

                return meds.map((m: string, i: number) => {
                  const t = (timings[i] || '0-0-0-0').split('-');
                  return {
                    id: Math.random().toString(36).substr(2, 9),
                    medicine: m,
                    dosage: dosages[i] || '',
                    duration: durations[i] || '',
                    timing: {
                      morning: t[0] === '1',
                      afternoon: t[1] === '1',
                      evening: t[2] === '1',
                      night: t[3] === '1'
                    }
                  };
                });
              } catch (e) {
                console.error("Prescription parse error", e);
                return [];
              }
            })()
          };
        });

        if (!isMounted) return;

        // Detect new patients for real-time notifications
        if (!initialLoad) {
          mapped.forEach(patient => {
            if (!prevPatientIds.current.has(patient.id) && (patient.status === 'ready' || patient.status === 'priority' || patient.status === 'checked_in')) {
              toast.success(`${patient.status === 'priority' ? 'URGENT: ' : ''}New Patient ${patient.name} (${patient.token}) Checked-In`, {
                icon: '🔔',
                duration: 6000,
                position: 'top-right'
              });
            }
          });
        }

        // Update tracking set
        prevPatientIds.current = new Set(mapped.map(p => p.id));

        setItems(mapped);
        setHistory(mapped.filter(item => item.status === 'completed'));
      } catch (error) {
        console.error('Fetch doctor appointments error:', error);
      } finally {
        if (isMounted) {
          setIsLoadingAppointments(false);
          initialLoad = false;
        }
      }
    };

    loadDoctorAppointments();
    const interval = setInterval(loadDoctorAppointments, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleDateChange = (date: string) => {
    setIsChangingDate(true);
    setTimeout(() => {
      setSelectedDate(date);
      setIsChangingDate(false);
    }, 800);
  };

  const handleFormSubmit = async (id: string, formData: FormData) => {
    const patient = items.find(item => item.id === id);
    
    try {
      // 1. Synchronize clinical status pulse to 'completed' in medical registry
      await api.updateAppointmentStatus(id, 'completed');
      
      // 2. Archive diagnostic data points for high-fidelity longitudinal tracking
      await api.saveMedicalStatus({
        patient_id: patient?.patient_id,
        appointment_id: id,
        temperature: formData.vitals.temp,
        heart_rate: formData.vitals.pulse,
        bp: formData.vitals.bp,
        oxygen_saturation: formData.vitals.spo2,
        body_weight: formData.vitals.weight,
        height: formData.vitals.height,
        blood_group: (formData.profileData.healthHistory as any)?.['Blood Group'] || null,
        medical_history: formData.profileData.healthHistory,
        current_medications: formData.prescription, // Mapping prescription to medications archival
        clinical_checklist: formData.symptoms,
        pattern_stage: formData.hairStage,
        scalp_analysis: formData.scalpCondition,
        clinical_diagnosis_notes: formData.skinDiagnosis,
        hair_color: formData.hairAttributes.color,
        hair_condition: formData.hairAttributes.condition,
        hair_type: formData.hairAttributes.type,
        prescribed_medicine: formData.prescription.map(p => p.medicine).join(', '),
        dosage: formData.prescription.map(p => p.dosage).join(', '),
        dosage_duration: formData.prescription.map(p => p.duration).join(', '),
        timing_pattern: formData.prescription.map(p => {
          const t = p.timing;
          return `${t.morning ? 1 : 0}-${t.afternoon ? 1 : 0}-${t.evening ? 1 : 0}-${t.night ? 1 : 0}`;
        }).join(', '),
        lab: formData.selectedLabs.join(', '),
        follow_up_date: formData.followUpDate || null
      });

      if (patient) {
        setHistory(prev => [{
          ...patient,
          status: 'completed',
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
          prescription: formData.prescription
        }, ...prev]);
      }
      setItems((prev) => prev.filter(item => item.id !== id));
      setSelectedForForm(null);
    } catch (err) {
      console.error('[Clinical Sync Error]:', err);
      toast.error('Failed to synchronize records with cloud registry');
    }
  };

  const navigate = useNavigate();

  return (
    <div className={`flex flex-col h-full relative transition-all duration-500 pt-8 px-6`}>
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
              animate={{ opacity: 1, scale: 1, y: 0 }}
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
                onClick={async () => {
                  try {
                    await api.updateProfile({ status: 'Available' });
                    setWorkstationStatus('online');
                    toast.success('Workstation Active');
                  } catch (err) {
                    toast.error('Failed to sync workstation status');
                  }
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
      </AnimatePresence>

      <div className={`pt-1 pb-6 flex flex-col gap-6 shrink-0 transition-all duration-500 ${isFullScreen ? 'px-8' : 'px-4'}`}>
        <div className="w-full max-w-xl bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center px-4 py-3 gap-3 transition-all focus-within:border-brand-primary/30">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search patients, tokens, or records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm font-semibold text-gray-900 placeholder:text-gray-300 w-full"
          />
        </div>

        <div className={`relative transition-all duration-500 ${isFullScreen ? 'grid grid-cols-3 gap-6 w-full' : 'flex items-center justify-between gap-3 pr-6 border-r border-gray-100 flex-wrap'}`}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`transition-all relative group flex items-center justify-center
                ${isFullScreen
                ? 'h-28 rounded-[2rem] bg-indigo-50/50 border border-indigo-100/50 hover:bg-indigo-600 hover:text-white hover:shadow-xl hover:shadow-indigo-100'
                : `w-[48%] h-10 rounded-xl border ${showNotifications ? 'bg-brand-primary text-white border-brand-primary shadow-lg' : 'bg-white text-blue-600 border-gray-100 text-gray-400'}`}`}
          >
            <div className="flex flex-col items-center gap-2">
              <Bell size={isFullScreen ? 24 : 18} className={isFullScreen && !showNotifications ? 'text-indigo-600 group-hover:text-white' : ''} />
              {isFullScreen && <span className="text-[10px] font-bold uppercase ">Alerts</span>}
            </div>
            {!showNotifications && items.some(p => p.appointmentDateLabel === selectedDate && (p.status === 'ready' || p.status === 'priority' || p.status === 'checked_in')) && <div className={`absolute rounded-full border-2 border-white bg-red-500 ${isFullScreen ? 'top-6 right-8 w-2.5 h-2.5' : 'top-2.5 right-2.5 w-2 h-2'}`} />}
          </button>

          <AnimatePresence>
            {showNotifications && <NotificationsPanel items={items.filter(p => p.appointmentDateLabel === selectedDate)} onClose={() => setShowNotifications(false)} isFullScreen={isFullScreen} />}
          </AnimatePresence>

          <button
            onClick={() => navigate('/doctor/analytics')}
            className={`transition-all group flex items-center justify-center
                ${isFullScreen
                ? 'h-28 rounded-[2rem] bg-blue-50/50 border border-blue-100/50 hover:bg-blue-600 hover:text-white hover:shadow-xl hover:shadow-blue-100'
                : 'w-[48%] h-10 rounded-xl bg-blue-50 border border-blue-100/50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
            title="Analytics Page"
          >
            <div className="flex flex-col items-center gap-2">
              <BarChart3 size={isFullScreen ? 24 : 18} className={isFullScreen ? 'text-blue-600 group-hover:text-white' : ''} />
              {isFullScreen && <span className="text-[10px] font-bold uppercase ">Trends</span>}
            </div>
          </button>

          <button
            onClick={() => navigate('/doctor/finances')}
            className={`transition-all group flex items-center justify-center
                ${isFullScreen
                ? 'h-28 rounded-[2rem] bg-emerald-50/50 border border-emerald-100/50 hover:bg-emerald-600 hover:text-white hover:shadow-xl hover:shadow-emerald-100'
                : 'w-full h-10 rounded-xl bg-emerald-50 border border-emerald-100/50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}
            title="Finances"
          >
            <div className="flex flex-col items-center gap-2">
              <IndianRupee size={isFullScreen ? 24 : 18} className={isFullScreen ? 'text-emerald-600 group-hover:text-white' : ''} />
              {isFullScreen && <span className="text-[10px] font-bold uppercase ">Revenue</span>}
            </div>
          </button>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex items-end gap-6">
            <div className="hidden md:flex flex-col mb-1">
              <span className="text-[9px] font-medium text-brand-primary uppercase mb-1">Doctor Portal</span>
              <div className="flex items-center gap-2 text-gray-900 border-t border-gray-100 pt-1">
                <span className="text-xl font-semibold tabular-nums">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400 font-medium text-[9px] uppercase">
                <Calendar size={10} />
                {(() => {
                  const now = new Date();
                  const d = new Date(`${selectedDate}, ${now.getFullYear()}`);
                  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
                })()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`w-12 h-12 rounded-2xl border transition-all flex items-center justify-center
                  ${showCalendar
                  ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-blue-100'
                  : 'bg-white text-gray-400 border-gray-100 hover:bg-gray-50'}`}
            >
              <Calendar size={20} />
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
              className={`px-6 py-3 rounded-2xl border transition-all font-semibold text-[10px] uppercase flex items-center gap-2
              ${workstationStatus === 'break'
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'}`}
            >
              {workstationStatus === 'break' ? (
                <><RotateCcw size={14} /> Resume</>
              ) : (
                <><Clock size={14} /> Take Break</>
              )}
            </button>
            {items.filter(item => item.appointmentDateLabel === selectedDate && item.status !== 'completed').length > 0 && (
              <div className="px-5 py-3 rounded-[8px] bg-white border border-gray-100/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <span className="text-[25px] font-semibold text-brand-primary leading-none">
                    {items.filter(item => item.appointmentDateLabel === selectedDate && item.status !== 'completed').length}
                  </span>
                  <span className="text-[9px] font-medium text-brand-primary uppercase mb-0.5">In Queue</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto no-scrollbar pb-10 transition-all duration-500 px-2`}>
        <Reorder.Group
          axis="y"
          values={items}
          onReorder={setItems}
          className="space-y-4"
        >
          {items
            .filter(item =>
              item.appointmentDateLabel === selectedDate &&
              item.status !== 'completed' &&
              (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.token.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.id.toString().includes(searchQuery))
            )
            .map((item) => (
              <Reorder.Item
                key={item.id}
                value={item}
                whileDrag={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }}
                className={`p-4 rounded-3xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border flex items-center gap-5 cursor-default group transition-all duration-300 bg-white
                    ${item.type === 'Emergency' ? 'border-red-100 hover:bg-red-50/20' :
                    item.type === 'New Visit' ? 'border-emerald-100 hover:bg-emerald-50/20' :
                      'border-orange-100 hover:bg-orange-50/20'}`}
              >
                <div className="touch-none cursor-grab active:cursor-grabbing p-2 text-gray-200 group-hover:text-gray-400 transition-colors">
                  <GripVertical size={20} />
                </div>

                <div className="ml-[-15px] mr-[5px] w-8 h-8 rounded-[8px] bg-white border border-gray-100/80 flex flex-col items-center justify-center shrink-0 shadow-[0_8px_25px_rgba(0,0,0,0.06)] relative group/token overflow-hidden transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/10">
                  <div className="absolute top-0 left-0 bottom-0 w-1 bg-brand-primary/20" />
                  <span className="text-[15px] font-[400] text-gray-900 leading-none ">{item.token.split('-')[1]}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium text-gray-900 text-base leading-tight">{item.name}</h4>
                    {(item.type === 'Emergency' || item.recordedEmergency) && (
                      <span className="px-1.5 py-0.5 bg-red-500 text-white text-[8px] font-bold uppercase rounded-md shadow-sm animate-pulse">Emergency</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-gray-400 font-medium text-[10px] h-4">
                    <span className="flex items-center gap-1.5"><Clock size={11} className="opacity-60" /> {item.time}</span>
                    <span className="w-[1.5px] h-[1.5px] bg-gray-300 rounded-full" />
                    <span>{item.age} Y/O</span>
                    <span className="w-[1.5px] h-[1.5px] bg-gray-300 rounded-full" />
                    <span className="flex items-center gap-1.5">
                      {item.gender.toLowerCase() === 'male' ? <User size={11} className="text-blue-400" /> : <UserCircle size={11} className="text-rose-400" />}
                      {item.gender}
                    </span>
                    <span className="w-[1.5px] h-[1.5px] bg-gray-300 rounded-full" />
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase border
                        ${item.status === 'ready' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        item.status === 'priority' ? 'bg-red-50 text-red-600 border-red-100' :
                          'bg-blue-50 text-blue-600 border-blue-100'}`}>
                      {item.status}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (item.status === 'pre-exam-completed' || item.status === 'completed') {
                      setSelectedForForm({ patient: item, readOnly: false });
                    } else {
                      toast.error('Pre-examination Pending: Vitals recording is currently in progress.', {
                        icon: '⏳',
                        style: { borderRadius: '1rem', background: '#1e293b', color: '#fff', fontSize: '11px', fontWeight: 'bold' }
                      });
                    }
                  }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-105
                    ${item.status === 'pre-exam-completed' || item.status === 'completed'
                      ? 'bg-brand-primary text-white shadow-lg shadow-blue-200'
                      : 'bg-gray-50 text-gray-300 hover:bg-gray-100'}`}
                >
                  <ChevronRight size={18} />
                </button>
              </Reorder.Item>
            ))}
        </Reorder.Group>

        {items.filter(item => item.appointmentDateLabel === selectedDate).length > 0 && items.filter(item => item.appointmentDateLabel === selectedDate && item.status !== 'completed').length === 0 && (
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

        {items.filter(item => item.appointmentDateLabel === selectedDate).length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-16 h-16 rounded-3xl bg-gray-50 flex items-center justify-center text-gray-300 mb-4">
               <Users size={32} />
            </div>
            <h3 className="text-base font-semibold text-gray-900">Patient Queue is Currently Empty</h3>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">No active check-ins recorded for {selectedDate}</p>
          </motion.div>
        )}

        <div className="mt-12 space-y-6 pb-20">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-[10px] font-medium text-gray-400 uppercase">Clinical History</h3>
            <div className="flex gap-2">
              {recentDates.map((date) => (
                <button
                  key={date}
                  onClick={() => handleDateChange(date)}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-medium transition-all
                      ${selectedDate === date
                      ? 'bg-brand-primary text-white shadow-md shadow-blue-100'
                      : 'bg-white text-gray-400 border border-gray-100 hover:border-gray-200'}`}
                >
                  {date === getTodayLabel() ? 'Today' : date}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {history.filter((item) =>
              (searchQuery || selectedDate === getTodayLabel() ? true : item.appointmentDateLabel === selectedDate) &&
              (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.token.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.id.toString().includes(searchQuery))
            ).length > 0 ? (
              history.filter((item) =>
                (searchQuery || selectedDate === getTodayLabel() ? true : item.appointmentDateLabel === selectedDate) &&
                (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  item.token.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  item.id.toString().includes(searchQuery))
              ).map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedForForm({ patient: item, readOnly: true })}
                  className="bg-gray-50/50 p-4 rounded-3xl border border-gray-100 flex items-center gap-4 opacity-70 grayscale-[0.5] cursor-pointer hover:bg-white hover:border-brand-primary/20 hover:opacity-100 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-green-50 text-green-500 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-600 text-sm truncate">{item.name}</h4>
                      <span className="text-[9px] font-medium text-gray-400">Token {item.token.split('-')[1]}</span>
                      {(item.type === 'Emergency' || item.recordedEmergency) && (
                        <span className="px-1.5 py-0.5 bg-red-100 text-red-600 text-[8px] font-bold uppercase rounded-md border border-red-200">Emergency</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-gray-400 font-medium text-[10px] mt-1">
                      <span>Vitals Recorded at {item.completedAt}</span>
                      {item.recordedHairStage && (
                        <div className="flex items-center gap-2">
                          <span className="w-1 h-1 bg-gray-200 rounded-full" />
                          <span className={`${item.gender === 'Male' ? 'text-blue-500' : 'text-rose-500'}`}>Hair: {item.recordedHairStage}</span>
                        </div>
                      )}
                      {item.recordedSkinDiagnosis && (
                        <div className="flex items-center gap-2">
                          <span className="w-1 h-1 bg-gray-200 rounded-full" />
                          <span className="bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full font-bold">Dx: {item.recordedSkinDiagnosis}</span>
                        </div>
                      )}
                    </div>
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
      </div>

      <AnimatePresence>
        {selectedForForm?.patient && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedForForm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm z-[90]"
            />
            <FormOverlay
              patient={selectedForForm.patient}
              readOnly={selectedForForm.readOnly}
              onClose={() => setSelectedForForm(null)}
              onSubmit={handleFormSubmit}
              onAutoSave={(id, partial) => {
                setItems(prev => prev.map(item => item.id === id ? { ...item, ...partial } : item));
              }}
            />
          </>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AnimatePresence>
        {showSidebar && <ToolsSidebar onClose={() => setShowSidebar(false)} />}
      </AnimatePresence>

      <FullPageLoader isLoading={isLoadingAppointments || isChangingDate} message={isLoadingAppointments ? "Loading Doctor Appointments..." : "Retrieving Clinical Records..."} />
    </div>
  );
};

export default DoctorDashboard;