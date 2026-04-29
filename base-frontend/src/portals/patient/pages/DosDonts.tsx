import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Apple,
  Activity,
  Moon,
  Pill,
  Info
} from 'lucide-react';

interface Advice {
  id: string;
  type: 'do' | 'dont';
  title: string;
  description: string;
  category: 'Diet' | 'Activity' | 'Sleep' | 'Medicine';
}

const DosDonts: React.FC = () => {
  const [searchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const adviceList: Advice[] = [
    { id: '1', type: 'do', category: 'Diet', title: 'Stay Hydrated', description: 'Drink at least 8-10 glasses of water daily.' },
    { id: '2', type: 'dont', category: 'Diet', title: 'Processed Sugars', description: 'Avoid carbonated drinks and sugary snacks.' },
    { id: '3', type: 'do', category: 'Activity', title: 'Light Walking', description: 'Aim for a 30-minute brisk walk daily.' },
    { id: '4', type: 'dont', category: 'Activity', title: 'Strenuous Exercise', description: 'Avoid heavy weightlifting after meals.' },
    { id: '5', type: 'do', category: 'Sleep', title: 'Consistent Routine', description: 'Go to bed at the same time every day.' },
    { id: '6', type: 'dont', category: 'Medicine', title: 'Self-Medication', description: 'Consult your doctor before taking antibiotics.' }
  ];

  const categories = ['All', 'Diet', 'Activity', 'Sleep', 'Medicine'];

  const filtered = adviceList.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full relative">
      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Guidelines</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">Care & Wellness</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-brand-primary">
          <Info size={20} />
        </div>
      </section>

      {/* Category Scroll */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 shrink-0">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-3 rounded-2xl text-[10px] font-[500] uppercase transition-all whitespace-nowrap
              ${activeCategory === cat ? 'bg-brand-primary text-white shadow-lg shadow-blue-100' : 'bg-white text-gray-400 border border-gray-50'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-12">
        {/* DO Section */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-[500] text-green-500 uppercase ml-2  flex items-center gap-2">
            <CheckCircle2 size={12} /> Positive Habits
          </h3>
          <div className="space-y-3">
            {filtered.filter(a => a.type === 'do').map((item) => (
              <div key={item.id} className="p-6 bg-white border border-gray-50 rounded-[2.5rem] shadow-sm flex items-start gap-4 active:scale-[0.98] transition-all">
                <div className="w-10 h-10 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center shrink-0">
                  {item.category === 'Diet' && <Apple size={18} />}
                  {item.category === 'Activity' && <Activity size={18} />}
                  {item.category === 'Sleep' && <Moon size={18} />}
                  {item.category === 'Medicine' && <Pill size={18} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-[500] text-gray-900 text-[14px]">{item.title}</h4>
                    <span className="text-[8px] font-[500] uppercase text-gray-400">{item.category}</span>
                  </div>
                  <p className="text-[11px] font-bold text-gray-400 leading-relaxed uppercase">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DONT Section */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-[500] text-red-500 uppercase ml-2  flex items-center gap-2">
            <XCircle size={12} /> Avoid These
          </h3>
          <div className="space-y-3">
            {filtered.filter(a => a.type === 'dont').map((item) => (
              <div key={item.id} className="p-6 bg-gray-50/50 border border-gray-100 rounded-[2.5rem] flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-400 flex items-center justify-center shrink-0">
                  <XCircle size={18} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-[500] text-gray-900 text-[14px]">{item.title}</h4>
                  </div>
                  <p className="text-[11px] font-bold text-gray-400 leading-relaxed uppercase">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default DosDonts;
