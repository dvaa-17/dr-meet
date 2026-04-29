import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  FileText,
  Pill,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Receipt,
  User,
  Settings,
  LayoutDashboard
} from 'lucide-react';
import { BRAND_CONFIG } from '../../../config/branding';

const Sidebar: React.FC = () => {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/patient' },
    { name: 'Appointments', icon: CalendarDays, path: '/patient/appointments' },
    { name: 'Prescriptions', icon: FileText, path: '/patient/prescriptions' },
    { name: 'Medicine Tracking', icon: Pill, path: '/patient/medicine-tracking' },
    { name: 'Calendar', icon: Calendar, path: '/patient/calendar' },
    { name: "Do's and Don'ts", icon: CheckCircle2, path: '/patient/dos-donts' },
    { name: 'Growth Meter', icon: TrendingUp, path: '/patient/growth-meter' },
    { name: 'Invoice', icon: Receipt, path: '/patient/invoices' },
    { name: 'Account', icon: User, path: '/patient/account' },
    { name: 'Settings', icon: Settings, path: '/patient/settings' },
  ];

  return (
    <aside className="w-72 h-screen sticky top-0 bg-white border-r border-gray-100 flex flex-col">
      {/* Brand Logo */}
      <div className="p-8">
        <img src={BRAND_CONFIG.logo} alt="Logo" className="h-10 w-auto" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar pb-8">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/patient'}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group
              ${isActive
                ? 'bg-blue-50 text-brand-primary shadow-sm'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
            `}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={20}
                  className={`transition-colors ${isActive ? 'text-brand-primary' : 'text-gray-400 group-hover:text-gray-600'}`}
                />
                <span className={`text-[13px] font-[600] uppercase  ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                  {item.name}
                </span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-primary shadow-lg shadow-blue-200" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Info / Logout could go here */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
            <User size={20} className="text-gray-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-gray-900 truncate">John Doe</p>
            <p className="text-[10px] text-gray-400 font-medium">Verified Patient</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
