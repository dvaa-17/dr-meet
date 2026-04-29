import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  Globe,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar as CalendarIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { api } from '../../../shared/lib/api';
import { useView } from '../../../contexts/ViewContext';

interface PaymentMode {
  label: string;
  amount: string;
  count: string;
  color: string;
  bg: string;
  trend: string;
  isUp: boolean;
  icon?: React.FC<any>;
}

interface Transaction {
  id: string;
  name: string;
  type: string;
  amt: string;
  patientId?: string;
  bg?: string;
  color?: string;
  active?: boolean;
}

interface ChartItem {
  date: string;
  amount: number;
}

interface FinanceData {
  paymentModes: PaymentMode[];
  stream: ChartItem[];
  recentRecap: Transaction[];
  totalRevenue: number;
}

const Finances: React.FC = () => {
  const navigate = useNavigate();
  const { isFullScreen } = useView();
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [selectedRange, setSelectedRange] = useState('Today');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [financeData, setFinanceData] = useState<FinanceData | null>(null);

  const fetchFinances = async () => {
    try {
      // Functional archival pulse: ensure period takes precedence over today's date unless custom or today is explicitly selected
      const dateParam = (selectedRange === 'Today' || selectedRange === 'Custom') ? selectedDate : undefined;
      const data = await api.getFinances({ period: selectedRange, date: dateParam });
      setFinanceData(data);
    } catch (error) {
      console.error('API Get Finances Error:', error);
    }
  };

  React.useEffect(() => {
    fetchFinances();
    const interval = setInterval(fetchFinances, 5000);
    return () => clearInterval(interval);
  }, [selectedRange, selectedDate]);

  const paymentModes = (financeData?.paymentModes || [
    { label: 'Card Payments', amount: '₹0', count: '0 Trans', color: '#2563EB', bg: 'bg-blue-50', trend: '+0%', isUp: true },
    { label: 'Cash Payments', amount: '₹0', count: '0 Trans', color: '#059669', bg: 'bg-emerald-50', trend: '+0%', isUp: true },
    { label: 'Online / UPI', amount: '₹0', count: '0 Trans', color: '#7C3AED', bg: 'bg-purple-50', trend: '+0%', isUp: true },
  ]).map((m: PaymentMode) => ({
    ...m,
    icon: m.label.includes('Card') ? CreditCard : (m.label.includes('Cash') ? Banknote : Globe)
  }));

  const chartData = financeData?.stream || [
    { date: '08:00', amount: 0 },
    { date: '10:00', amount: 0 },
    { date: '12:00', amount: 0 },
    { date: '14:00', amount: 0 },
    { date: '16:00', amount: 0 },
    { date: '18:00', amount: 0 },
    { date: '20:00', amount: 0 },
  ];

  const recentRecap = financeData?.recentRecap || [];

  return (
    <div className={`space-y-8 bg-[#FBFCFE] min-h-full transition-all duration-700 ${isFullScreen ? 'p-12 space-y-12' : 'p-8 space-y-8'}`}>
      {/* Header Interactivity - Sticky Pulse */}
      <div className="sticky top-8 z-50 flex flex-col items-start justify-between bg-white/90 backdrop-blur-xl p-6 rounded-[2.5rem] shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-gray-100/50">
        <div className='w-full flex items-center justify-between'>
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate(-1)}
              className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-all border border-gray-100"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className={`text-gray-900  transition-all duration-500 ${isFullScreen ? 'text-4xl font-light' : 'text-3xl font-medium'}`}>Clinical Revenue</h1>
              <p className="text-[10px] font-medium text-gray-400 mt-1 uppercase ">
                OPD Earnings & Collections • {selectedRange === 'Today' ? 'DAILY' : (selectedRange === 'Week' ? 'WEEKLY' : (selectedRange === 'Month' ? 'MONTHLY' : 'SELECTED'))} TOTAL: ₹{financeData?.totalRevenue?.toLocaleString('en-IN') || 0}
              </p>
            </div>
          </div>

          <button 
            onClick={async () => {
              const workbook = new ExcelJS.Workbook();
              const worksheet = workbook.addWorksheet('Revenue Report');

              // Professional Title & Branding
              worksheet.mergeCells('A1:E1');
              const titleCell = worksheet.getCell('A1');
              titleCell.value = 'CLINICAL REVENUE REPORT - DR. MEET';
              titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
              titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111827' } };
              titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
              worksheet.getRow(1).height = 40;

              // Metadata Context
              worksheet.addRow([]);
              worksheet.addRow(['Report ID:', `REV-${Date.now().toString().slice(-6)}`]).font = { bold: true };
              worksheet.addRow(['Generated On:', new Date().toLocaleString()]);
              worksheet.addRow(['Reporting Period:', selectedRange]);
              worksheet.addRow(['Selected Date:', selectedDate]);
              worksheet.addRow([]);

              // Section: Revenue Summary
              const summaryTitle = worksheet.addRow(['1. REVENUE SUMMARY']);
              summaryTitle.font = { bold: true, size: 12 };
              const summaryHeader = worksheet.addRow(['Payment Mode', 'Amount', 'Transaction Count']);
              summaryHeader.eachCell((cell, _colNumber) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3B82F6' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
                cell.border = { bottom: { style: 'thin' }, top: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
              });

              paymentModes.forEach((m: PaymentMode) => {
                const row = worksheet.addRow([m.label, m.amount, m.count]);
                row.getCell(2).alignment = { horizontal: 'right' };
              });
              
              const totalAmountVal = paymentModes.reduce((acc: number, curr: PaymentMode) => acc + parseInt(curr.amount.replace(/[^0-9]/g, '') || '0'), 0);
              const totalRow = worksheet.addRow(['GRAND TOTAL', `₹${totalAmountVal.toLocaleString('en-IN')}`, '']);
              totalRow.font = { bold: true };
              totalRow.getCell(2).alignment = { horizontal: 'right' };
              worksheet.addRow([]);

              // Section: Transaction Breakdown
              const breakdownTitle = worksheet.addRow(['2. TRANSACTION BREAKDOWN']);
              breakdownTitle.font = { bold: true, size: 12 };
              const breakdownHeader = worksheet.addRow(['TXN ID', 'Patient Name', 'Mode', 'Amount', 'Status']);
              breakdownHeader.eachCell(cell => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111827' } };
                cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
                cell.border = { bottom: { style: 'thin' }, top: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
              });

              const txns = recentRecap.length > 0 ? recentRecap : [
                { id: 'TXN-902', name: 'No Transactions', type: 'N/A', amt: '₹0' },
              ];

              txns.forEach((t: Transaction) => {
                const row = worksheet.addRow([t.id, t.name, t.type, t.amt, 'SUCCESS']);
                row.getCell(5).font = { color: { argb: 'FF059669' }, bold: true };
                row.getCell(4).alignment = { horizontal: 'right' };
              });

              // Column Width Optimization
              worksheet.getColumn(1).width = 25;
              worksheet.getColumn(2).width = 35;
              worksheet.getColumn(3).width = 15;
              worksheet.getColumn(4).width = 20;
              worksheet.getColumn(5).width = 15;

              // Finalize and Download
              const buffer = await workbook.xlsx.writeBuffer();
              saveAs(new Blob([buffer]), `DrMeet_Revenue_Report_${selectedDate}.xlsx`);
            }}
            className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center hover:bg-black transition-all shadow-xl shadow-gray-200"
          >
            <Download size={18} />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-4 w-full">
          <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100 flex-1">
            {['Today', 'Week', 'Month'].map((range) => (
              <button
                key={range}
                onClick={() => {
                  setSelectedRange(range);
                  if (range === 'Today') {
                    setSelectedDate(new Date().toISOString().split('T')[0]);
                  }
                }}
                className={`px-6 py-2 w-full rounded-xl text-[10px] font-[500] uppercase transition-all ${selectedRange === range ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {range}
              </button>
            ))}
          </div>

          <div
            className="relative group cursor-pointer"
            onClick={() => dateInputRef.current?.showPicker()}
          >
            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedRange('Custom');
              }}
              className="absolute inset-0 opacity-0 pointer-events-none"
            />
            <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 group-hover:bg-gray-100 transition-all">
              <CalendarIcon size={14} className="text-gray-400" />
              <span className="text-[10px] font-bold text-gray-600 uppercase pt-0.5">
                {new Date(selectedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>


        </div>
      </div>

      {/* Main Stats Row */}
      <div className={`flex flex-col transition-all duration-700 ${isFullScreen ? 'gap-10' : 'gap-6'}`}>
        {paymentModes.map((mode: PaymentMode, i: number) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-10 rounded-[3rem] border transition-all duration-500 relative overflow-hidden group ${isFullScreen ? 'bg-white border-gray-50 shadow-xl shadow-gray-100/50' : 'bg-white border-gray-100 shadow-sm'}`}
          >
            <div className="flex items-center justify-between mb-8">
              <div className={`w-14 h-14 rounded-[1.5rem] ${mode.bg} flex items-center justify-center`}>
                {mode.icon && <mode.icon size={26} style={{ color: mode.color }} />}
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-[500] ${mode.isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                {mode.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {mode.trend}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase mb-3 leading-none opacity-80" style={{ color: mode.color }}>{mode.label}</p>
              <h3 className={`text-gray-900 leading-none ${isFullScreen ? 'text-4xl font-light' : 'text-3xl font-medium'}`}>{mode.amount}</h3>
              <p className="text-xs font-normal text-gray-400 mt-4">{mode.count} through Reception</p>
            </div>

            {/* Subtle background decoration */}
            <div className={`absolute bottom-[-20%] right-[-10%] w-40 h-40 rounded-full ${mode.bg} opacity-30 group-hover:scale-110 transition-transform duration-700`} />
          </motion.div>
        ))}
      </div>

      <div className={`flex flex-col transition-all duration-700 ${isFullScreen ? 'gap-12' : 'gap-8'}`}>
        {/* Revenue Chart */}
        <div className={`p-10 rounded-[3.5rem] border transition-all duration-500 ${isFullScreen ? 'bg-white border-gray-50 shadow-xl shadow-gray-100/50' : 'bg-white border-gray-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <TrendingUp size={22} />
              </div>
              <div>
                <h4 className={`text-gray-900 leading-none ${isFullScreen ? 'text-2xl font-light' : 'text-xl font-medium'}`}>Revenue Stream</h4>
                <p className="text-[10px] font-medium text-gray-400 uppercase  mt-2">{selectedRange} Revenue Analysis</p>
              </div>
            </div>
          </div>

          <div className="h-[350px] w-full mt-4 relative">
            <div className="absolute inset-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }}
                    tickFormatter={(value) => `₹${value / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '20px',
                      border: 'none',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                      padding: '12px 16px'
                    }}
                    itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                    labelStyle={{ fontSize: '10px', color: '#94A3B8', marginBottom: '4px', textTransform: 'uppercase' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#2563EB"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Transactions Recap */}
        <div className={`p-12 bg-[#111827] rounded-[3.5rem] text-white flex flex-col h-full shadow-[0_20px_60px_rgba(0,0,0,0.2)] transition-all duration-500`}>
          <div className="flex items-center justify-between mb-12">
            <h4 className={`text-white transition-all text-2xl font-[500]`}>Recent Recap</h4>
            <button 
              onClick={() => navigate(`/doctor/finances/all?period=${selectedRange}&date=${selectedDate}`)}
              className="text-[10px] font-semibold uppercase tracking-wider text-white/30 hover:text-white transition-all"
            >
              View All
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {recentRecap.map((txn: Transaction, i: number) => (
              <div 
                key={i} 
                onClick={() => navigate(`/doctor/patient-finance/${txn.patientId}`)}
                className={`flex items-center justify-between group cursor-pointer p-6 rounded-[2rem] transition-all duration-300 ${txn.active ? 'bg-[#1E293B]/60 shadow-xl border border-white/5' : 'hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${txn.bg} flex items-center justify-center font-bold text-xs`} style={{ color: txn.color }}>
                    {txn.type[0]}
                  </div>
                  <div>
                    <p className={`leading-none mb-1 text-base font-medium`}>{txn.name}</p>
                    <p className="text-[10px] font-medium text-white/30 uppercase tracking-tight">{txn.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold mb-1 tracking-tight`}>{txn.amt}</p>
                  <p className="text-[9px] font-bold text-emerald-400/90 uppercase tracking-widest">Success</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finances;
