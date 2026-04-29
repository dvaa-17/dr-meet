import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, ChevronLeft, GlassWater, Waves, Info, Clock, Plus, Minus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Hydration: React.FC = () => {
  const navigate = useNavigate();
  const [intake, setIntake] = React.useState(1.8);
  const goal = 2.5;
  const percentage = Math.min(Math.round((intake / goal) * 100), 100);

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

  const addWater = (amount: number) => {
    setIntake(prev => Math.min(prev + amount, 5));
  };

  const removeWater = (amount: number) => {
    setIntake(prev => Math.max(prev - amount, 0));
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
        <h1 className="text-xl font-[500] text-gray-900">Hydration</h1>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main Hydration Card */}
      <motion.div 
        variants={itemVariants}
        className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-400 rounded-[3rem] p-8 text-white shadow-2xl shadow-blue-200"
      >
        <div className="absolute top-0 right-0 p-8 opacity-20">
          <Waves size={120} strokeWidth={1} />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Droplets size={24} className="text-white" />
            </div>
            <div>
              <p className="text-blue-100 text-[10px] font-bold uppercase tracking-wider">Current Status</p>
              <h2 className="text-2xl font-[500]">{percentage}% of Goal</h2>
            </div>
          </div>

          <div className="flex items-end gap-2 mb-8">
            <span className="text-6xl font-[500] leading-none">{intake.toFixed(1)}</span>
            <span className="text-xl font-[500] text-blue-100 mb-1">Liters</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden mb-2">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-white rounded-full shadow-lg"
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-blue-100 uppercase">
            <span>0.0 L</span>
            <span>Target: {goal} L</span>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.section variants={itemVariants} className="space-y-4">
        <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Log Intake</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Glass', amount: 0.25, icon: GlassWater },
            { label: 'Bottle', amount: 0.5, icon: Droplets },
            { label: 'Large', amount: 0.75, icon: Waves }
          ].map((item, idx) => (
            <motion.button
              key={idx}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addWater(item.amount)}
              className="bg-white p-4 rounded-[2rem] border border-gray-50 flex flex-col items-center gap-2 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                <item.icon size={20} />
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">+{item.amount}L</span>
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* Manual Controls & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex items-center justify-between">
          <div>
            <h4 className="font-[500] text-gray-900 text-sm">Manual Adjustment</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Precision control</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => removeWater(0.1)}
              className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              <Minus size={18} />
            </button>
            <span className="font-[500] text-gray-900 w-8 text-center">{intake.toFixed(1)}</span>
            <button 
              onClick={() => addWater(0.1)}
              className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 transition-colors flex items-center justify-center"
            >
              <Plus size={18} />
            </button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <h4 className="font-[500] text-gray-900 text-sm">Next Reminder</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase">In 45 minutes</p>
          </div>
        </motion.div>
      </div>

      {/* Health Tip */}
      <motion.div variants={itemVariants} className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100/50 flex gap-4">
        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <Info size={20} />
        </div>
        <div>
          <h4 className="text-blue-900 font-[500] text-sm mb-1">Health Tip</h4>
          <p className="text-blue-700/70 text-[11px] leading-relaxed">
            Drinking water before meals can help with digestion and maintain optimal metabolic function. Try to sip consistently throughout the day.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Hydration;
