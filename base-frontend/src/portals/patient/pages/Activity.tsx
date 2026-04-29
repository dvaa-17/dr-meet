import React from 'react';
import { motion } from 'framer-motion';
import { Activity as ActivityIcon, ChevronLeft, Flame, Timer, Footprints, TrendingUp, Info, BarChart2, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Activity: React.FC = () => {
  const navigate = useNavigate();
  
  const stats = [
    { label: 'Steps', value: '8,432', goal: '10,000', icon: Footprints, color: 'text-orange-500', bg: 'bg-orange-50' },
    { label: 'Calories', value: '450', goal: '600', icon: Flame, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Active Time', value: '45', goal: '60', icon: Timer, color: 'text-emerald-500', bg: 'bg-emerald-50', unit: 'min' }
  ];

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
        <h1 className="text-xl font-[500] text-gray-900">Activity</h1>
        <div className="w-10" />
      </div>

      {/* Main Activity Overview */}
      <motion.div 
        variants={itemVariants}
        className="bg-[#0A0A0B] rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500 rounded-full blur-[80px] opacity-20" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                <ActivityIcon size={24} className="text-orange-500" />
              </div>
              <div>
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider">Today's Progress</p>
                <h2 className="text-2xl font-[500]">Keep it up!</h2>
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-[500] text-orange-500">84%</span>
              <p className="text-white/30 text-[10px] font-bold uppercase">Overall</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    <stat.icon size={16} className={stat.color} />
                    <span className="text-xs font-[500] text-white/70">{stat.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-[500] text-white">{stat.value}</span>
                    <span className="text-[10px] text-white/30 font-bold uppercase ml-1">/ {stat.goal} {stat.unit || ''}</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(parseInt(stat.value.replace(',', '')) / parseInt(stat.goal.replace(',', ''))) * 100}%` }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 * idx }}
                    className={`h-full rounded-full ${stat.color.replace('text', 'bg')}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Weekly Analysis */}
      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-[500] text-gray-900 uppercase">Weekly Analysis</h3>
          <BarChart2 size={18} className="text-gray-300" />
        </div>
        
        <div className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <div>
                <h4 className="text-[13px] font-[500] text-gray-900">Steady Growth</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Compared to last week</p>
              </div>
            </div>
            <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase">
              +12.4%
            </div>
          </div>
          
          <div className="flex justify-between items-end h-24 gap-2">
            {[40, 60, 45, 90, 65, 80, 50].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: i * 0.1 }}
                  className={`w-full rounded-t-lg ${i === 3 ? 'bg-orange-500' : 'bg-gray-100'}`}
                />
                <span className="text-[9px] font-bold text-gray-300 uppercase">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Heart Rate & Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
            <Heart size={24} />
          </div>
          <div>
            <h4 className="font-[500] text-gray-900 text-sm">Heart Rate</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase">72 BPM Avg</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-orange-50/50 p-6 rounded-[2.5rem] border border-orange-100/50 flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Info size={20} />
          </div>
          <div>
            <h4 className="text-orange-900 font-[500] text-sm mb-1">Activity Tip</h4>
            <p className="text-orange-700/70 text-[11px] leading-relaxed">
              Taking a 5-minute walk every hour can significantly improve your circulation and focus.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Activity;
