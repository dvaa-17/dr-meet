import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Bell, Lock, LifeBuoy, Globe, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AppSettingsDetail: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);

  const containerVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const Toggle = ({ enabled, setEnabled }: { enabled: boolean, setEnabled: (v: boolean) => void }) => (
    <button 
      onClick={() => setEnabled(!enabled)}
      className={`w-12 h-6 rounded-full relative transition-colors ${enabled ? 'bg-brand-primary' : 'bg-gray-200'}`}
    >
      <motion.div 
        animate={{ x: enabled ? 26 : 2 }}
        className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </button>
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="pb-10 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-[500] text-gray-900">App Settings</h1>
        <div className="w-10" />
      </div>

      {/* Main Settings Section */}
      <motion.section variants={itemVariants} className="space-y-4">
        <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Preferences</h3>
        <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm overflow-hidden divide-y divide-gray-50">
          
          <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                <Bell size={20} />
              </div>
              <div>
                <h4 className="text-[13px] font-[500] text-gray-900">Notifications</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Reminders & updates</p>
              </div>
            </div>
            <Toggle enabled={notifications} setEnabled={setNotifications} />
          </div>

          <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                <Lock size={20} />
              </div>
              <div>
                <h4 className="text-[13px] font-[500] text-gray-900">Privacy & Policy</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Terms & agreements</p>
              </div>
            </div>
            <Shield size={18} className="text-gray-200" />
          </div>

          <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center">
                <LifeBuoy size={20} />
              </div>
              <div>
                <h4 className="text-[13px] font-[500] text-gray-900">Help & Support</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">24/7 Assistance</p>
              </div>
            </div>
            <Globe size={18} className="text-gray-200" />
          </div>

        </div>
      </motion.section>


      {/* Version Info */}
      <motion.div variants={itemVariants} className="text-center py-6">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Dr. Meet Patient Portal</p>
        <p className="text-[9px] font-bold text-gray-200 uppercase mt-1">Version 2.4.0-release</p>
      </motion.div>
    </motion.div>
  );
};

export default AppSettingsDetail;
