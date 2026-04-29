import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Calendar,
    Search,
    ArrowLeft,
    Stethoscope,
    ChevronRight,
    Download,
    QrCode,
    CheckCircle2,
    Activity
} from 'lucide-react';

import toast from 'react-hot-toast';
import { api } from '../../../shared/lib/api';
import FullPageLoader from '../../../shared/components/FullPageLoader';

const AllAppointments: React.FC = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [sortBy] = useState<'time' | 'doctor' | 'patient'>('time');
    const [activeQR, setActiveQR] = useState<any>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [checkedInPatient, setCheckedInPatient] = useState<any>(null);

    const handleMarkArrived = async (appt: any) => {
        try {
            await api.updateAppointmentStatus(appt.id, 'checked_in');
            setAppointments(prev => prev.map(a =>
                a.id === appt.id ? { ...a, status: 'Checked-In' } : a
            ));

            // Visual feedback: Premium toast for clinical verification
            toast.success(`${appt.patient} has been checked in successfully!`, {
                style: {
                    borderRadius: '1.5rem',
                    background: '#F0FDF4',
                    color: '#166534',
                    border: '1px solid #BBF7D0',
                    fontSize: '12px',
                    fontWeight: '600'
                },
                iconTheme: {
                    primary: '#22C55E',
                    secondary: '#FFFFFF',
                },
            });

            setActiveQR(null);
            setCheckedInPatient(appt);
            setShowSuccessModal(true);
        } catch (err) {
            console.error('Check-in pulse failed:', err);
            toast.error("Failed to complete check-in. Please try again.");
        }
    };

    useEffect(() => {
        // Initial authorized archival retrieval
        fetchAppointments();

        // Authorized real-time synchronization pulse (3 seconds) to match reception dashboard
        const pulseInterval = setInterval(() => fetchAppointments(true), 3000);

        return () => clearInterval(pulseInterval);
    }, [selectedDate]);

    const fetchAppointments = async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            // Pulse optimized backend clinical synchronization for the selected date
            const response = await api.getAppointments({ date: selectedDate, limit: 100 });
            const filtered = response.appointments;

            const mapped = filtered.map((appt: any) => ({
                ...appt,
                time: appt.appointment_timings ? appt.appointment_timings.split(' ')[0] : '10:00',
                ampm: (appt.appointment_timings && appt.appointment_timings.toLowerCase().includes('pm')) ? 'PM' : 'AM',
                patient: appt.patient_name || 'Medical Case',
                doctor: appt.doctor_name || 'Specialist',
                status: appt.status === 'checked_in' ? 'Checked-In' :
                    appt.status === 'scheduled' ? 'Scheduled' :
                        appt.status.replace('-', ' ').replace('_', ' ').split(' ').map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
                type: appt.previous_visits > 0 ? 'FOLLOW-UP' : 'CONSULTATION'
            }));
            setAppointments(mapped);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            if (!silent) setIsLoading(false);
        }
    };

    const handleExport = () => {
        const headers = ['TIME', 'PATIENT NAME', 'PID', 'DOCTOR', 'STATUS', 'VISIT TYPE'];
        const rows = filteredAppointments.map(item => `
            <tr>
                <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center; font-size: 11px;">${item.time} ${item.ampm}</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">${item.patient}</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0; color: #64748b;">PID-${item.patient_id}</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: 500;">Dr. ${item.doctor}</td>
                <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">
                    <span style="color: ${item.status === 'Checked-In' ? '#2563eb' : '#10b981'}">${item.status}</span>
                </td>
                <td style="padding: 10px; border: 1px solid #e2e8f0; font-style: italic; color: #2563eb; text-transform: uppercase;">${item.type}</td>
            </tr>`).join('');

        const htmlContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Today's Appointments</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
                <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
            </head>
            <body style="font-family: Arial, sans-serif;">
                <div style="background: #000; color: white; padding: 20px; text-align: center; margin-bottom: 20px;">
                    <h1 style="margin: 0; font-size: 18px;">DR. MEET'S CLINIC - DAILY REGISTRY</h1>
                    <p style="margin: 5px 0 0; font-size: 10px; opacity: 0.8; text-transform: uppercase;">Generated: ${new Date().toLocaleDateString()}</p>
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
        link.download = `Clinical_Registry_${new Date().toISOString().split('T')[0]}.xls`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredAppointments = appointments
        .filter(appt =>
            appt.patient.toLowerCase().includes(searchQuery.toLowerCase()) ||
            appt.doctor.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'time') return a.time.localeCompare(b.time);
            if (sortBy === 'doctor') return a.doctor.localeCompare(b.doctor);
            return a.patient.localeCompare(b.patient);
        });

    return (
        <div className="space-y-8 pb-20 relative">
            <FullPageLoader isLoading={isLoading} />

            {/* Header Section pulse */}
            <div className="flex flex-col   justify-between gap-8 px-2">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/reception')}
                        className="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary transition-all shadow-sm group shrink-0"
                    >
                        <ArrowLeft size={22} className="group-hover:-translate-x-1 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 ">
                            {selectedDate === new Date().toISOString().split('T')[0] ? "Today's Schedule" : `Schedule for ${selectedDate.split('-').reverse().join('/')}`}
                        </h1>
                        <p className="text-[10px] text-gray-400 uppercase font-[500]  mt-2">Clinical Pulse • Station Alpha</p>
                    </div>
                </div>

                <div className="flex flex-col flex-wrap gap-4">
                    <div className="relative group flex justify-between">
                        <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary transition-colors" size={20} />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="pl-14 pr-6 py-4 bg-white border border-gray-100/80 focus:border-brand-primary/20 rounded-2xl text-[13px] font-bold outline-none transition-all w-full md:w-[240px] shadow-sm"
                        />
                        <button
                            onClick={handleExport}
                            className="flex items-center justify-center gap-3 h-14 px-8 bg-gray-900 text-white rounded-2xl text-[10px] font-bold uppercase  hover:bg-brand-primary transition-all shadow-xl shadow-gray-200 active:scale-95"
                        >
                            <Download size={16} />
                            Export Data
                        </button>
                    </div>

                    <div className="relative group flex-1 min-w-[300px]">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary transition-colors" size={20} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter Registry by Name..."
                            className="pl-14 pr-6 py-4 bg-white border border-gray-100/80 focus:border-brand-primary/20 rounded-2xl text-[13px] font-bold outline-none transition-all w-full shadow-sm placeholder:text-gray-200"
                        />
                    </div>

                </div>
            </div>

            {/* Registry Summary Telemetry pulse */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2">
                {[
                    { label: 'Today\'s Registry', count: appointments.length, sub: 'Total Patients', color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Checked-In Registry', count: appointments.filter(a => ['Checked-In', 'Pre Exam Completed', 'In Session'].includes(a.status)).length, sub: 'Verified Arrivals', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Pending Sessions', count: appointments.filter(a => a.status === 'Scheduled').length, sub: 'Waiting List', color: 'text-amber-500', bg: 'bg-amber-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-gray-100/80 p-5 rounded-3xl shadow-sm hover:shadow-xl hover:border-brand-primary/10 transition-all group shrink-0">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-[500] text-gray-400 uppercase ">{stat.label}</span>
                            <div className={`w-9 h-9 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                                <Activity size={16} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-gray-900 tabular-nums">{stat.count}</span>
                            <span className="text-[9px] font-bold text-gray-300 uppercase ">{stat.sub}</span>
                        </div>
                    </div>
                ))}
            </div>
            {/* List Content pulse */}
            <div className="space-y-4 px-2">
                {filteredAppointments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 opacity-30 text-center">
                        <Calendar size={64} className="text-gray-200 mb-6" strokeWidth={1.5} />
                        <p className="text-[10px] font-[500] text-gray-400 uppercase ">Registry Synchronization Empty</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredAppointments.map((appt, i) => (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04, duration: 0.4 }}
                                key={appt.id}
                                className="bg-white border border-gray-100/80 rounded-[2.5rem] p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-2xl hover:shadow-gray-100/30 transition-all group/card cursor-pointer"
                                onClick={() => navigate(`/reception/patient/PID-${appt.patient_id}`)}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Time Block pulse */}
                                    <div className="w-[65px] h-16 bg-[#f8f9fa] rounded-[1.5rem] flex flex-col items-center justify-center border border-gray-100 shrink-0">
                                        <span className="text-base font-medium text-gray-900 tabular-nums leading-none ">{appt.time}</span>
                                        <span className="text-[7px] font-medium text-gray-400 mt-1.5 uppercase ">{appt.ampm}</span>
                                    </div>

                                    <div className="min-w-0 space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-base font-semibold text-gray-900 ">{appt.patient}</h4>
                                            {['Checked-In', 'Pre Exam Completed', 'In Session'].includes(appt.status) && (
                                                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 border border-emerald-100/50 rounded-md">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                                    <span className="text-[6px] font-[500] text-emerald-500 uppercase  leading-none">{appt.status}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-1.5 text-gray-400">
                                                <Stethoscope size={11} className="text-brand-primary" />
                                                <span className="text-[11px] font-normal">Dr. {appt.doctor}</span>
                                            </div>
                                            <div className="w-0.5 h-0.5 rounded-full bg-gray-200" />
                                            <span className="text-[8px] font-medium text-brand-primary uppercase ">{appt.type}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-[1.5px] bg-gray-100/50 hidden md:block" />
                                    <div className="flex items-center gap-2">
                                        {appt.status === 'Scheduled' && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveQR(appt);
                                                }}
                                                className="relative flex items-center gap-3 px-6 py-3 bg-gray-900 text-white rounded-xl text-[9px] font-bold uppercase  transition-all hover:bg-brand-primary hover:shadow-xl hover:shadow-brand-primary/25 active:scale-95 group/check"
                                            >
                                                <QrCode size={14} className="group-hover/check:rotate-12 transition-transform" />
                                                Check In
                                            </button>
                                        )}
                                        <button className="w-12 h-12 rounded-full bg-gray-50/50 flex items-center justify-center text-gray-300 hover:bg-gray-100 hover:text-gray-900 transition-all border border-gray-100">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* QR Arrival Modal */}
            <AnimatePresence>
                {activeQR && (
                    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setActiveQR(null)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 30 }}
                            className="relative w-full max-w-[340px] bg-white p-10 rounded-[3.5rem] text-center shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] z-10"
                        >
                            <div className="mb-10 text-center">
                                <h3 className="text-[22px] font-[500] text-slate-900 ">Check-in Terminal</h3>
                                <p className="text-[11px] text-slate-400 mt-2 font-semibold uppercase  leading-relaxed">
                                    Scan to confirm arrival for <br />
                                    <span className="text-slate-900">{activeQR.patient}</span>
                                </p>
                            </div>

                            <div className="relative group p-6 mb-10">
                                <div className="absolute inset-0 border-[3px] border-dashed border-slate-100 rounded-[3rem] group-hover:border-brand-primary/20 transition-colors" />
                                <div className="aspect-square bg-white rounded-[2.5rem] flex items-center justify-center relative shadow-sm border border-slate-100 p-8 overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary/10 animate-[scan_2s_ease-in-out_infinite] z-20" />
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=0&data=${encodeURIComponent(`${window.location.origin}/reception/appointment/${activeQR.id}`)}`}
                                        alt="Arrival QR"
                                        className="w-full h-full object-contain relative z-10 transition-transform group-hover:scale-105 duration-500"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <button
                                    onClick={() => handleMarkArrived(activeQR)}
                                    className="w-full py-5 bg-[#0f172a] text-white rounded-3xl text-[10px] font-[500] uppercase  hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-100 active:scale-95"
                                >
                                    <CheckCircle2 size={16} strokeWidth={3} />
                                    SIMULATE SCAN SUCCESS
                                </button>
                                <button
                                    onClick={() => setActiveQR(null)}
                                    className="w-full py-4 text-[#94a3b8] hover:text-rose-500 font-[500] text-[10px] uppercase  transition-colors"
                                >
                                    CANCEL CHECK-IN
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Check-in Success Pulse Modal */}
            <AnimatePresence>
                {showSuccessModal && checkedInPatient && (
                    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSuccessModal(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-[400px] bg-white rounded-[3.5rem] p-12 text-center shadow-2xl z-10 overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />

                            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-500">
                                <CheckCircle2 size={48} strokeWidth={2.5} className="animate-[bounce_2s_infinite]" />
                            </div>

                            <div className="space-y-3 mb-10">
                                <h3 className="text-2xl font-[500] text-slate-900 leading-tight">Patient Verified</h3>
                                <p className="text-sm text-slate-400 font-medium">Registry updated for clinical progression</p>
                            </div>

                            <div className="bg-slate-50 rounded-[2.5rem] p-8 mb-10 border border-slate-100">
                                <p className="text-[10px] font-[500] text-slate-400 uppercase  mb-2">Authenticated Case</p>
                                <h4 className="text-xl font-bold text-slate-900">{checkedInPatient.patient}</h4>
                                <div className="flex items-center justify-center gap-2 mt-3 text-slate-500">
                                    <Stethoscope size={14} className="text-brand-primary" />
                                    <span className="text-[11px] font-bold uppercase ">Dr. {checkedInPatient.doctor}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className="w-full py-5 bg-slate-900 text-white rounded-3xl text-[10px] font-[500] uppercase  hover:bg-black transition-all shadow-xl active:scale-95"
                            >
                                Confirm & Continue
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AllAppointments;
