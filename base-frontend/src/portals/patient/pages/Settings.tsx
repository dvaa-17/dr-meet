import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Globe,
  ChevronRight,
  LogOut,
  Smartphone,
  Mail,
  Lock
} from 'lucide-react';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState({
    emailNotif: true,
    pushNotif: true,
    smsNotif: false,
    publicProfile: false,
    twoFactor: true,
    darkMode: false,
    language: 'English (US)'
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const SettingRow = ({ icon: Icon, title, desc, active, onToggle, color = 'text-gray-400', bg = 'bg-gray-50' }: any) => (
    <div className="flex items-center justify-between p-5 bg-white rounded-[2rem] border border-gray-50 shadow-sm transition-all">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-2xl ${bg} ${color} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        <div>
          <h4 className="text-[13px] font-[500] text-gray-900 leading-none mb-1">{title}</h4>
          <p className="text-[10px] font-bold text-gray-400 uppercase">{desc}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        className={`w-12 h-6 rounded-full relative transition-all duration-300 ${active ? 'bg-brand-primary' : 'bg-gray-200'}`}
      >
        <motion.div
          animate={{ x: active ? 26 : 4 }}
          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
        />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col h-full relative">
      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Settings</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">App Configuration</p>
        </div>
        <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <Smartphone size={18} />
        </button>
      </section>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-12">
        {/* Notifications */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-3">Alerts & Notifications</h4>
          <div className="space-y-2">
            <SettingRow
              icon={Mail}
              title="Email Alerts"
              desc="Appointment updates"
              active={settings.emailNotif}
              onToggle={() => toggleSetting('emailNotif')}
              color="text-blue-500"
              bg="bg-blue-50"
            />
            <SettingRow
              icon={Bell}
              title="Push Notifications"
              desc="Real-time app alerts"
              active={settings.pushNotif}
              onToggle={() => toggleSetting('pushNotif')}
              color="text-orange-500"
              bg="bg-orange-50"
            />
          </div>
        </div>

        {/* Security */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-3">Security & Access</h4>
          <div className="space-y-2">
            <SettingRow
              icon={Lock}
              title="Two-Factor Auth"
              desc="Biometric / PIN login"
              active={settings.twoFactor}
              onToggle={() => toggleSetting('twoFactor')}
              color="text-indigo-500"
              bg="bg-indigo-50"
            />
            <div className="flex items-center justify-between p-5 bg-white rounded-[2rem] border border-gray-50 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Globe size={18} />
                </div>
                <div>
                  <h4 className="text-[13px] font-[500] text-gray-900 leading-none mb-1">Language</h4>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">{settings.language}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-200" />
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="p-6 bg-gray-900 text-white rounded-[2.5rem] relative overflow-hidden mt-6">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/20 rounded-full -mr-16 -mt-16 blur-2xl" />
          <h4 className="text-sm font-[500] mb-2">Need Help?</h4>
          <p className="text-[11px] font-bold text-white/40 leading-relaxed uppercase mb-6">Our 24/7 care team is available to assist you with any health queries.</p>
          <button className="w-full py-4 bg-brand-primary text-white rounded-2xl font-[500] text-[10px] uppercase shadow-lg shadow-blue-500/10">Contact Support</button>
        </div>

        <button className="w-full py-5 bg-red-50 text-red-500 rounded-[2rem] font-[500] text-[10px] uppercase border border-red-50 mt-4 flex items-center justify-center gap-2">
          <LogOut size={16} /> Delete Account Data
        </button>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Settings;
