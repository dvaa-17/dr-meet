import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Download,
  CreditCard,
  Banknote,
  Globe
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../shared/lib/api';
import { useView } from '../../../contexts/ViewContext';

interface Transaction {
  id: string;
  patientId: string;
  name: string;
  type: 'Card' | 'Cash' | 'Online';
  date: string;
  amt: string;
  status: string;
  bg: string;
  color: string;
}

const AllTransactions: React.FC = () => {
  const navigate = useNavigate();
  const { isFullScreen } = useView();
  const [selectedType, setSelectedType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const data = await api.getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter(txn => {
    const matchesSearch = txn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         txn.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || 
                       (selectedType === 'Online' ? (txn.type !== 'Card' && txn.type !== 'Cash') : txn.type === selectedType);
    return matchesSearch && matchesType;
  });

  return (
    <div className={`min-h-screen bg-[#FBFCFE] transition-all duration-700 ${isFullScreen ? 'p-12' : 'p-6'}`}>
      {/* Header */}
      <div className="flex flex-col gap-8 mb-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate(-1)}
              className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-gray-900 hover:bg-gray-50 transition-all border border-gray-100 shadow-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-3xl font-light text-gray-900">Transaction History</h1>
              <p className="text-[10px] font-medium text-gray-400 mt-1 uppercase tracking-wider">Detailed Revenue Audit Logs</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center hover:bg-black transition-all shadow-lg shadow-gray-200">
              <Download size={18} />
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center px-4 py-3 gap-3 focus-within:border-blue-500/30 transition-all">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search by patient name or transaction ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-medium text-gray-900 placeholder:text-gray-300 w-full"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-6 rounded-2xl border shadow-sm flex items-center gap-2 text-sm font-semibold transition-all ${showFilters ? 'bg-gray-900 text-white border-gray-900' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'}`}
            >
              <Filter size={18} />
              Filters
            </button>
          </div>

          {showFilters && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2"
            >
              {['All', 'Cash', 'Card', 'Online'].map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all border ${selectedType === type ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-white text-gray-400 border-gray-50 hover:bg-gray-50'}`}
                >
                  {type}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-[3.5rem] p-10 border border-gray-100 shadow-sm min-h-[600px]">
        <div className="flex items-center justify-between mb-10">
          <h4 className="text-gray-900 text-xl font-medium">Detailed Recap</h4>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{filteredTransactions.length} Total Records</span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-[400px]">
            <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : filteredTransactions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredTransactions.map((txn, i) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/doctor/patient-finance/${txn.patientId}`)}
                className="flex items-center justify-between p-6 rounded-[2rem] bg-gray-50/50 border border-gray-100 hover:bg-gray-100 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${txn.bg} flex items-center justify-center font-bold text-xs`} style={{ color: txn.color }}>
                    {txn.type === 'Card' ? <CreditCard size={20} /> : txn.type === 'Cash' ? <Banknote size={20} /> : <Globe size={20} />}
                  </div>
                  <div>
                    <p className="text-gray-900 text-base font-medium leading-none mb-2">{txn.name}</p>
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
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                    <p className="text-[9px] font-bold text-emerald-400/90 uppercase tracking-widest">{txn.status}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px] text-center">
            <div className="w-20 h-20 rounded-[2.5rem] bg-gray-50 flex items-center justify-center text-gray-200 mb-6">
              <Search size={40} />
            </div>
            <h3 className="text-gray-900 text-lg font-medium">No Transactions Found</h3>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllTransactions;
