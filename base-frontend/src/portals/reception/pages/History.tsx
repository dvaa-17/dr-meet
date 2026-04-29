import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
   Search,
   Calendar,
   ArrowLeft,
   Download,
   Clock,
   User,
   RefreshCcw,
   X
} from 'lucide-react';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const AppointmentHistory: React.FC = () => {
   const navigate = useNavigate();
   const [searchTerm, setSearchTerm] = useState('');
   const [activeFilter, setActiveFilter] = useState('All');
   const [isLoading, setIsLoading] = useState(false);
    const [appointments, setAppointments] = useState<any[]>(() => {
       try {
          const saved = sessionStorage.getItem('reception_history_cache');
          return saved ? JSON.parse(saved) : [];
       } catch {
          return [];
       }
    });

   const toISTDateString = (value: string | Date | null | undefined) => {
      if (!value) return '';

      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
         return value;
      }

      const date = value instanceof Date ? value : new Date(value);
      if (isNaN(date.getTime())) return '';

      const parts = new Intl.DateTimeFormat('en-CA', {
         timeZone: 'Asia/Kolkata'
      }).formatToParts(date);

      const year = parts.find(part => part.type === 'year')?.value || '';
      const month = (parts.find(part => part.type === 'month')?.value || '').padStart(2, '0');
      const day = (parts.find(part => part.type === 'day')?.value || '').padStart(2, '0');

      return `${year}-${month}-${day}`;
   };

   const formatHistoryDate = (value: string | null | undefined) => {
      if (!value) return { month: '--', day: '--' };

      const date = new Date(value);
      if (isNaN(date.getTime())) return { month: '--', day: '--' };

      return {
         month: date.toLocaleDateString('en-US', { month: 'short' }),
         day: String(date.getDate()).padStart(2, '0')
      };
   };

   const [dateRange, setDateRange] = useState({
      from: new Date().toISOString().split('T')[0],
      to: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
   });



   const fetchHistory = async () => {
      setIsLoading(true);
      try {
         const data = await api.getAppointments({
            from: dateRange.from,
            to: dateRange.to,
            limit: 5000
         });

         const appointmentsData = data.appointments || [];
         const mapped = appointmentsData.map((appt: any) => {
            const rawDate = appt.appointment_date || appt.date;
            const formattedDate = toISTDateString(rawDate);
            const dateParts = formatHistoryDate(formattedDate);

            return {
               id: appt.id != null ? String(appt.id) : `${appt.patient_id ?? 'unknown'}-${rawDate || 'date'}`,
               patient: appt.patient_name || appt.patient || 'Medical Case',
               pid: `PID-${appt.patient_id}`,
               doctor: appt.doctor_name || 'Specialist',
               date: formattedDate,
               month: dateParts.month,
               day: dateParts.day,
               time: appt.appointment_timings || appt.timing || '10:00 AM',
               status: appt.status || 'Completed',
               type: (appt.previous_visits > 0 || appt.visit_type?.includes('Follow')) ? 'Follow-up' : 'Consultation'
            };
         });

         setAppointments(mapped);
         sessionStorage.setItem('reception_history_cache', JSON.stringify(mapped));
      } catch (err) {
         console.error('Fetch history error:', err);
      } finally {
         setIsLoading(false);
      }
   };

    const handleRefresh = async () => {
       if (isLoading) return;
       const loadingToast = toast.loading('Synchronizing Archive...');
       try {
          await fetchHistory();
          toast.success('Archive Synchronized', { id: 'refresh-success' });
       } catch (error) {
          toast.error('Sync Failed');
       } finally {
          toast.dismiss(loadingToast);
       }
    };

    useEffect(() => {
       fetchHistory();
    }, [dateRange.from, dateRange.to]);

   const handleExport = () => {
      const headers = ['SESSION ID', 'PATIENT NAME', 'PID', 'DOCTOR', 'DATE', 'TIME', 'STATUS', 'VISIT TYPE'];
      const rows = filteredHistory.map(item => `
         <tr>
            <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center; font-size: 11px;">${item.id}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">${item.patient}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; color: #64748b;">${item.pid}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: 500;">${item.doctor}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; color: #0f172a;">${item.date}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0;">${item.time}</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">
               <span style="color: ${item.status === 'Completed' ? '#10b981' : item.status === 'Cancelled' ? '#f43f5e' : '#f59e0b'}">${item.status}</span>
            </td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-style: italic; color: #2563eb;">${item.type}</td>
         </tr>`).join('');

      const htmlContent = `
         <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
         <head>
            <!--[if gte gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Medical History</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
            <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
         </head>
         <body style="font-family: Arial, sans-serif;">
            <div style="background: #2563eb; color: white; padding: 20px; text-align: center; margin-bottom: 20px;">
               <h1 style="margin: 0; font-size: 18px;">DR. MEET'S CLINIC - MEDICAL ARCHIVE</h1>
               <p style="margin: 5px 0 0; font-size: 10px; opacity: 0.8;">Report Generated: ${new Date().toLocaleString()}</p>
            </div>
            <table border="1" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
               <thead>
                  <tr style="background-color: #f8fafc;">
                     ${headers.map(h => `<th style="padding: 12px; background: #f1f5f9; color: #475569; font-size: 10px; border: 1px solid #cbd5e1;">${h}</th>`).join('')}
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
      link.download = `Medical_Archive_${new Date().toISOString().split('T')[0]}.xls`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
   };

   const FILTERS = ['All', 'Completed', 'No Show', 'Cancelled'];

   const filteredHistory = appointments.filter(item => {
      const q = (searchTerm || '').toLowerCase().trim();
      const matchFilter = activeFilter === 'All' || item.status === activeFilter;
      const matchDate = !item.date || (item.date >= dateRange.from && item.date <= dateRange.to);

      const patient = (item.patient || '').toLowerCase();
      const pid = (item.pid || '').toLowerCase();
      const doctor = (item.doctor || '').toLowerCase();

      const matchSearch = !q || patient.includes(q) || pid.includes(q) || doctor.includes(q);

      return matchFilter && matchDate && matchSearch;
   });

   const getStatusStyle = (status: string) => {
      switch (status) {
         case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
         case 'No Show': return 'bg-amber-50 text-amber-600 border-amber-100';
         case 'Cancelled': return 'bg-rose-50 text-rose-600 border-rose-100';
         default: return 'bg-gray-50 text-gray-500 border-gray-100';
      }
   };

   return (
      <div className="space-y-8 pb-20 relative">
         {/* Top Header */}
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-2">
            <div className="flex items-center gap-5">
               <button
                  onClick={() => navigate('/reception')}
                  className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary hover:border-brand-primary/20 hover:shadow-lg transition-all"
               >
                  <ArrowLeft size={18} />
               </button>
               <div>
                  <h1 className="text-2xl font-semibold text-gray-900 leading-tight">Appointment History</h1>
                  <p className="text-[10px] text-gray-400 font-[500] uppercase mt-1 ">Archive of all past clinical visits</p>
               </div>
            </div>

            <div className="flex items-center gap-3">
                <button
                   onClick={handleRefresh}
                   disabled={isLoading}
                   className={`p-4 bg-white border border-gray-100 text-gray-400 rounded-2xl hover:text-brand-primary transition-all shadow-sm ${isLoading ? 'animate-spin' : ''} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                   title="Refresh History"
                >
                   <RefreshCcw size={18} />
                </button>
               <button
                  onClick={handleExport}
                  className="px-6 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-[500] uppercase hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-2"
               >
                  <Download size={14} /> Export Archive
               </button>
            </div>
         </div>

         {/* Filters, Dates & Search */}
         <div className="flex flex-col gap-6 px-2 relative z-10">
            <div className="flex flex-wrap items-center gap-4">
               {/* Status Filter */}
               <div className="bg-gray-50/50 p-1 rounded-2xl border border-gray-100 inline-flex gap-1 overflow-x-auto no-scrollbar">
                  {FILTERS.map((filter) => (
                     <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-[500] uppercase transition-all whitespace-nowrap ${activeFilter === filter
                           ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50'
                           : 'text-gray-400 hover:text-gray-600'
                           }`}
                     >
                        {filter}
                     </button>
                  ))}
               </div>

               {/* Date Range Selection */}
               <div className="flex items-center gap-3 bg-white border border-gray-100 p-1.5 rounded-[1.5rem] shadow-sm">
                  <div className="flex items-center gap-3 px-3">
                     <Calendar size={14} className="text-brand-primary/40" />
                     <div className="flex flex-col">
                        <span className="text-[7px] font-[500] text-gray-400 uppercase leading-none mb-1">From</span>
                        <input
                           type="date"
                           value={dateRange.from}
                           onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                           className="text-[11px] font-semibold text-gray-700 bg-transparent outline-none focus:text-brand-primary transition-all"
                        />
                     </div>
                  </div>
                  <div className="h-8 w-px bg-gray-100" />
                  <div className="flex items-center gap-3 px-3">
                     <div className="flex flex-col">
                        <span className="text-[7px] font-[500] text-gray-400 uppercase leading-none mb-1">To Date</span>
                        <input
                           type="date"
                           value={dateRange.to}
                           min={dateRange.from}
                           onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                           className="text-[11px] font-semibold text-gray-700 bg-transparent outline-none focus:text-brand-primary transition-all"
                        />
                     </div>
                  </div>
               </div>
            </div>

            <div className="flex justify-start">
               {/* LIVE Functional Search Filter */}
               <div className="w-full max-w-md relative group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3 pointer-events-none">
                     <Search className="text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  </div>
                  <input
                     type="text"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     placeholder="Search Patient Name or PID..."
                     className="w-full h-14 bg-white border border-gray-100 pl-16 pr-12 rounded-[1.5rem] text-sm text-slate-900 font-semibold placeholder:text-gray-300 caret-brand-primary outline-none focus:border-brand-primary/40 focus:ring-4 focus:ring-brand-primary/5 transition-all shadow-sm"
                  />
                  {searchTerm && (
                     <button
                        onClick={() => setSearchTerm('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
                     >
                        <X size={14} />
                     </button>
                  )}
               </div>
            </div>
         </div>

         {/* History List */}
         <div className="space-y-3 px-2">
            {filteredHistory.map((item) => (
               <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={item.id}
                  className="bg-white border border-gray-100 p-6 rounded-[2.5rem] hover:border-brand-primary/10 hover:shadow-xl hover:shadow-gray-100/50 transition-all group flex flex-wrap md:flex-nowrap items-center gap-4 md:gap-8 relative overflow-hidden"
               >
                  {/* Status Flag */}
                  <div className={`absolute bottom-0 right-[45%] px-2 py-1 rounded-t-2xl text-[8px] font-[500] uppercase border-x border-b pb-0 shadow-sm z-10 ${getStatusStyle(item.status)}`}>
                     {item.status}
                  </div>

                  <button
                     onClick={() => navigate(`/reception/patient/${item.pid}`)}
                     className="absolute inset-0 z-0 opacity-0"
                     aria-label="View Patient Profile"
                  />
                  {/* Date & Patient */}
                  <div className="flex items-center gap-4 min-w-[240px]">
                     <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center flex-shrink-0">
                        <p className="text-[10px] font-[500] text-gray-400 uppercase leading-none mb-1">
                           {item.month}
                        </p>
                        <p className="text-sm font-[500] text-gray-900 leading-none">
                           {item.day}
                        </p>
                     </div>
                     <div>
                        <h3 className="text-sm font-semibold text-gray-900">{item.patient}</h3>
                        <p className="text-[10px] text-gray-400 font-[500] mt-0.5  uppercase">{item.pid} • {item.type}</p>
                     </div>

                  </div>

                  {/* Doctor & Time */}
                  <div className="flex-1 grid grid-cols-2 gap-4 md:gap-8">
                     <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
                           <User size={14} />
                        </div>
                        <div>
                           <p className="text-xs font-semibold text-gray-700">{item.doctor}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                           <Clock size={14} />
                        </div>
                        <div>
                           <p className="text-xs font-semibold text-gray-700">{item.time}</p>
                        </div>
                     </div>
                  </div>



               </motion.div>
            ))}

            {!isLoading && filteredHistory.length === 0 && (
               <div className="py-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300 border-2 border-dashed border-gray-100">
                     <Calendar size={40} />
                  </div>
                  <p className="text-sm font-medium text-gray-400">No matching historical records found</p>
               </div>
            )}
         </div>
      </div>
   );
};

export default AppointmentHistory;
