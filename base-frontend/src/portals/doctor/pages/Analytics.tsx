import React, { useState, useEffect } from 'react'; // Refined analytics engine
import { api } from '../../../shared/lib/api';
import { motion } from 'framer-motion';
import {
   ArrowLeft,
   Users,
   Activity,
   ShieldCheck,
   TrendingUp,
   MoreHorizontal,
   ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
   BarChart, Bar,
   XAxis, YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   PieChart, Pie, Cell
} from 'recharts';

const ICON_MAP: Record<string, React.FC<any>> = {
   Users,
   ShieldCheck,
   Activity,
   TrendingUp
};

interface StatItem {
   label: string;
   value: string;
   icon: string;
   bg: string;
   color: string;
   trend: string;
}

interface TrafficItem {
   day: string;
   patients: number;
   growth: number;
}

interface DistributionItem {
   name: string;
   value: number;
   color: string;
}

interface PeriodData {
   stats: StatItem[];
   traffic: TrafficItem[];
   distribution: DistributionItem[];
}

interface AnalyticsData {
   Daily: PeriodData;
   Weekly: PeriodData;
   Monthly: PeriodData;
   [key: string]: PeriodData;
}

const Analytics: React.FC = () => {
   const navigate = useNavigate();
   const [selectedPeriod, setSelectedPeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
   const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      const fetchAnalytics = async () => {
         try {
            const data = await api.getAnalytics({ period: selectedPeriod });
            setAnalyticsData(data);
         } catch (err) {
            console.error('Analytics Pulse Error:', err);
         } finally {
            setIsLoading(false);
         }
      };

      // Initial fetch
      fetchAnalytics();

      // Real-time clinical polling (every 5 seconds)
      const interval = setInterval(fetchAnalytics, 5000);
      return () => clearInterval(interval);
   }, [selectedPeriod]);

   if (isLoading || !analyticsData) {
      return (
         <div className="flex items-center justify-center h-full">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full" />
         </div>
      );
   }

   const currentData = analyticsData[selectedPeriod] || analyticsData['Daily'];

   return (
      <div className="p-8 space-y-8 bg-[#FBFCFE] min-h-full transition-all duration-500">
         {/* Header Interactivity */}
         <div className="flex items-start justify-between bg-white flex-col p-6 rounded-[2.5rem] shadow-sm border border-gray-100 sticky top-0 z-50">
            <div className="flex items-center gap-6">
               <button
                  onClick={() => navigate(-1)}
                  className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-all border border-gray-100"
               >
                  <ArrowLeft size={20} />
               </button>
               <div>
                  <h1 className="text-3xl font-[500] text-gray-900 ">Practice Intelligence</h1>
                  <p className="text-[10px] font-[500] text-gray-400 mt-1 uppercase 0.2em]">Operational Stats & Patient Insights</p>
               </div>
            </div>

            <div className="flex items-center gap-4 w-full mt-3">
               <div className="flex bg-gray-100 p-1.5 w-full rounded-2xl border border-gray-100/50">
                  {['Daily', 'Weekly', 'Monthly'].map((period) => (
                     <button
                        key={period}
                        onClick={() => setSelectedPeriod(period as any)}
                        className={`px-6 w-full py-2 rounded-xl text-[10px] font-[500] uppercase transition-all ${selectedPeriod === period ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                     >
                        {period}
                     </button>
                  ))}
               </div>
            </div>
         </div>

         {/* Numerical Stats Bar */}
         <div className="grid grid-cols-2 gap-6">
            {currentData.stats.map((stat: StatItem, i: number) => {
               const Icon = ICON_MAP[stat.icon] || Users;
               return (
                  <motion.div
                     key={`${selectedPeriod}-stat-${i}`}
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     transition={{ delay: i * 0.1 }}
                     className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center justify-between"
                  >
                     <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color}`}>
                           <Icon size={22} />
                        </div>
                        <div>
                           <p className="text-[10px] font-[500] text-gray-400 uppercase  leading-none mb-1">{stat.label}</p>
                           <h4 className="text-xl font-[500] text-gray-900 leading-none">{stat.value}</h4>
                        </div>
                     </div>
                     <div className={`text-[10px] font-[500] ${stat.trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>
                        {stat.trend}
                     </div>
                  </motion.div>
               );
            })}
         </div>

         <div className="grid grid-cols-1 gap-8">
            {/* Patient Traffic Graph */}
            <div className="col-span-2 bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.03)] flex flex-col">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white">
                        <TrendingUp size={22} />
                     </div>
                     <div>
                        <h4 className="text-xl font-[500] text-gray-900 leading-none">Patient Volume Matrix</h4>
                        <p className="text-[10px] font-[500] text-gray-400 uppercase  mt-1">Cross-referencing walk-ins & appointments</p>
                     </div>
                  </div>
                  <button className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                     <MoreHorizontal size={20} />
                  </button>
               </div>

               <div className="h-[350px] w-full mt-6 relative">
                  <div className="absolute inset-0">
                     <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <BarChart data={currentData.traffic} barGap={8}>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                           <XAxis
                              dataKey="day"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                              dy={10}
                           />
                           <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                           />
                           <Tooltip
                              cursor={{ fill: '#f8fafc', radius: 10 }}
                              contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                           />
                           <Bar dataKey="patients" fill="#2563EB" radius={[8, 8, 8, 8]} barSize={20} />
                           <Bar dataKey="growth" fill="#93C5FD" radius={[8, 8, 8, 8]} barSize={20} />
                        </BarChart>
                     </ResponsiveContainer>
                  </div>
               </div>
            </div>

            {/* Distribution Chart */}
            <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.03)] flex flex-col">
               <h4 className="text-xl font-[500] text-gray-900 leading-none mb-1">Case Load</h4>
               <p className="text-[10px] font-[500] text-gray-400 uppercase  leading-none mb-8">Clinical Distribution</p>

               <div className="flex-1 w-full flex flex-col items-center justify-center">
                  <div className="w-full h-[280px] relative">
                     <div className="absolute inset-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                           <PieChart>
                              <Pie
                                 data={currentData.distribution}
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={60}
                                 outerRadius={80}
                                 paddingAngle={8}
                                 dataKey="value"
                              >
                                 {currentData.distribution.map((entry: DistributionItem, index: number) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                 ))}
                              </Pie>
                              <Tooltip />
                           </PieChart>
                        </ResponsiveContainer>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 w-full mt-4">
                     {currentData.distribution.map((item: DistributionItem, i: number) => (
                        <div key={i} className="flex items-center gap-3">
                           <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                           <div>
                              <p className="text-[10px] font-[500] text-gray-900 leading-none">{item.name}</p>
                              <p className="text-[9px] font-[500] text-gray-400 mt-1">{item.value} Patients</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 gap-8 ">
            {/* Secondary Stats: Lab Status / Patient Segregation */}
            <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white overflow-hidden relative group">
               <div className="absolute top-0 right-0 p-8">
                  <ArrowUpRight size={32} className="text-white/20 group-hover:text-blue-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-500" />
               </div>
               <h4 className="text-2xl font-[500] mb-2">Patient Feedback</h4>
               <p className="text-sm text-white/40 mb-10 max-w-xs leading-relaxed">Cross-platform patient satisfaction score analyzed by AI sentiment logic.</p>

               <div className="flex items-end gap-1.5 h-40">
                  {Array.from({ length: 24 }).map((_, i) => (
                     <motion.div
                        key={`${selectedPeriod}-bar-${i}`}
                        initial={{ height: 0 }}
                        animate={{ height: `${30 + Math.random() * 70}%` }}
                        transition={{ duration: 1, delay: i * 0.05 }}
                        className={`flex-1 rounded-full ${i > 18 ? 'bg-blue-400' : 'bg-white/10'}`}
                     />
                  ))}
               </div>

               <div className="mt-8 flex items-baseline gap-2">
                  <h2 className="text-4xl font-[500] italic">4.9</h2>
                  <span className="text-blue-400 font-[500] text-xs uppercase ">A+ Rating</span>
               </div>
            </div>

         </div>
      </div>
   );
};

export default Analytics;
