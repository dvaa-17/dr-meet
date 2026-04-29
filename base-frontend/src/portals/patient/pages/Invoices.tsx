import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Search,
  CreditCard,
  FileText,
  Printer,
  ChevronRight,
  X,
  Receipt
} from 'lucide-react';

interface InvoiceItem {
  description: string;
  amount: number;
}

interface Invoice {
  id: string;
  date: string;
  doctor: string;
  service: string;
  amount: number;
  status: 'Paid' | 'Pending';
  items: InvoiceItem[];
}

const InvoiceDetails: React.FC<{ invoice: Invoice; onClose: () => void }> = ({ invoice, onClose }) => {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 bg-white z-[100] flex flex-col pt-4 overflow-hidden"
    >
      <div className="px-8 flex items-center justify-between mb-8 shrink-0">
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <X size={20} />
        </button>
        <div className="text-center">
          <h2 className="text-lg font-[500] text-gray-900 leading-tight">Digital Invoice</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">{invoice.id}</p>
        </div>
        <button className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-brand-primary">
          <Printer size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-10 space-y-8">
        <div className="p-8 bg-gray-900 text-white rounded-[2.5rem] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/20 rounded-full -mr-16 -mt-16 blur-2xl" />
          <p className="text-[10px] font-[500] text-white/40 uppercase mb-2">Total Amount</p>
          <h3 className="text-4xl font-[500]">₹{invoice.amount.toLocaleString('en-IN')}</h3>
          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <span className="text-[11px] font-[500] uppercase ">{invoice.status}</span>
            </div>
            <p className="text-[11px] font-bold text-white/40">{invoice.date}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-2">Billing Breakdown</h4>
          <div className="bg-white border border-gray-100 rounded-[2.2rem] shadow-sm overflow-hidden divide-y divide-gray-50">
            {invoice.items.map((item, idx) => (
              <div key={idx} className="p-5 flex justify-between items-center">
                <p className="text-[13px] font-bold text-gray-700">{item.description}</p>
                <p className="text-[13px] font-[500] text-gray-900">₹{item.amount}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-gray-400 shadow-sm shrink-0">
            <CreditCard size={20} />
          </div>
          <div>
            <p className="text-[10px] font-[500] text-gray-400 uppercase">Paid via</p>
            <p className="text-xs font-[500] text-gray-900 mt-0.5">UPI / Net Banking</p>
          </div>
        </div>

        <button className="w-full py-5 bg-brand-primary text-white rounded-[2rem] font-[500] text-xs uppercase shadow-xl hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-2">
          <Download size={18} /> Download Statement
        </button>
      </div>
    </motion.div>
  );
};

const Invoices: React.FC = () => {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const invoices: Invoice[] = [
    {
      id: 'INV-2026-001',
      date: 'March 08, 2026',
      doctor: 'Dr. Sarah Wilson',
      service: 'General Consultation',
      amount: 1500,
      status: 'Paid',
      items: [
        { description: 'Consultation Fee', amount: 800 },
        { description: 'Lab Reports Analysis', amount: 400 },
        { description: 'Admin Charges', amount: 300 }
      ]
    },
    {
      id: 'INV-2026-002',
      date: 'Feb 24, 2026',
      doctor: 'Dr. Michael Chen',
      service: 'Gastro Consulting',
      amount: 1200,
      status: 'Paid',
      items: [
        { description: 'Expert Consultation', amount: 1000 },
        { description: 'Follow-up', amount: 200 }
      ]
    }
  ];

  const filtered = invoices.filter(inv =>
    inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.doctor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full relative">
      <AnimatePresence>
        {selectedInvoice && (
          <InvoiceDetails
            invoice={selectedInvoice}
            onClose={() => setSelectedInvoice(null)}
          />
        )}
      </AnimatePresence>

      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Billing</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">Manage Statements</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
          <Receipt size={20} />
        </div>
      </section>

      <div className="mb-6 relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-primary" size={18} />
        <input
          type="text"
          placeholder="Search invoice number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white pl-14 pr-6 py-4 rounded-2xl border border-gray-50 focus:border-brand-primary/50 focus:ring-0 shadow-sm transition-all font-bold text-sm text-gray-900"
        />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-10">
        <AnimatePresence mode="popLayout">
          {filtered.map((inv) => (
            <motion.div
              key={inv.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setSelectedInvoice(inv)}
              className="bg-white p-5 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer group hover:border-brand-primary/20"
            >
              <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-brand-primary shadow-inner shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                <FileText size={24} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-[500] text-gray-900 text-[15px] truncate">{inv.id}</h4>
                  <h4 className="font-[500] text-gray-900 text-[15px]">₹{inv.amount}</h4>
                </div>
                <div className="flex items-center justify-between text-gray-400 font-bold text-[10px] uppercase">
                  <span className="flex items-center gap-1.5 leading-none">{inv.doctor}</span>
                  <span className="flex items-center gap-1.5 leading-none">{inv.date}</span>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:text-brand-primary transition-colors">
                <ChevronRight size={16} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Invoices;
