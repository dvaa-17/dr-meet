import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FileText,
    Search,
    ArrowLeft,
    Download,
    Clock,
    Activity,
    Heart,
    Thermometer,
    Droplets,
    Weight,
    Ruler,
    CheckCircle2,
    FileSearch,
    ChevronRight,
    User,
    Phone,
    History as HistoryIcon
} from 'lucide-react';
import { api } from '../../../shared/lib/api';
import FullPageLoader from '../../../shared/components/FullPageLoader';

const PatientRecords: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
    const [treatmentTimeline, setTreatmentTimeline] = useState<any[]>([]);
    const [patientInfo, setPatientInfo] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSection, setActiveSection] = useState<'records' | 'timeline'>('records');

    useEffect(() => {
        const fetchRecords = async () => {
            if (!id) return;
            setIsLoading(true);
            try {
                const cleanId = id.replace('PID-', '');
                const data = await api.getPatientDetails(cleanId);

                setPatientInfo({
                    name: data.name,
                    phone: data.phone,
                    age: data.age,
                    sex: data.sex,
                    dob: data.dob,
                    email: data.email,
                    blood_group: data.medical_status?.blood_group || 'N/A',
                    emergency_contact_person: data.emergency_contact_person,
                    emergency_contact_number: data.emergency_contact_number,
                });

                // Medical records from medical_status table
                const records = (data.medical_records || []).map((r: any, idx: number) => ({
                    id: r.id || idx,
                    date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
                    time: r.created_at ? new Date(r.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '',
                    month: r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB', { month: 'short' }) : '---',
                    day: r.created_at ? new Date(r.created_at).getDate() : '--',
                    temperature: r.temperature,
                    heart_rate: r.heart_rate || r.heart_beat,
                    bp: r.bp,
                    oxygen_saturation: r.oxygen_saturation,
                    body_weight: r.body_weight,
                    height: r.height,
                    blood_group: r.blood_group,
                    glucose_level: r.glucose_level,
                    blood_count: r.blood_count,
                    blood_status: r.blood_status,
                    hair_condition: r.hair_condition,
                    hair_color: r.hair_color,
                    pattern_stage: r.pattern_stage,
                }));
                setMedicalRecords(records);

                // Treatment timeline from appointments table
                const timeline = (data.history || []).map((h: any) => ({
                    id: h.id,
                    date: h.date ? new Date(h.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
                    month: h.date ? new Date(h.date).toLocaleDateString('en-GB', { month: 'short' }) : '---',
                    day: h.date ? new Date(h.date).getDate() : '--',
                    time: h.time || 'N/A',
                    doctor: h.doctor || 'Medical Specialist',
                    specialization: h.specialization || 'General Consultation',
                    payment_amount: h.payment_amount,
                    payment_mode: h.payment_mode,
                }));
                setTreatmentTimeline(timeline);
            } catch (err) {
                console.error('Fetch records error:', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRecords();
    }, [id]);

    const filteredMedicalRecords = medicalRecords.filter(r => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return r.date?.toLowerCase().includes(q) || r.blood_group?.toLowerCase().includes(q);
    });

    const filteredTimeline = treatmentTimeline.filter(t => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return t.doctor?.toLowerCase().includes(q) || t.specialization?.toLowerCase().includes(q) || t.date?.toLowerCase().includes(q);
    });

    const handleExport = () => {
        const headers = activeSection === 'records'
            ? ['DATE', 'TEMP', 'HEART RATE', 'BP', 'SPO2', 'WEIGHT', 'HEIGHT', 'BLOOD GROUP']
            : ['DATE', 'TIME', 'DOCTOR', 'SPECIALIZATION', 'PAYMENT'];

        const rows = activeSection === 'records'
            ? filteredMedicalRecords.map(r => `
                <tr>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.date}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.temperature || '-'}°F</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.heart_rate || '-'} bpm</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.bp || '-'}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.oxygen_saturation || '-'}%</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.body_weight || '-'} kg</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.height || '-'} cm</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${r.blood_group || '-'}</td>
                </tr>`).join('')
            : filteredTimeline.map(t => `
                <tr>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${t.date}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${t.time}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: medium;">${t.doctor}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">${t.specialization}</td>
                    <td style="padding: 10px; border: 1px solid #e2e8f0;">₹${t.payment_amount || '0'}</td>
                </tr>`).join('');

        const htmlContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Medical Portfolio</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
                <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
            </head>
            <body style="font-family: Arial, sans-serif;">
                <div style="background: #2563eb; color: white; padding: 20px; text-align: center; margin-bottom: 20px;">
                    <h1 style="margin: 0; font-size: 18px;">DR. MEET'S CLINIC - ${activeSection === 'records' ? 'MEDICAL RECORDS' : 'TREATMENT TIMELINE'}</h1>
                    <p style="margin: 5px 0 0; font-size: 10px; opacity: 0.8; text-transform: uppercase;">PATIENT: ${patientInfo?.name} | PID: ${id}</p>
                </div>
                <table border="1" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <thead>
                        <tr style="background-color: #f8fafc;">
                            ${headers.map(h => `<th style="padding: 12px; background: #f1f5f9; color: #475569; font-size: 10px; border: 1px solid #cbd5e1; text-transform: uppercase;">${h}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </body>
            </html>`;

        const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${activeSection === 'records' ? 'MedicalRecords' : 'Timeline'}_${id}_${new Date().toISOString().split('T')[0]}.xls`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    interface VitalBadgeProps {
        icon: React.FC<any>;
        label: string;
        value: string | number;
        unit: string;
        color: string;
    }

    const VitalBadge = ({ icon: Icon, label, value, unit, color }: VitalBadgeProps) => (
        <div className="flex flex-col justify-between p-4 bg-[#f8f9fa] rounded-2xl border border-transparent hover:border-gray-100 transition-all h-[100px] group shadow-sm">
            <p className="text-[8px] text-gray-400 font-medium uppercase  leading-none mb-1">{label}</p>
            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-xl font-medium text-gray-900 tabular-nums truncate">{value || '--'}</span>
                    <span className="text-[9px] text-gray-300 font-medium uppercase ">{unit}</span>
                </div>
                <div className={`w-8 h-8 rounded-xl bg-white border border-gray-100 flex items-center justify-center shrink-0 ${color} shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon size={16} strokeWidth={2.5} />
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-12 pb-20 relative max-w-[1240px] mx-auto pt-6">
            <FullPageLoader isLoading={isLoading} />

            {/* Header Identity */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 shrink-0">
                <div className="space-y-6 min-w-0">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-4 text-[#64748b] hover:text-[#0f172a] transition-all group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#f1f5f9] flex items-center justify-center group-hover:shadow-sm transition-all">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="text-[13px] font-medium">Return to Profile</span>
                    </button>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="px-5 py-2 bg-[#f1f5f9] text-[#64748b] text-[10px] font-medium uppercase  rounded-xl">Medical Archive</span>
                            <span className="text-[11px] font-medium text-[#cbd5e1] uppercase  leading-none">PID-{id?.replace('PID-', '')}</span>
                        </div>
                        <h1 className="text-4xl font-medium text-gray-900 ">{patientInfo?.name}</h1>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full xl:w-auto">
                    <div className="flex items-center bg-gray-100/50 border border-gray-100 rounded-2xl p-1.5 shadow-sm h-14">
                        <button
                            onClick={() => setActiveSection('records')}
                            className={`px-6 h-full rounded-xl text-[10px] font-medium uppercase  transition-all flex items-center justify-center gap-2 ${activeSection === 'records' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-900'
                                }`}
                        >
                            <FileText size={14} className={activeSection === 'records' ? 'text-brand-primary' : ''} />
                            Vitals Archive
                        </button>
                        <button
                            onClick={() => setActiveSection('timeline')}
                            className={`px-6 h-full rounded-xl text-[10px] font-medium uppercase  transition-all flex items-center justify-center gap-2 ${activeSection === 'timeline' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-900'
                                }`}
                        >
                            <HistoryIcon size={14} className={activeSection === 'timeline' ? 'text-brand-primary' : ''} />
                            Treatment History
                        </button>
                    </div>
                    <button
                        onClick={handleExport}
                        className="flex items-center justify-center gap-3 px-8 h-14 bg-gray-900 text-white rounded-2xl text-[10px] font-medium uppercase  hover:bg-brand-primary transition-all shadow-lg active:scale-95 w-full sm:w-auto"
                    >
                        <Download size={16} />
                        Export Data
                    </button>
                </div>
            </div>

            {/* Persistence & Control Bar pulse */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-8">
                    <div className="bg-white border border-gray-100 rounded-3xl p-4 sm:p-5 flex flex-wrap gap-x-10 gap-y-3 items-center shadow-sm">
                        <div className="space-y-1">
                            <p className="text-[7.5px] text-gray-400 font-medium uppercase  flex items-center gap-1.5">
                                <User size={9} className="text-blue-500" /> Demographic
                            </p>
                            <p className="text-[13px] font-medium text-gray-900 leading-none">{patientInfo?.age || 'N/A'} Y • {patientInfo?.sex || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[7.5px] text-gray-400 font-medium uppercase  flex items-center gap-1.5">
                                <Phone size={9} className="text-emerald-500" /> Contact
                            </p>
                            <p className="text-[13px] font-medium text-gray-900 leading-none">{patientInfo?.phone}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[7.5px] text-gray-400 font-medium uppercase  flex items-center gap-1.5">
                                <Activity size={9} className="text-rose-500" /> Blood Group
                            </p>
                            <p className="text-[13px] font-medium text-rose-600 leading-none">{patientInfo?.blood_group}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[7.5px] text-gray-400 font-medium uppercase  flex items-center gap-1.5">
                                <CheckCircle2 size={9} className="text-blue-500" /> Emergency
                            </p>
                            <p className="text-[13px] font-medium text-gray-900 leading-none">{patientInfo?.emergency_contact_number || 'N/A'}</p>
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-4 h-full">
                    <div className="relative group h-full flex items-center">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={14} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="SEARCH IN PRIMARY ARCHIVE..."
                            className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 focus:border-brand-primary rounded-3xl text-[9px] font-medium uppercase  outline-none transition-all shadow-sm placeholder:text-gray-300 min-h-[64px]"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Interface */}
            <div>
                {activeSection === 'records' ? (
                    /* MEDICAL RECORDS GRID */
                    filteredMedicalRecords.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-32 opacity-30 text-center">
                            <FileSearch size={64} className="mb-6 text-gray-200" />
                            <p className="text-xs font-medium text-gray-400 uppercase ">Primary Archive Empty</p>
                        </div>
                    ) : (
                        <div className="space-y-10">
                            {filteredMedicalRecords.map((record, i) => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={record.id}
                                    className="bg-white border border-gray-100 rounded-[3.5rem] p-10 sm:p-12 hover:shadow-2xl hover:shadow-gray-100/50 transition-all relative overflow-hidden group/card"
                                >
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/[0.02] rounded-full -mr-32 -mt-32 blur-3xl group-hover/card:bg-brand-primary/[0.04] transition-colors" />

                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10 relative z-10">
                                        <div className="flex items-center gap-6">
                                            <div className="flex flex-col items-center justify-center w-16 h-16 bg-gray-50 rounded-2xl border border-gray-100 group-hover/card:bg-brand-primary/5 transition-colors">
                                                <span className="text-[10px] font-medium text-gray-400 uppercase leading-none mb-1">{record.month}</span>
                                                <span className="text-2xl font-medium text-gray-900 leading-none">{record.day}</span>
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-medium text-gray-900 group-hover/card:text-brand-primary transition-colors">Archival Vitals Record #{record.id}</h4>
                                                <p className="text-[10px] text-gray-400 font-medium uppercase  mt-1 opacity-60">Verified Entry • {record.time}</p>
                                            </div>
                                        </div>
                                        <div className="px-5 py-2.5 bg-emerald-50 border border-emerald-100/30 text-emerald-600 rounded-xl text-[9px] font-medium uppercase  flex items-center gap-2">
                                            <CheckCircle2 size={12} />
                                            Clinical Verified
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-10 border-t border-gray-50/80">
                                        <VitalBadge icon={Thermometer} label="Core Temp" value={record.temperature} unit="°F" color="text-orange-500" />
                                        <VitalBadge icon={Heart} label="Heart beat" value={record.heart_rate} unit="bpm" color="text-rose-500" />
                                        <VitalBadge icon={Activity} label="Blood Pressure" value={record.bp} unit="mmHg" color="text-blue-500" />
                                        <VitalBadge icon={Droplets} label="SPO2" value={record.oxygen_saturation} unit="%" color="text-cyan-500" />
                                        <VitalBadge icon={Weight} label="Body Weight" value={record.body_weight} unit="kg" color="text-emerald-500" />
                                        <VitalBadge icon={Ruler} label="Height (clinical)" value={record.height} unit="cm" color="bg-indigo-50 text-indigo-500" />
                                        <VitalBadge icon={Droplets} label="Blood (Group)" value={record.blood_group} unit="" color="text-rose-600" />
                                        <VitalBadge icon={Activity} label="Glucose Level" value={record.glucose_level} unit="mg/dl" color="text-amber-500" />
                                    </div>

                                    {(record.hair_condition || record.hair_color || record.pattern_stage) && (
                                        <div className="mt-8 pt-8 border-t border-gray-50/50 grid grid-cols-1 sm:grid-cols-3 gap-6">
                                            {record.hair_condition && (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-[8px] text-gray-400 font-medium uppercase ">Hair Texture</p>
                                                        <p className="text-xs font-medium text-gray-700 truncate">{record.hair_condition}</p>
                                                    </div>
                                                </div>
                                            )}
                                            {record.hair_color && (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-[8px] text-gray-400 font-medium uppercase ">Pigmentation</p>
                                                        <p className="text-xs font-medium text-gray-700 truncate">{record.hair_color}</p>
                                                    </div>
                                                </div>
                                            )}
                                            {record.pattern_stage && (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-[8px] text-gray-400 font-medium uppercase ">Pattern State</p>
                                                        <p className="text-xs font-medium text-gray-700 truncate">{record.pattern_stage}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    )
                ) : (
                    /* TREATMENT TIMELINE OVERHAUL */
                    filteredTimeline.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-32 opacity-30 text-center">
                            <HistoryIcon size={64} className="mb-6 text-gray-200" />
                            <p className="text-xs font-medium text-gray-400 uppercase ">No Treatment Sessions Found</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredTimeline.map((visit, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    key={visit.id}
                                    className="bg-white border border-gray-100 rounded-[2.5rem] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 hover:border-brand-primary/30 hover:shadow-xl transition-all group/visit cursor-pointer"
                                >
                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col items-center justify-center w-16 h-16 bg-gray-50 rounded-2xl border border-gray-100 group-hover/visit:bg-brand-primary/5 transition-colors shrink-0">
                                            <span className="text-[10px] font-medium text-gray-400 uppercase leading-none mb-1">{visit.month}</span>
                                            <span className="text-2xl font-medium text-gray-900 leading-none">{visit.day}</span>
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-lg font-medium text-gray-900 group-hover/visit:text-brand-primary transition-colors">{visit.doctor}</h4>
                                            <p className="text-[10px] text-gray-400 font-medium uppercase  mt-1 opacity-60 truncate">{visit.specialization}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-10 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-6 sm:pt-0 border-gray-50">
                                        <div className="flex items-center gap-4">
                                            <div className="space-y-1">
                                                <p className="text-[8px] text-gray-400 font-medium uppercase  text-right">SESSION TIME</p>
                                                <div className="flex items-center gap-2">
                                                    <Clock size={12} className="text-brand-primary opacity-50" />
                                                    <span className="text-[11px] font-medium text-gray-600">{visit.time}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[8px] text-gray-400 font-medium uppercase  text-right">FEE STATUS</p>
                                            <div className="px-5 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-medium  border border-emerald-100/20 tabular-nums">
                                                ₹{visit.payment_amount || '0'}
                                            </div>
                                        </div>
                                        <div className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center opacity-0 group-hover/visit:opacity-100 transition-all shadow-lg active:scale-95 translate-x-4 group-hover/visit:translate-x-0">
                                            <ChevronRight size={20} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default PatientRecords;
