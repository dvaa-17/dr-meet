import React, { useState, useEffect } from 'react';
import { Signal, Wifi, Battery, Maximize2, Minimize2 } from 'lucide-react';
import { useView } from '../../../contexts/ViewContext';

interface PortalFrameProps {
  children: React.ReactNode;
}

const PortalFrame: React.FC<PortalFrameProps> = ({ children }) => {
  const [time, setTime] = useState(new Date());
  const { viewMode, isFullScreen, toggleFullScreen } = useView();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div 
      className={`min-h-screen bg-[#F8FAFC] flex items-center justify-center ${isFullScreen ? 'p-0' : 'p-0 md:p-4'} overflow-hidden font-sans transition-all duration-500`}
      data-view-mode={viewMode}
    >
      
      {/* Tablet Portrait Frame */}
      <div className={`
        ${isFullScreen 
          ? 'w-full h-full md:h-screen md:max-w-none border-0 rounded-0 p-0' 
          : 'w-full h-full md:h-[95vh] md:max-w-[680px] bg-black md:rounded-[3.5rem] md:p-3 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] border-[8px] border-[#151515]'} 
        relative flex flex-col overflow-hidden transition-all duration-500
      `}>
        
        {/* Inner Content Area (The "App Screen") */}
        <div className={`flex-1 bg-white ${isFullScreen ? 'rounded-none' : 'rounded-none md:rounded-[2.8rem]'} flex flex-col overflow-hidden relative transition-all duration-500`}>
          
          {/* Status Bar (Hide in full screen) */}
          {!isFullScreen && (
            <div className="h-10 px-8 flex items-center justify-between text-[#1d1d1f] font-medium text-[12px] bg-white shrink-0 z-50 transition-all duration-500">
               <div className="flex items-center gap-1.5">
                  <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
               </div>
               <div className="flex items-center gap-2.5 opacity-60 scale-90">
                  <Signal size={14} />
                  <Wifi size={14} />
                  <Battery size={16} />
               </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden min-h-0 relative flex flex-col">
            {children}
          </div>

          {/* Device Home Indicator (Hide in full screen) */}
          {!isFullScreen && (
            <div className="h-6 flex justify-center items-center bg-white shrink-0">
               <div className="w-20 h-1 bg-gray-200 rounded-full opacity-40 mb-1" />
            </div>
          )}
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={toggleFullScreen}
        className="fixed bottom-6 right-6 w-12 h-12 bg-gray-900/90 backdrop-blur-sm text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-black transition-all z-[100] group"
        title={isFullScreen ? "Switch to Tablet Mode" : "Switch to Full Screen"}
      >
        {isFullScreen ? (
          <Minimize2 size={20} className="group-hover:scale-110 transition-transform" />
        ) : (
          <Maximize2 size={20} className="group-hover:scale-110 transition-transform" />
        )}
      </button>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default PortalFrame;
