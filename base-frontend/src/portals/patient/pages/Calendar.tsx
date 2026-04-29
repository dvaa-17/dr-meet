import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  User,
  Target
} from 'lucide-react';

interface Event {
  id: string;
  type: 'appointment' | 'medicine' | 'growth';
  title: string;
  time: string;
  doctor?: string;
  color: string;
}

const AgendaItem: React.FC<{ event: Event }> = ({ event }) => (
  <div className="p-5 bg-white border border-gray-100 rounded-[2rem] shadow-sm flex items-center gap-4 active:scale-[0.98] transition-all">
    <div className={`w-12 h-12 rounded-2xl ${event.color} bg-opacity-10 flex items-center justify-center shrink-0`}>
      {event.type === 'appointment' && <User size={20} className="text-blue-500" />}
      {event.type === 'medicine' && <Target size={20} className="text-green-500" />}
      {event.type === 'growth' && <Activity size={20} className="text-orange-500" />}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex justify-between items-center mb-1">
        <h4 className="font-[500] text-gray-900 text-[14px] truncate">{event.title}</h4>
        <span className="text-[9px] font-[500] uppercase text-gray-400">{event.time}</span>
      </div>
      {event.doctor && <p className="text-[10px] font-bold text-gray-400 uppercase">{event.doctor}</p>}
    </div>
  </div>
);

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 10)); // March 2026
  const [selectedDate, setSelectedDate] = useState<number | null>(10);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const events: Record<number, Event[]> = {
    10: [
      { id: '1', type: 'appointment', title: 'Monthly Checkup', time: '10:30 AM', doctor: 'Dr. Sarah Wilson', color: 'bg-blue-500' },
      { id: '2', type: 'medicine', title: 'Paracetamol 500', time: '02:00 PM', color: 'bg-green-500' }
    ],
    12: [
      { id: '3', type: 'appointment', title: 'Expert Consultation', time: '04:00 PM', doctor: 'Dr. Michael Chen', color: 'bg-blue-500' }
    ],
    15: [
      { id: '4', type: 'growth', title: 'Weight & BMI Update', time: '09:00 AM', color: 'bg-orange-500' }
    ]
  };

  const days = [];
  const totalDays = daysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = firstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= totalDays; i++) days.push(i);

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  return (
    <div className="flex flex-col h-full relative">
      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">Calendar</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">Timeline & Agenda</p>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
          <button onClick={prevMonth} className="p-1.5 bg-white rounded-xl shadow-sm"><ChevronLeft size={16} /></button>
          <span className="text-[10px] font-[500] uppercase text-gray-900 px-1">{monthNames[currentDate.getMonth()]}</span>
          <button onClick={nextMonth} className="p-1.5 bg-white rounded-xl shadow-sm"><ChevronRight size={16} /></button>
        </div>
      </section>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-12">
        {/* Simple Calendar Grid */}
        <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm p-6">
          <div className="grid grid-cols-7 mb-6">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
              <div key={d} className="text-center text-[10px] font-[500] text-gray-300 uppercase">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-4">
            {days.map((day, idx) => (
              <div key={idx} className="flex justify-center">
                {day && (
                  <button
                    onClick={() => setSelectedDate(day)}
                    className={`w-10 h-10 rounded-2xl flex flex-col items-center justify-center transition-all relative
                                    ${selectedDate === day ? 'bg-brand-primary text-white shadow-lg' : 'text-gray-900 hover:bg-gray-50'}`}
                  >
                    <span className={`text-xs font-[500] ${selectedDate === day ? 'text-white' : 'text-gray-900'}`}>{day}</span>
                    {events[day] && (
                      <div className="flex gap-0.5 mt-0.5">
                        {events[day].slice(0, 3).map(e => (
                          <div key={e.id} className={`w-1 h-1 rounded-full ${selectedDate === day ? 'bg-white' : 'bg-brand-primary'}`} />
                        ))}
                      </div>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Date Agenda */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-[500] text-gray-400 uppercase ml-2  flex items-center justify-between">
            <span>Agenda for {selectedDate} {monthNames[currentDate.getMonth()]}</span>
            {events[selectedDate || 0] && <span className="text-brand-primary">{events[selectedDate || 0]?.length} Tasks</span>}
          </h3>
          <div className="space-y-3">
            {selectedDate && events[selectedDate] ? events[selectedDate].map((event) => (
              <AgendaItem key={event.id} event={event} />
            )) : (
              <div className="py-12 bg-gray-50/50 rounded-[2.5rem] border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-300">
                <CalendarIcon size={32} strokeWidth={1} className="mb-2" />
                <p className="text-[10px] font-[500] uppercase">No scheduled activities</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-[500] text-[10px] uppercase shadow-xl flex items-center justify-center gap-2">
          <Plus size={18} /> Schedule New Event
        </button>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

// Dummy Activity Icon
const Activity = (props: any) => <User {...props} />

export default Calendar;
