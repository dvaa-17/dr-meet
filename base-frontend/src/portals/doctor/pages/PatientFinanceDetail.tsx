import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Phone,
  CreditCard,
  Banknote,
  Globe,
  User
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../shared/lib/api';
import { useView } from '../../../contexts/ViewContext';

const PatientFinanceDetail: React.FC = () => {
  const navigate = useNavigate();
  const { patientId } = useParams<{ patientId: string }>();
  const { isFullScreen } = useView();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!patientId) return;
      setIsLoading(true);
      try {
        const result = await api.getPatientFinancialData(patientId);
        setData(result);
      } catch (error) {
        console.error('Error fetching patient finance details:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [patientId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FBFCFE] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#FBFCFE] p-12">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-all mb-8">
          <ArrowLeft size={20} /> Back to History
        </button>
        <div className="text-center py-20">
          <h2 className="text-2xl font-light text-gray-900">Patient not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#FBFCFE] transition-all duration-700 ${isFullScreen ? 'p-12' : 'p-6'}`}>
      {/* Header */}
      <div className="flex items-center gap-6 mb-12">
        <button
          onClick={() => navigate(-1)}
          className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-gray-900 hover:bg-gray-50 transition-all border border-gray-100 shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-light text-gray-900">Patient Revenue Ledger</h1>
          <p className="text-[10px] font-medium text-gray-400 mt-1 uppercase tracking-wider">Historical Audit for {data.name}</p>
        </div>
      </div>

      <div className="flex flex-col gap-10 max-w-5xl">
        {/* Patient Profile Card */}
        <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm flex items-center gap-10">
          <div className="w-24 h-24 rounded-[2rem] bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
            <User size={36} />
          </div>
          <div>
            <h2 className="text-3xl font-medium text-gray-900 mb-2">{data.name}</h2>
            <p className="text-gray-400 mb-6 uppercase text-[10px] font-bold tracking-widest">Verified Patient Profile</p>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
                <Phone size={14} className="text-gray-400" />
                <span className="text-xs font-medium text-gray-600">{data.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-tight text-[10px]">Active Revenue Stream</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lifetime Contribution Card */}
        <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-xl shadow-gray-200 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Lifetime Contribution</p>
            <h2 className="text-4xl font-light">
              ₹{data.transactions.reduce((acc: number, curr: any) => acc + parseFloat(curr.amt.replace('₹', '').replace(',', '')), 0).toLocaleString('en-IN')}
            </h2>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Total Sessions</p>
             <p className="text-3xl font-light">{data.transactions.length}</p>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-[3.5rem] p-10 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h4 className="text-gray-900 text-xl font-medium">Historical Ledger</h4>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Audit Trail</span>
          </div>
          
          <div className="space-y-4">
            {data.transactions.map((txn: any, i: number) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-6 rounded-[2rem] bg-gray-50/50 border border-gray-100 hover:bg-gray-100 transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${txn.bg} flex items-center justify-center font-bold text-xs`} style={{ color: txn.color }}>
                    {txn.type === 'Card' ? <CreditCard size={20} /> : txn.type === 'Cash' ? <Banknote size={20} /> : <Globe size={20} />}
                  </div>
                  <div>
                    <p className="text-gray-900 text-base font-medium leading-none mb-2">{txn.type} Payment</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{txn.id}</span>
                      <span className="w-1 h-1 bg-gray-200 rounded-full" />
                      <span className="text-[10px] font-medium text-gray-400">{txn.date}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-gray-900 text-xl font-bold mb-1 tracking-tight">{txn.amt}</p>
                  <div className="flex items-center gap-1.5 justify-end">
                    <div className={`w-1.5 h-1.5 rounded-full ${txn.status === 'Success' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.5)]'}`} />
                    <p className={`text-[9px] font-bold uppercase tracking-widest ${txn.status === 'Success' ? 'text-emerald-400/90' : 'text-orange-400/90'}`}>{txn.status}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientFinanceDetail;
