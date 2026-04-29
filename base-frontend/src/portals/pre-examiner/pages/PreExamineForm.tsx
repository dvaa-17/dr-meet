import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  Thermometer,
  Scale,
  Wind,
  Heart,
  ArrowLeft,
  Save,
  AlertCircle,
  FileText
} from 'lucide-react';

const PreExamineForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    temperature: '',
    pulse: '',
    bloodPressure: '',
    weight: '',
    height: '',
    spo2: '',
    symptoms: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      navigate('/pre-examiner');
    }, 1500);
  };

  const VitalInput = ({ label, icon: Icon, value, unit, name, placeholder }: any) => (
    <div className="relative group">
      <label className="block text-[10px] font-bold text-gray-400 uppercase  mb-2 ml-1">
        {label}
      </label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors">
          <Icon size={18} />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-transparent focus:border-brand-primary/20 focus:bg-white focus:ring-0 rounded-2xl transition-all font-bold text-gray-900"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 uppercase">
          {unit}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/pre-examiner')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium"
        >
          <ArrowLeft size={20} />
          Back to Queue
        </button>
        <div className="text-right">
          <span className="text-[10px] font-bold text-brand-primary uppercase ">Patient ID: {id || '0021'}</span>
          <h1 className="text-2xl font-bold text-gray-900">Pre-Examination Form</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Vitals Section */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-50">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
              <Activity size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Vitals & Measurements</h2>
              <p className="text-xs text-gray-500">Enter accurate vitals for medical analysis.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <VitalInput
              label="Temperature"
              icon={Thermometer}
              name="temperature"
              value={formData.temperature}
              unit="°F"
              placeholder="98.6"
            />
            <VitalInput
              label="Blood Pressure"
              icon={Activity}
              name="bloodPressure"
              value={formData.bloodPressure}
              unit="mmHg"
              placeholder="120/80"
            />
            <VitalInput
              label="Pulse Rate"
              icon={Heart}
              name="pulse"
              value={formData.pulse}
              unit="BPM"
              placeholder="72"
            />
            <VitalInput
              label="SpO2 Level"
              icon={Wind}
              name="spo2"
              value={formData.spo2}
              unit="%"
              placeholder="98"
            />
            <VitalInput
              label="Body Weight"
              icon={Scale}
              name="weight"
              value={formData.weight}
              unit="KG"
              placeholder="70"
            />
            <VitalInput
              label="Height"
              icon={FileText}
              name="height"
              value={formData.height}
              unit="CM"
              placeholder="175"
            />
          </div>
        </div>

        {/* Symptoms & Notes Section */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-50">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Symptoms & Clinical Notes</h2>
              <p className="text-xs text-gray-500">Record brief details regarding the visit.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-400 uppercase  mb-2 ml-1">
                Primary Symptoms
              </label>
              <input
                type="text"
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                placeholder="Fever, cough, headache etc."
                className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-brand-primary/20 focus:bg-white focus:ring-0 rounded-2xl transition-all font-medium text-gray-900"
              />
            </div>

            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-400 uppercase  mb-2 ml-1">
                Additional Notes
              </label>
              <textarea
                rows={4}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any specific observations..."
                className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-brand-primary/20 focus:bg-white focus:ring-0 rounded-2xl transition-all font-medium text-gray-900 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Warning Toast */}
        <div className="flex items-start gap-4 p-5 bg-orange-50 border border-orange-100 rounded-2xl">
          <AlertCircle className="text-orange-500 shrink-0" size={20} />
          <p className="text-xs text-orange-800 leading-relaxed font-medium">
            Please double-check all metrics before submission. Once submitted, the data will be sent to the doctor's consultation dashboard immediately.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/pre-examiner')}
            className="px-8 py-4 text-gray-500 font-bold uppercase text-[10px]  hover:text-gray-900 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-10 py-4 bg-brand-primary text-white font-bold uppercase text-[10px]  rounded-2xl shadow-xl shadow-blue-100 hover:opacity-90 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {isSubmitting ? 'Submitting...' : 'Submit Pre-Examination'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PreExamineForm;
