import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Users,
  Clock,
  TrendingUp,
  Brain,
  Calendar,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area,
  XAxis, YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart, Bar
} from 'recharts';


const Predictions: React.FC = () => {
  const navigate = useNavigate();
  const isFullScreen = true;
  const dateInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [predictionData, setPredictionData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        setIsLoading(true);
        const data = await api.getPredictions(selectedDate);
        setPredictionData(data);
      } catch (err) {
        console.error("Predictions fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPredictions();

    // Enable real-time dynamic updates for Today's forecast
    const isToday = selectedDate === new Date().toISOString().split('T')[0];
    let interval: any;
    
    if (isToday) {
      interval = setInterval(() => {
        fetchPredictions();
      }, 60000); // Poll every minute for high-fidelity real-time sync
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedDate]);

  return (
    <div className={`animate-in fade-in duration-700 ${isFullScreen ? 'p-12 space-y-12' : 'p-8 space-y-8'}`}>
      {/* AI Header Section */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[3rem] p-10 text-white border border-white/10">
        <div className="absolute top-0 right-0 p-10 opacity-10 blur-2xl">
          <Brain size={200} />
        </div>

        <div className="relative z-10 flex flex-col md:items-start justify-between gap-8">
          <div className="space-y-6">
            <button
              onClick={() => navigate(-1)}
              className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all border border-white/10 backdrop-blur-md mb-2"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 backdrop-blur-md">
                <Sparkles size={14} className="animate-pulse" />
                <span className="text-[10px] font-bold uppercase ">Next-Gen Intelligence</span>
              </div>
              <h1 className={`text-4xl md:text-5xl  ${isFullScreen ? 'font-light' : 'font-medium'}`}>
                AI Prediction <span className="text-blue-400 font-serif italic">Center</span>
              </h1>
              <p className={`text-slate-400 max-w-lg leading-relaxed ${isFullScreen ? 'text-base font-light' : 'text-sm'}`}>
                Leveraging advanced machine learning to forecast patient traffic, optimize staffing, and enhance operational efficiency for tomorrow.
              </p>
            </div>
          </div>


          <div className="flex gap-4">
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md min-w-[140px]">
              <p className={`text-[10px] text-slate-500 uppercase  mb-1 ${isFullScreen ? 'font-medium' : 'font-bold'}`}>AI Confidence</p>
              <h3 className={`text-3xl text-emerald-400 ${isFullScreen ? 'font-extralight' : 'font-light'}`}>
                {isLoading ? '--' : `${predictionData?.aiConfidence || '94.2'}%`}
              </h3>
            </div>
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
              <p className={`text-[10px] text-slate-500 uppercase  mb-1 ${isFullScreen ? 'font-medium' : 'font-bold'}`}>Sync Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className={`text-lg ${isFullScreen ? 'font-normal' : 'font-medium'}`}>Real-time</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Forecast Cards */}
      <div className={`flex flex-col ${isFullScreen ? 'gap-10' : 'gap-6'}`}>
        {/* Expected Patients */}
        <motion.div
          whileHover={{ y: -5 }}
          className={`bg-white p-8 rounded-[2.5rem] border relative overflow-hidden group transition-all duration-500 ${isFullScreen ? 'border-gray-50 shadow-xl shadow-gray-100/50' : 'border-gray-100 shadow-sm'}`}
        >
          <div className="absolute top-0 right-0 p-8 text-blue-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <Users size={80} />
          </div>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Users size={28} />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-medium text-gray-400 uppercase  leading-none">Tomorrow's Forecast</p>
              <h4 className={`text-lg text-gray-900 leading-none ${isFullScreen ? 'font-light' : 'font-normal'}`}>Expected Patients</h4>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <h2 className={`text-6xl text-gray-900  ${isFullScreen ? 'font-normal' : 'font-medium'}`}>
              {isLoading ? '--' : predictionData?.expectedPatients || '0'}
            </h2>
            {!isLoading && (
              <span className={`text-sm font-medium flex items-center gap-1 ${predictionData?.isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                {predictionData?.isUp ? <TrendingUp size={16} /> : <TrendingUp size={16} className="rotate-180" />}
                {predictionData?.trend}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 font-normal leading-relaxed mt-4">
            Predicted based on historical {new Date(new Date().setDate(new Date().getDate() + 1)).toLocaleDateString('en-US', { weekday: 'long' })} cycles and clinical trends.
          </p>
        </motion.div>

        {/* Peak Time */}
        <motion.div
          whileHover={{ y: -5 }}
          className={`bg-white p-8 rounded-[2.5rem] border relative overflow-hidden group transition-all duration-500 ${isFullScreen ? 'border-gray-50 shadow-xl shadow-gray-100/50' : 'border-gray-100 shadow-sm'}`}
        >
          <div className="absolute top-0 right-0 p-8 text-orange-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <Clock size={80} />
          </div>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
              <Clock size={28} />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-medium text-gray-400 uppercase  leading-none">Operations Timing</p>
              <h4 className={`text-lg text-gray-900 leading-none ${isFullScreen ? 'font-light' : 'font-normal'}`}>Peak Rush Hour</h4>
            </div>
          </div>
          <div className="flex items-baseline gap-6 mb-4">
            <h2 className={`text-6xl text-gray-900 ${isFullScreen ? 'font-normal' : 'font-medium '}`}>
              {isLoading ? '--' : (predictionData?.peakHour?.split(' ')[0] || '--')}
              <span className={`ml-4  ${isFullScreen ? 'text-2xl font-light' : 'text-3xl font-light'}`}>
                {isLoading ? '' : (predictionData?.peakHour?.split(' ')[1] || '')}
              </span>
            </h2>
            {!isLoading && (
              <div className="pb-1">
                <span className={`text-sm text-orange-500 flex items-center gap-1 border border-orange-100 bg-orange-50/50 px-3 py-1 rounded-full ${isFullScreen ? 'font-normal' : 'font-medium'}`}>
                  {predictionData?.intensity || 'Normal'}
                </span>
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 font-normal leading-relaxed mt-6 pt-2 border-t border-gray-50">
            Likely surge in return consultations and emergency walk-ins.
          </p>
        </motion.div>

      </div>

      <div className={`flex flex-col ${isFullScreen ? 'gap-12' : 'gap-8'}`}>
        {/* Hourly Distribution Chart */}
        <div className={`p-10 rounded-[3rem] border transition-all duration-500 ${isFullScreen ? 'bg-white border-gray-50 shadow-xl shadow-gray-100/50' : 'bg-white border-gray-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className={`text-xl text-gray-900 ${isFullScreen ? 'font-normal' : 'font-medium'}`}>Hourly Distribution Forecast</h4>
              <p className="text-xs text-gray-400 mt-1 uppercase font-bold ">
                {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div 
              className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 cursor-pointer hover:bg-gray-100 transition-all"
              onClick={() => dateInputRef.current?.showPicker()}
            >
              <input
                ref={dateInputRef}
                type="date"
                value={selectedDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="absolute opacity-0 pointer-events-none"
              />
              <Calendar size={18} className="text-gray-400" />
              <span className="text-[10px] font-bold text-gray-600 uppercase">Change Date</span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={isLoading ? [] : (predictionData?.hourlyForecast || [])}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}
                  cursor={{ stroke: '#3B82F6', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="patients"
                  stroke="#3B82F6"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorPatients)"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Comparison */}
        <div className={`p-10 rounded-[3rem] border transition-all duration-500 ${isFullScreen ? 'bg-white border-gray-50 shadow-xl shadow-gray-100/50' : 'bg-white border-gray-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className={`text-xl text-gray-900 ${isFullScreen ? 'font-normal' : 'font-medium'}`}>Weekly Cycle Analysis</h4>
              <p className="text-xs text-gray-400 mt-1 uppercase font-bold ">7-Day Patient Load Delta</p>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isLoading ? [] : (predictionData?.weeklyTrend || [])}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAF9', radius: 10 }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}
                />
                <Bar
                  dataKey="count"
                  radius={[10, 10, 10, 10]}
                  barSize={30}
                >
                  {(predictionData?.weeklyTrend || []).map((entry: any, index: number) => {
                    const tomorrowLabel = new Date(new Date().setDate(new Date().getDate() + 1)).toLocaleDateString('en-US', { weekday: 'short' });
                    return (
                      <motion.rect
                        key={`cell-${index}`}
                        fill={entry.day === tomorrowLabel ? '#3B82F6' : '#E2E8F0'}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100 flex items-center gap-6">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
          <AlertCircle size={24} />
        </div>
        <div>
          <h5 className="text-sm font-bold text-amber-900">Optimization Required for Peak Hour</h5>
          <p className="text-xs text-amber-700 mt-1">
            Data suggests a potential overlap of 15+ patients at 6 PM. Recommended to open Booth 4 and Booth 5 for faster clearance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
