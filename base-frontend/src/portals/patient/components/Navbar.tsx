import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, User, Menu } from 'lucide-react';

const Navbar: React.FC = () => {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <HeartPulse className="h-8 w-8 text-[#FF9933]" />
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              Dr. Meet
            </span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-sm font-medium text-gray-600 hover:text-[#FF9933] transition-colors">Dashboard</Link>
            <Link to="/appointments" className="text-sm font-medium text-gray-600 hover:text-[#FF9933] transition-colors">Appointments</Link>
            <Link to="/records" className="text-sm font-medium text-gray-600 hover:text-[#FF9933] transition-colors">Medical Records</Link>
            <button className="flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-full border border-gray-200 hover:border-orange-200 transition-all">
              <User className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-700">John Doe</span>
            </button>
          </div>

          <div className="md:hidden">
            <button className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
