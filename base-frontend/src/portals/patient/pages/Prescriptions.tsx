import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Search,
  FileText,
  ChevronRight,
  User,
  X,
  Printer
} from 'lucide-react';
import { api } from '../../../shared/lib/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';

interface Medicine {
  name: string;
  dosage: string;
  timing: { morning: boolean; afternoon: boolean; evening: boolean; night: boolean; };
  instruction: string;
  days: number;
}

interface Prescription {
  id: string;
  date: string;
  doctor: string;
  diagnosis: string;
  startDate: string;
  endDate: string;
  medicines: Medicine[];
  _rawDate?: Date;
}

const ReportDetails: React.FC<{ report: Prescription; onClose: () => void }> = ({ report, onClose }) => {
  const [userData] = useState(() => JSON.parse(localStorage.getItem('dr_meet_user') || '{}'));
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = async () => {
    const element = document.getElementById(`prescription-printable-${report.id}`);
    if (!element) {
      toast.error('Template not found');
      return;
    }

    try {
      setIsGenerating(true);
      toast.loading('Preparing high-fidelity medical PDF...', { id: 'pdf-gen' });
      
      // Temporary make it visible for capture but off-screen
      element.style.display = 'block';
      element.style.position = 'absolute';
      element.style.left = '-9999px';
      element.style.top = '0';

      const canvas = await html2canvas(element, {
        scale: 3, // High resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800 // Consistent width for layout
      });
      
      // Hide it back
      element.style.display = 'none';

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`DrMeet_Prescription_${report.id.replace('RX-', '')}.pdf`);
      
      toast.success('Medical report downloaded successfully', { id: 'pdf-gen' });
    } catch (error) {
      console.error('PDF Generation error:', error);
      toast.error('Failed to generate medical PDF', { id: 'pdf-gen' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 bg-white z-[100] flex flex-col pt-4 overflow-hidden"
    >
      <div className="px-8 flex items-center justify-between mb-8 shrink-0">
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <X size={20} />
        </button>
        <div className="text-center">
          <h2 className="text-lg font-[500] text-gray-900 leading-tight">Post-Visit Report</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase  mt-0.5">{report.id}</p>
        </div>
        <button 
          onClick={handleDownloadPDF}
          disabled={isGenerating}
          className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-brand-primary hover:bg-blue-100 transition-colors"
        >
          <Printer size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-10 space-y-8">
        {/* Patient Block */}
        <div className="p-6 bg-gray-50 rounded-[2.5rem] border border-gray-100 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm">
            <User size={24} className="text-brand-primary" />
          </div>
          <div>
            <h3 className="font-[500] text-gray-900">{userData.name || 'John Doe'}</h3>
            <p className="text-xs font-bold text-gray-400 uppercase">Consulted: {report.date}</p>
          </div>
        </div>

        {/* Diagnosis */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-2">Clinical Diagnosis</h4>
          <div className="p-6 bg-white border-2 border-brand-primary/10 rounded-[2.2rem]">
            <p className="text-xl font-[500] text-brand-primary">{report.diagnosis}</p>
            <p className="text-xs font-bold text-gray-500 mt-2 leading-relaxed">Prescribed by {report.doctor}</p>
          </div>
        </div>

        {/* Prescription List */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-2">Prescribed Medicines</h4>
          <div className="space-y-3">
            {report.medicines.map((med, idx) => (
              <div key={idx} className="p-5 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-[500] text-sm text-gray-900">{med.name}</h5>
                  <span className="text-[10px] font-[500] text-brand-primary uppercase bg-blue-50 px-2 py-0.5 rounded-full">{med.days} Days</span>
                </div>
                <p className="text-[11px] font-bold text-gray-400 uppercase mb-3">{med.dosage} • {med.instruction}</p>
                <div className="flex gap-2">
                  {['M', 'A', 'E', 'N'].map((t, i) => {
                    const active = [med.timing.morning, med.timing.afternoon, med.timing.evening, med.timing.night][i];
                    return (
                      <div key={t} className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-[500] border ${active ? 'bg-brand-primary border-brand-primary text-white shadow-sm' : 'bg-gray-50 border-gray-100 text-gray-300'}`}>
                        {t}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {report.medicines.length === 0 && (
              <div className="py-6 text-center bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                <p className="text-[10px] font-bold text-gray-400 uppercase">No medications prescribed in this session</p>
              </div>
            )}
          </div>
        </div>

        <button 
          onClick={handleDownloadPDF}
          disabled={isGenerating}
          className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-[500] text-xs uppercase shadow-xl hover:bg-black transition-all flex items-center justify-center gap-2"
        >
          <Download size={18} /> {isGenerating ? 'Generating...' : 'Download Medical PDF'}
        </button>
      </div>

      {/* HIDDEN PRINTABLE TEMPLATE */}
      <div 
        id={`prescription-printable-${report.id}`}
        style={{ display: 'none', width: '800px', padding: '60px', backgroundColor: '#ffffff', fontFamily: 'Inter, sans-serif' }}
      >
        {/* Header / Letterhead */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', borderBottom: '2px solid #f3f4f6', paddingBottom: '30px', marginBottom: '40px' }}>
          <div>
            <div style={{ color: '#4f46e5', fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>DR. MEET</div>
            <div style={{ color: '#6b7280', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Precision Healthcare Portal</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#111827', fontSize: '16px', fontWeight: '600' }}>{report.doctor}</div>
            <div style={{ color: '#4f46e5', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>Specialist Consultant</div>
            <div style={{ color: '#9ca3af', fontSize: '11px' }}>License: MH-2024-00129</div>
          </div>
        </div>

        {/* Prescription Metadata */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '50px' }}>
          <div style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '24px' }}>
            <div style={{ color: '#9ca3af', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Patient Identity</div>
            <div style={{ color: '#111827', fontSize: '18px', fontWeight: '600' }}>{userData.name}</div>
            <div style={{ color: '#6b7280', fontSize: '12px', marginTop: '4px' }}>Patient ID: #M-{String(userData.id).padStart(4, '0')}</div>
          </div>
          <div style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '24px' }}>
            <div style={{ color: '#9ca3af', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Report Details</div>
            <div style={{ color: '#111827', fontSize: '14px', fontWeight: '600' }}>{report.date}</div>
            <div style={{ color: '#4f46e5', fontSize: '12px', fontWeight: '600', marginTop: '4px' }}>Report ID: {report.id}</div>
          </div>
        </div>

        {/* Diagnosis Section */}
        <div style={{ marginBottom: '50px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            <div style={{ width: '4px', height: '16px', backgroundColor: '#4f46e5', borderRadius: '2px' }}></div>
            <div style={{ color: '#111827', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Clinical Diagnosis</div>
          </div>
          <div style={{ padding: '30px', backgroundColor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '24px' }}>
            <div style={{ color: '#1e40af', fontSize: '20px', fontWeight: '600' }}>{report.diagnosis}</div>
            <div style={{ color: '#3b82f6', fontSize: '12px', marginTop: '10px', lineHeight: '1.6' }}>
              Patient presented with symptoms of the above diagnosis. Clinical evaluation completed on {report.date}.
            </div>
          </div>
        </div>

        {/* RX Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ width: '4px', height: '16px', backgroundColor: '#4f46e5', borderRadius: '2px' }}></div>
          <div style={{ color: '#111827', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Prescribed Medication (Rx)</div>
        </div>

        {/* Medicines Table-like Structure */}
        <div style={{ marginBottom: '60px' }}>
          {report.medicines.map((med, idx) => (
            <div key={idx} style={{ padding: '24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#111827', fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{med.name}</div>
                <div style={{ color: '#6b7280', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>{med.dosage} • {med.instruction}</div>
              </div>
              <div style={{ display: 'flex', gap: '6px', margin: '0 30px' }}>
                {['M', 'A', 'E', 'N'].map((t, i) => {
                  const active = [med.timing.morning, med.timing.afternoon, med.timing.evening, med.timing.night][i];
                  return (
                    <div key={t} style={{ 
                      width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '600',
                      backgroundColor: active ? '#4f46e5' : '#f9fafb',
                      color: active ? '#ffffff' : '#d1d5db',
                      border: active ? 'none' : '1px solid #f3f4f6'
                    }}>
                      {t}
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign: 'right', minWidth: '80px' }}>
                <div style={{ color: '#4f46e5', fontSize: '12px', fontWeight: 'bold' }}>{med.days} DAYS</div>
              </div>
            </div>
          ))}
          {report.medicines.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: '13px', fontStyle: 'italic', backgroundColor: '#f9fafb', borderRadius: '24px' }}>
              No medications prescribed for this session.
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 'auto', paddingTop: '40px', borderTop: '2px solid #f3f4f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
            <div style={{ color: '#9ca3af', fontSize: '10px', maxWidth: '300px', lineHeight: '1.5' }}>
              This is a digitally generated medical report from Dr. Meet Portal. It is valid without a physical signature. Verify authenticity at drmeet.com/verify.
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ marginBottom: '10px', color: '#111827', fontWeight: 'bold', fontSize: '12px' }}>Authorized Digital Seal</div>
              <div style={{ width: '80px', height: '80px', backgroundColor: '#f3f4f6', borderRadius: '12px', marginLeft: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d1d5db', fontSize: '8px' }}>
                QR CODE
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Prescriptions: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<Prescription | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setIsLoading(true);
        const [records, appointments] = await Promise.all([
          api.getMyRecords(),
          api.getMyAppointments()
        ]);

        const history = appointments || [];
        const medicalRecords = records || [];

        const mappedRecords = medicalRecords.map((r: any) => {
          const meds = (r.prescribed_medicine || '').split(', ');
          const dosages = (r.dosage || '').split(', ');
          const durations = (r.dosage_duration || '').split(', ');
          const timings = (r.timing_pattern || '').split(', ');

          const medicines = meds.filter((m: string) => m.trim()).map((m: string, i: number) => {
            const t = (timings[i] || '0-0-0-0').split('-');
            return {
              name: m,
              dosage: dosages[i] || '1 Unit',
              timing: {
                morning: t[0] === '1',
                afternoon: t[1] === '1',
                evening: t[2] === '1',
                night: t[3] === '1'
              },
              instruction: 'Take as directed',
              days: parseInt(durations[i]) || 5
            };
          });

          const d = new Date(r.created_at);
          return {
            id: `RX-${String(r.id).padStart(5, '0')}`,
            date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            doctor: r.doctor_name || 'Medical Specialist',
            diagnosis: r.clinical_diagnosis_notes || 'Clinical Consultation',
            startDate: r.created_at,
            endDate: r.follow_up_date || '',
            medicines,
            _rawDate: d,
            appointment_id: r.appointment_id
          };
        });

        const mappedHistory = history.map((h: any) => {
          const meds = (h.prescribed_medicine || '').split(', ');
          const dosages = (h.dosage || '').split(', ');
          const durations = (h.dosage_duration || '').split(', ');
          const timings = (h.timing_pattern || '').split(', ');

          const medicines = meds.filter((m: string) => m.trim()).map((m: string, i: number) => {
            const t = (timings[i] || '0-0-0-0').split('-');
            return {
              name: m,
              dosage: dosages[i] || '1 Unit',
              timing: {
                morning: t[0] === '1',
                afternoon: t[1] === '1',
                evening: t[2] === '1',
                night: t[3] === '1'
              },
              instruction: 'Take as directed',
              days: parseInt(durations[i]) || 5
            };
          });

          const d = new Date(h.appointment_date || h.created_at);
          return {
            id: `RX-${String(h.id).padStart(5, '0')}`,
            date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            doctor: h.doctor_name || 'Medical Specialist',
            diagnosis: h.clinical_diagnosis_notes || h.reason || 'Consultation Visit',
            startDate: h.appointment_date || h.created_at,
            endDate: h.follow_up_date || '',
            medicines,
            _rawDate: d,
            appointment_id: h.id
          };
        });

        // Merge and deduplicate by appointment_id if exists, otherwise use raw record
        const merged = [...mappedHistory];
        mappedRecords.forEach((mr: any) => {
          if (!mr.appointment_id || !merged.some(h => String(h.appointment_id) === String(mr.appointment_id))) {
            merged.push(mr);
          }
        });

        setPrescriptions(merged.sort((a, b) => 
          new Date(b._rawDate || 0).getTime() - new Date(a._rawDate || 0).getTime()
        ));
      } catch (err) {
        console.error("Failed to fetch clinical records pulse:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecords();
  }, []);

  const filtered = prescriptions.filter(p =>
    p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.doctor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full relative">
      <AnimatePresence>
        {selectedReport && (
          <ReportDetails
            report={selectedReport}
            onClose={() => setSelectedReport(null)}
          />
        )}
      </AnimatePresence>

      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Medical Reports</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">Total: {prescriptions.length} Records</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <FileText size={20} />
        </div>
      </section>

      {/* Search Filter */}
      <div className="mb-6 relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary" size={18} />
        <input
          type="text"
          placeholder="Search reports or symptoms..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white pl-14 pr-6 py-4 rounded-2xl border border-gray-50 focus:border-brand-primary/50 focus:ring-0 shadow-sm transition-all font-bold text-sm text-gray-900"
        />
      </div>

      {/* Reports List */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-10">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
          </div>
        ) : filtered.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {filtered.map((px) => (
              <motion.div
                key={px.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedReport(px)}
                className="bg-white p-5 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer group hover:border-brand-primary/20"
              >
                <div className="w-14 h-14 rounded-2xl bg-gray-50 flex flex-col items-center justify-center shadow-inner shrink-0 group-hover:bg-brand-primary transition-colors">
                  <span className="text-[9px] font-[500] text-gray-400 uppercase leading-none group-hover:text-white/60 mb-1">
                    {px._rawDate?.toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-xl font-[500] text-gray-900 group-hover:text-white leading-none">
                    {px._rawDate?.getDate().toString().padStart(2, '0')}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-[500] text-gray-900 text-[15px] truncate">{px.diagnosis}</h4>
                    <span className="text-[8px] font-[500] text-brand-primary uppercase px-1.5 py-0.5 bg-blue-50 rounded-md shrink-0">Verified</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-400 font-bold text-[10px] uppercase">
                    <span className="flex items-center gap-1 leading-none"><User size={10} /> {px.doctor}</span>
                    <span className="flex items-center gap-1 leading-none">• {px.medicines.length} Meds</span>
                  </div>
                </div>

                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover:text-brand-primary transition-colors">
                  <ChevronRight size={20} />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-3xl bg-gray-50 flex items-center justify-center text-gray-200 mb-4">
              <FileText size={32} />
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase">No Clinical Records Found</p>
          </div>
        )}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Prescriptions;
