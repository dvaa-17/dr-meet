import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
   LayoutDashboard,
   CalendarDays,
   FileText,
   TrendingUp,
   User,
   Bell,
   Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PortalFrame from '../../pre-examiner/components/PortalFrame';

interface LayoutProps {
   children: React.ReactNode;
}

const PatientLayout: React.FC<LayoutProps> = ({ children }) => {
   const location = useLocation();
   const [user, setUser] = React.useState<any>(null);
   const [showNotifications, setShowNotifications] = React.useState(false);

   const notifications = [
      { id: 1, title: 'Clinical Update', body: 'Dr. Sarah Wilson added a new record to your file.', time: '2h ago', icon: FileText, color: 'text-brand-primary', bg: 'bg-blue-50' },
      { id: 2, title: 'Visit Scheduled', body: 'New consultation confirmed for March 12th.', time: '5h ago', icon: CalendarDays, color: 'text-orange-500', bg: 'bg-orange-50' },
      { id: 3, title: 'Health Insight', body: 'Your BMI tracking shows positive progress!', time: '1d ago', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
   ];



   React.useEffect(() => {
      const storedUser = localStorage.getItem('dr_meet_user');
      if (storedUser) setUser(JSON.parse(storedUser));
   }, []);

   const getInitials = (name: string) => {
      if (!name) return 'PT';
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
   };

   const navItems = [
      { name: 'Home', icon: LayoutDashboard, path: '/patient' },
      { name: 'Visits', icon: CalendarDays, path: '/patient/appointments' },
      { name: 'Reports', icon: FileText, path: '/patient/prescriptions' },
      { name: 'Health', icon: TrendingUp, path: '/patient/growth-meter' },
      { name: 'Profile', icon: User, path: '/patient/account' },
   ];

   return (
      <PortalFrame>
         <div className="flex-1 bg-white flex flex-col overflow-hidden relative">

            {/* Minimal App Header */}
            <header className="px-6 py-4 flex items-center justify-between shrink-0 bg-white border-b border-gray-50 z-40">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary font-[500] text-xs">
                     {getInitials(user?.name)}
                  </div>
                  <div>
                     <h4 className="text-[13px] font-[500] text-gray-900 leading-tight">{user?.name || 'Patient'}</h4>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Patient ID: #P-000{user?.id || '...'}</p>
                  </div>
               </div>
               <div className="flex items-center gap-2">

                  <button
                     onClick={() => setShowNotifications(!showNotifications)}
                     className={`w-10 h-10 rounded-full flex items-center justify-center relative transition-all ${showNotifications ? 'bg-brand-primary text-white' : 'bg-gray-50 text-gray-400'}`}
                  >
                     <Bell size={18} />
                     <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                  </button>
               </div>
            </header>

            {/* Notifications Dropdown Overlay */}
            <AnimatePresence>
               {showNotifications && (
                  <>
                     <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowNotifications(false)}
                        className="fixed inset-0 z-[55] bg-black/5 backdrop-blur-[2px]"
                     />
                     <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-[72px] right-6 w-[320px] bg-white rounded-[2.5rem] p-6 shadow-2xl z-[60] border border-gray-100 overflow-hidden"
                     >
                        <div className="flex items-center justify-between mb-6">
                           <h5 className="text-[10px] font-[500] text-gray-900 uppercase  leading-none">Notifications</h5>
                           <span className="text-[9px] font-bold text-brand-primary bg-blue-50 px-2 py-0.5 rounded-full uppercase">3 New</span>
                        </div>

                        <div className="space-y-3">
                           {notifications.map((notif) => (
                              <button
                                 key={notif.id}
                                 className="w-full flex items-start gap-4 p-4 hover:bg-gray-50 rounded-[1.8rem] transition-all text-left group"
                              >
                                 <div className={`w-10 h-10 rounded-2xl ${notif.bg} ${notif.color} flex items-center justify-center shrink-0 shadow-sm`}>
                                    <notif.icon size={18} />
                                 </div>
                                 <div className="flex-1">
                                    <h6 className="text-[12px] font-[500] text-gray-900 leading-tight mb-1">{notif.title}</h6>
                                    <p className="text-[10px] font-bold text-gray-400 leading-relaxed mb-2 line-clamp-2">{notif.body}</p>
                                    <div className="flex items-center gap-1.5 text-[9px] font-[500] text-gray-300 uppercase">
                                       <Clock size={10} />
                                       {notif.time}
                                    </div>
                                 </div>
                              </button>
                           ))}
                        </div>

                        <button className="w-full mt-6 py-4 bg-gray-50 text-gray-400 text-[10px] font-[500] uppercase  rounded-2xl hover:bg-brand-primary hover:text-white transition-all">
                           Clear Clinical Pulse
                        </button>
                     </motion.div>
                  </>
               )}
            </AnimatePresence>



            {/* Scrollable Main Content Area */}
            <main className="flex-1 bg-[#FBFDFF] overflow-y-auto no-scrollbar relative p-6">
               <AnimatePresence mode="wait">
                  <motion.div
                     key={location.pathname}
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -20 }}
                     transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                     className="h-full"
                  >
                     {children}
                  </motion.div>
               </AnimatePresence>
            </main>

            {/* Floating-style Bottom Tab Bar */}
            <nav className="h-20 bg-white border-t border-gray-50 flex items-center justify-around px-4 shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.02)] relative z-50">
               {navItems.map((item) => (
                  <NavLink
                     key={item.path}
                     to={item.path}
                     end={item.path === '/patient'}
                     className={({ isActive }) => `
                   flex flex-col items-center gap-1 transition-all relative py-2 px-4
                   ${isActive ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'}
                 `}
                  >
                     {({ isActive }) => (
                        <>
                           <div className={`transition-all duration-300 ${isActive ? 'scale-110 -translate-y-1' : ''}`}>
                              <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                           </div>
                           <span className={`text-[9px] font-[500] uppercase transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                              {item.name}
                           </span>
                           {isActive && (
                              <motion.div
                                 layoutId="patientNavIndicator"
                                 className="absolute -top-1 w-1 h-1 bg-brand-primary rounded-full"
                              />
                           )}
                        </>
                     )}
                  </NavLink>
               ))}
            </nav>

         </div>
      </PortalFrame>
   );
};

export default PatientLayout;
