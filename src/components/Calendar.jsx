import React, { useState, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons/Icons';

export default function Calendar({ events, selectedDate, onDateSelect }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [daysInMonth, setDaysInMonth] = useState([]);

  useEffect(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysCount = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysCount; i++) {
      days.push(new Date(year, month, i));
    }
    setDaysInMonth(days);
  }, [currentMonth]);

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getEventsForDate = (date) => {
    return events.filter(e => e.date.toDateString() === date.toDateString());
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-gradient-to-br from-white via-blue-50 to-white rounded-3xl shadow-2xl p-6 sm:p-8 animate-slide-in border border-blue-100 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent animate-fade-in">📅 {monthName}</h2>
          <p className="text-xs text-gray-500 mt-1 animate-slide-up" style={{animationDelay: '0.1s'}}>Select a date to manage teams</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={previousMonth}
            className="group p-3 bg-gradient-to-br from-blue-100 to-blue-50 hover:from-blue-200 hover:to-blue-100 rounded-2xl transition-all duration-300 hover:scale-125 transform shadow-lg hover:shadow-xl hover:-rotate-12 active:scale-95 relative overflow-hidden"
            aria-label="Previous month"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="relative z-10"><ChevronLeftIcon className="w-5 h-5 text-blue-600" /></div>
          </button>
          <button
            onClick={nextMonth}
            className="group p-3 bg-gradient-to-br from-purple-100 to-purple-50 hover:from-purple-200 hover:to-purple-100 rounded-2xl transition-all duration-300 hover:scale-125 transform shadow-lg hover:shadow-xl hover:rotate-12 active:scale-95 relative overflow-hidden"
            aria-label="Next month"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="relative z-10"><ChevronRightIcon className="w-5 h-5 text-purple-600" /></div>
          </button>
        </div>
      </div>

      {/* Week days */}
      <div className="grid grid-cols-7 gap-2 mb-4 relative z-10">
        {weekDays.map((day, idx) => (
          <div key={day} className="text-center font-bold text-gray-700 py-3 text-sm sm:text-base animate-slide-up" style={{animationDelay: `${idx * 0.05}s`}}>
            <span className="inline-block px-3 py-1 rounded-lg bg-gradient-to-r from-blue-100 to-purple-100 hover:from-blue-200 hover:to-purple-200 transition-all duration-300 cursor-default hover:shadow-lg transform hover:scale-110">
              {day}
            </span>
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-2 sm:gap-3 relative z-10">
        {daysInMonth.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="aspect-square"></div>;
          }

          const dayEvents = getEventsForDate(date);
          const today = isToday(date);
          const selected = isSelected(date);

          return (
            <button
              key={date.toISOString()}
              onClick={() => onDateSelect(date)}
              className={`aspect-square p-2 sm:p-3 rounded-2xl border-2 transition-all duration-300 transform relative overflow-hidden group animate-scale-in
                ${selected ? 'border-blue-500 shadow-2xl ring-4 ring-blue-200 scale-105 bg-gradient-to-br from-blue-100 to-blue-50' : 'border-gray-200 hover:border-blue-400'}
                ${today && !selected ? 'border-green-500 bg-gradient-to-br from-green-100 to-white shadow-lg hover:shadow-xl' : ''}
                ${!selected && !today ? 'hover:shadow-2xl hover:scale-110 hover:ring-4 hover:ring-blue-200 hover:bg-gradient-to-br hover:from-blue-50 hover:to-white' : ''}
              `}
              style={{ animationDelay: `${(index % 7) * 0.05}s` }}
            >
              {/* Animated background blob */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-300 via-transparent to-purple-300 rounded-full filter blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-300 animate-float" style={{animationDuration: '4s'}}></div>
              </div>

              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl"></div>
              
              <div className="relative z-10 h-full flex flex-col items-center justify-center">
                <div className={`text-xs sm:text-sm font-bold transition-all duration-300 group-hover:scale-125 origin-top-left ${today ? 'text-green-600 group-hover:text-green-700' : selected ? 'text-blue-600' : 'text-gray-700 group-hover:text-blue-600'}`}>
                  {date.getDate()}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
