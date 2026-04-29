import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
   ArrowLeft,
   Clock,
   Coffee,
   Activity,
   Search,
   UserCheck,
   UserMinus
} from 'lucide-react';
import { api } from '../../../shared/lib/api';

const StaffAvailability: React.FC = () => {
   const navigate = useNavigate();
   const [activeTab, setActiveTab] = useState<'Doctors' | 'Pre-Examiners'>('Doctors');
   const [searchQuery, setSearchQuery] = useState('');
   const [staffData, setStaffData] = useState<any>({ Doctors: [], 'Pre-Examiners': [] });
   const [isLoading, setIsLoading] = useState(true);

   React.useEffect(() => {
      const fetchStaff = async () => {
         try {
            const data = await api.getStaff();
            const mapped = {
               Doctors: (data.Doctors || []).map((d: any) => ({
                  ...d,
                  avatar: (d.name || 'D').split(' ').map((n: string) => n[0]).join('').toUpperCase()
               })),
               'Pre-Examiners': (data['Pre-Examiners'] || []).map((p: any) => ({
                  ...p,
                  avatar: (p.name || 'P').split(' ').map((n: string) => n[0]).join('').toUpperCase()
               }))
            };
            setStaffData(mapped);
         } catch (error) {
            console.error('Failed to fetch staff:', error);
         } finally {
            setIsLoading(false);
         }
      };

      fetchStaff();
      const pollInterval = setInterval(fetchStaff, 3000); // High-frequency poll (3s) for real-time status sync

      return () => clearInterval(pollInterval);
   }, []);

   const filteredStaff = staffData[activeTab].filter((staff: any) =>
      staff.name.toLowerCase().includes(searchQuery.toLowerCase())
   );

   const getStatusStyles = (status: string) => {
      switch (status) {
         case 'Available': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
         case 'On Break': return 'bg-amber-50 text-amber-600 border-amber-100';
         case 'In Session': return 'bg-blue-50 text-blue-600 border-blue-100';
         case 'Busy': return 'bg-rose-50 text-rose-600 border-rose-100';
         default: return 'bg-gray-50 text-gray-500 border-gray-100';
      }
   };

   const getStatusIcon = (status: string) => {
      switch (status) {
         case 'Available': return <UserCheck size={14} />;
         case 'On Break': return <Coffee size={14} />;
         case 'In Session': return <Activity size={14} />;
         case 'Busy': return <UserMinus size={14} />;
         default: return <Clock size={14} />;
      }
   };

   const formatLastSeen = (timestamp: string | null) => {
      if (!timestamp) return 'Offline';
      const lastSeenDate = new Date(timestamp);
      const today = new Date();
      
      const isToday = lastSeenDate.getDate() === today.getDate() &&
                     lastSeenDate.getMonth() === today.getMonth() &&
                     lastSeenDate.getFullYear() === today.getFullYear();

      const timeStr = lastSeenDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      
      return isToday ? timeStr : `${lastSeenDate.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${timeStr}`;
   };

   return (
      <div className="max-w-5xl mx-auto space-y-8 pb-20">
         {/* Top Header - Title Line */}
         <div className="flex items-center gap-5 px-2">
            <button
               onClick={() => navigate('/reception')}
               className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary hover:border-brand-primary/20 hover:shadow-lg transition-all shadow-sm"
            >
               <ArrowLeft size={18} />
            </button>
            <div>
               <h1 className="text-2xl font-semibold text-gray-900 leading-tight">Staff Availability</h1>
               <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 ">Real-time status monitoring</p>
            </div>
         </div>

         {/* Search & Tabs Line */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
            <div className="bg-gray-50/50 p-1 rounded-2xl border border-gray-100 inline-flex gap-1">
               {(['Doctors', 'Pre-Examiners'] as const).map((tab) => (
                  <button
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase transition-all ${activeTab === tab
                        ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50'
                        : 'text-gray-400 hover:text-gray-600'
                        }`}
                  >
                     {tab}
                  </button>
               ))}
            </div>

            <div className="relative group flex-1 md:max-w-xs">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary transition-all" size={16} />
               <input
                  type="text"
                  placeholder="Filter by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-100 py-3 pl-11 pr-4 rounded-xl text-sm outline-none focus:border-brand-primary/30 transition-all shadow-sm font-medium"
               />
            </div>
         </div>

         {/* Staff List (List Card Format) */}
         <AnimatePresence mode="wait">
            <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               className="space-y-3 px-2"
            >
               {isLoading ? (
                  <div className="py-20 text-center space-y-4">
                     <Activity className="animate-pulse mx-auto text-brand-primary/20" size={40} />
                     <p className="text-[10px] uppercase  text-gray-400 font-bold">Synchronizing Staff Availability...</p>
                  </div>
               ) : (
                  filteredStaff.map((staff: any) => (
                     <div
                        key={staff.id}
                        className="bg-white border border-gray-100 p-4 rounded-3xl hover:border-brand-primary/10 hover:shadow-xl hover:shadow-gray-100/50 transition-all group flex flex-wrap md:flex-nowrap items-center gap-4 md:gap-8"
                     >
                        {/* Avatar & Basic Info */}
                        <div className="flex items-center gap-4 min-w-[200px]">
                           <div className="relative flex-shrink-0">
                              <div className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center font-bold text-sm">
                                 {staff.avatar}
                              </div>
                              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-lg border-2 border-white flex items-center justify-center text-white ${staff.status === 'Available' ? 'bg-emerald-500' :
                                 staff.status === 'On Break' ? 'bg-amber-400' :
                                    staff.status === 'In Session' ? 'bg-blue-500' : 'bg-rose-500'
                                 }`}>
                                 {getStatusIcon(staff.status)}
                              </div>
                           </div>
                           <div>
                              <h3 className="text-sm font-semibold text-gray-900">{staff.name}</h3>
                              <p className="text-[9px] text-brand-primary uppercase font-bold mt-0.5">{staff.specialty}</p>
                           </div>
                        </div>

                        {/* Status Badge */}
                        <div className="w-24 md:flex justify-center hidden">
                           <div className={`px-2.5 py-1 rounded-lg text-[8px] font-bold uppercase border ${getStatusStyles(staff.status)}`}>
                              {staff.status}
                           </div>
                        </div>

                        {/* Details (Location/Last Seen) */}
                        <div className="flex-1 grid grid-cols-2 gap-4 md:gap-8 min-w-[200px]">
                           <div className="flex flex-col">
                              <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Location</p>
                              <p className="text-xs font-semibold text-gray-700">{staff.room}</p>
                           </div>
                           <div className="flex flex-col">
                              <p className="text-[8px] font-bold text-gray-400 uppercase mb-0.5">Last Seen</p>
                              <p className="text-xs font-semibold text-gray-700">{formatLastSeen(staff.lastSeen)}</p>
                           </div>
                        </div>

                     </div>
                  ))
               )}
            </motion.div>
         </AnimatePresence>

         {filteredStaff.length === 0 && (
            <div className="py-20 text-center space-y-4">
               <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
                  <Activity size={40} />
               </div>
               <p className="text-sm font-medium text-gray-400">No staff members found matching "{searchQuery}"</p>
            </div>
         )}
      </div>
   );
};

export default StaffAvailability;
