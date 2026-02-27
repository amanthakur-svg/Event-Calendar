import React, { useState, useRef, useEffect } from 'react';
import { CloseIcon } from '../icons/Icons';

export default function TimePicker({ isOpen, onClose, onSelect, label, initialTime = '00:00', minMinutes = null, maxMinutes = null }) {
  const parseInitial = (timeStr) => {
    if (!timeStr) return { h: 0, m: 0 };
    const parts = timeStr.trim().split(' ');
    if (parts.length === 2) {
      const time = parts[0];
      const [h, m] = time.split(':').map(Number);
      return {
        h: Number.isNaN(h) ? 0 : h,
        m: Number.isNaN(m) ? 0 : m
      };
    }
    const [h, m] = timeStr.split(':').map(Number);
    return {
      h: Number.isNaN(h) ? 0 : h,
      m: Number.isNaN(m) ? 0 : m
    };
  };

  const initialParsed = parseInitial(initialTime);
  const [hours, setHours] = useState(initialParsed.h);
  const [minutes, setMinutes] = useState(initialParsed.m);
  const [manualInput, setManualInput] = useState(
    `${String(initialParsed.h).padStart(2, '0')}:${String(initialParsed.m).padStart(2, '0')}`
  );
  
  const hoursScrollRef = useRef(null);
  const minutesScrollRef = useRef(null);

  const hoursArray = Array.from({ length: 24 }, (_, i) => i);
  const minutesArray = [0, 15, 30, 45];

  useEffect(() => {
    const parsed = parseInitial(initialTime);
    setHours(parsed.h);
    setMinutes(parsed.m);
    setManualInput(`${String(parsed.h).padStart(2, '0')}:${String(parsed.m).padStart(2, '0')}`);

    if (minMinutes !== null || maxMinutes !== null) {
      const currentTotal = hours * 60 + minutes;
      let nextTotal = currentTotal;
      if (minMinutes !== null && nextTotal < minMinutes) {
        nextTotal = minMinutes;
      }
      if (maxMinutes !== null && nextTotal > maxMinutes) {
        nextTotal = maxMinutes;
      }
      if (nextTotal !== currentTotal) {
        const nextHour = Math.floor(nextTotal / 60);
        const nextMinute = nextTotal % 60;
        setHours(nextHour);
        setMinutes(nextMinute);
      }
    }
    if (hoursScrollRef.current) {
      const scrollHeight = hours * 48; // Each item is roughly 48px
      hoursScrollRef.current.scrollTop = scrollHeight;
    }
    if (minutesScrollRef.current) {
      const minuteIndex = minutesArray.indexOf(minutes);
      const index = minuteIndex === -1 ? 0 : minuteIndex;
      const scrollHeight = index * 48;
      minutesScrollRef.current.scrollTop = scrollHeight;
    }
  }, [isOpen]);

  const handleHourScroll = (e) => {
    const scrollPos = e.target.scrollTop;
    const itemHeight = 48;
    const selectedIndex = Math.round(scrollPos / itemHeight);
    let idx = Math.max(0, Math.min(23, selectedIndex));
    if (minMinutes !== null) {
      const minHour = Math.floor(minMinutes / 60);
      if (idx < minHour) idx = minHour;
    }
    if (maxMinutes !== null) {
      const maxHour = Math.floor(maxMinutes / 60);
      if (idx > maxHour) idx = maxHour;
    }
    setHours(idx);
  };

  const handleMinuteScroll = (e) => {
    const scrollPos = e.target.scrollTop;
    const itemHeight = 48;
    const selectedIndex = Math.round(scrollPos / itemHeight);
    let idx = Math.max(0, Math.min(minutesArray.length - 1, selectedIndex));
    const minuteValue = minutesArray[idx];
    if (minMinutes !== null) {
      const minHour = Math.floor(minMinutes / 60);
      const minMinute = minMinutes % 60;
      if (hours === minHour && minuteValue < minMinute) {
        const allowed = minutesArray.find(m => m >= minMinute);
        if (allowed !== undefined) {
          setMinutes(allowed);
          return;
        }
      }
    }
    if (maxMinutes !== null) {
      const maxHour = Math.floor(maxMinutes / 60);
      const maxMinute = maxMinutes % 60;
      if (hours === maxHour && minuteValue > maxMinute) {
        const allowedReversed = [...minutesArray].reverse().find(m => m <= maxMinute);
        if (allowedReversed !== undefined) {
          setMinutes(allowedReversed);
          return;
        }
      }
    }
    setMinutes(minuteValue);
  };

  const handleHourClick = (hour) => {
    if (minMinutes !== null) {
      const minHour = Math.floor(minMinutes / 60);
      if (hour < minHour) return;
    }
    if (maxMinutes !== null) {
      const maxHour = Math.floor(maxMinutes / 60);
      if (hour > maxHour) return;
    }
    setHours(hour);
    setManualInput(`${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
    if (hoursScrollRef.current) {
      const scrollHeight = hour * 48;
      hoursScrollRef.current.scrollTop = scrollHeight;
    }
  };

  const handleMinuteClick = (minute) => {
    if (minMinutes !== null) {
      const minHour = Math.floor(minMinutes / 60);
      const minMinute = minMinutes % 60;
      if (hours === minHour && minute < minMinute) return;
    }
    if (maxMinutes !== null) {
      const maxHour = Math.floor(maxMinutes / 60);
      const maxMinute = maxMinutes % 60;
      if (hours === maxHour && minute > maxMinute) return;
    }
    setMinutes(minute);
    setManualInput(`${String(hours).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    if (minutesScrollRef.current) {
      const idx = minutesArray.indexOf(minute);
      const index = idx === -1 ? 0 : idx;
      const scrollHeight = index * 48;
      minutesScrollRef.current.scrollTop = scrollHeight;
    }
  };

  const handleSelect = () => {
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    onSelect(timeString);
    onClose();
  };

  const handleManualChange = (e) => {
    const value = e.target.value;
    setManualInput(value);
    const cleaned = value.trim();
    if (!cleaned) return;
    const parts = cleaned.split(' ');
    let h = 0;
    let m = 0;
    if (parts.length === 2) {
      const time = parts[0];
      let [ph, pm] = time.split(':').map(Number);
      if (Number.isNaN(ph)) return;
      const period = parts[1].toUpperCase();
      if (period === 'PM' && ph !== 12) ph += 12;
      if (period === 'AM' && ph === 12) ph = 0;
      h = ph;
      m = Number.isNaN(pm) ? 0 : pm;
    } else {
      const [ph, pm] = cleaned.split(':').map(Number);
      if (Number.isNaN(ph)) return;
      h = ph;
      m = Number.isNaN(pm) ? 0 : pm;
    }
    if (h < 0 || h > 23 || m < 0 || m > 59) return;
    if (m % 15 !== 0) return;
    if (minMinutes !== null || maxMinutes !== null) {
      const total = h * 60 + m;
      if (minMinutes !== null && total < minMinutes) return;
      if (maxMinutes !== null && total > maxMinutes) return;
    }
    setHours(h);
    setMinutes(m);
    if (hoursScrollRef.current) {
      hoursScrollRef.current.scrollTop = h * 48;
    }
    if (minutesScrollRef.current) {
      const idx = minutesArray.indexOf(m);
      const index = idx === -1 ? 0 : idx;
      minutesScrollRef.current.scrollTop = index * 48;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 animate-bounce-in">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold">{label}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-blue-700 rounded-lg transition-colors duration-200"
            aria-label="Close"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Time Display */}
        <div className="px-6 py-6 text-center bg-gradient-to-b from-blue-50 to-white border-b-2 border-blue-100">
          <div className="text-5xl font-bold text-gray-800 tracking-wider font-mono">
            <span className="text-blue-600">{String(hours).padStart(2, '0')}</span>
            <span className="text-gray-400 mx-2">:</span>
            <span className="text-blue-600">{String(minutes).padStart(2, '0')}</span>
          </div>
          <p className="text-gray-500 text-sm mt-2">Hour : Minute</p>
          <div className="mt-3 flex justify-center">
            <input
              type="text"
              value={manualInput}
              onChange={handleManualChange}
              className="px-4 py-2 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-mono bg-white shadow-sm"
              placeholder="HH:MM or HH:MM AM/PM"
            />
          </div>
        </div>

        {/* Scrollable Time Pickers */}
        <div className="p-6">
          <div className="flex gap-6 justify-center items-stretch">
            {/* Hours Picker */}
            <div className="flex flex-col items-center">
              <p className="text-sm font-semibold text-gray-600 mb-3">Hour</p>
              <div className="relative bg-gradient-to-b from-blue-50 to-gray-50 rounded-xl border-2 border-blue-200 overflow-hidden">
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-blue-200 via-transparent to-blue-200 opacity-30"></div>
                
                <div
                  ref={hoursScrollRef}
                  onScroll={handleHourScroll}
                  className="h-64 w-24 overflow-y-scroll scroll-smooth relative"
                  style={{
                    scrollBehavior: 'smooth',
                    scrollSnapType: 'y mandatory'
                  }}
                >
                  <div className="pt-24"></div>
                  {hoursArray.map((hour) => (
                    <div
                      key={hour}
                      onClick={() => handleHourClick(hour)}
                      className={`h-12 flex items-center justify-center text-xl font-bold transition-all duration-300 scroll-snap-align-center transform ${
                        hours === hour
                          ? 'text-blue-600 scale-125 bg-blue-100 rounded-lg'
                          : 'text-gray-400 scale-100 hover:text-gray-600'
                      } ${
                        (minMinutes !== null && hour < Math.floor(minMinutes / 60)) ||
                        (maxMinutes !== null && hour > Math.floor(maxMinutes / 60))
                          ? 'opacity-40 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      {String(hour).padStart(2, '0')}
                    </div>
                  ))}
                  <div className="pb-24"></div>
                </div>
              </div>
            </div>

            {/* Minutes Picker */}
            <div className="flex flex-col items-center">
              <p className="text-sm font-semibold text-gray-600 mb-3">Minute</p>
              <div className="relative bg-gradient-to-b from-purple-50 to-gray-50 rounded-xl border-2 border-purple-200 overflow-hidden">
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-purple-200 via-transparent to-purple-200 opacity-30"></div>
                
                <div
                  ref={minutesScrollRef}
                  onScroll={handleMinuteScroll}
                  className="h-64 w-24 overflow-y-scroll scroll-smooth relative"
                  style={{
                    scrollBehavior: 'smooth',
                    scrollSnapType: 'y mandatory'
                  }}
                >
                  <div className="pt-24"></div>
                  {minutesArray.map((minute) => (
                    <div
                      key={minute}
                      onClick={() => handleMinuteClick(minute)}
                      className={`h-12 flex items-center justify-center text-xl font-bold transition-all duration-300 scroll-snap-align-center transform ${
                        minutes === minute
                          ? 'text-purple-600 scale-125 bg-purple-100 rounded-lg'
                          : 'text-gray-400 scale-100 hover:text-gray-600'
                      } ${
                        (minMinutes !== null &&
                          hours === Math.floor(minMinutes / 60) &&
                          minute < (minMinutes % 60)) ||
                        (maxMinutes !== null &&
                          hours === Math.floor(maxMinutes / 60) &&
                          minute > (maxMinutes % 60))
                          ? 'opacity-40 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      {String(minute).padStart(2, '0')}
                    </div>
                  ))}
                  <div className="pb-24"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Highlight Line */}
        <div className="absolute left-0 right-0 flex justify-center pointer-events-none">
          <div className="w-96 h-12 border-t-2 border-b-2 border-blue-300 opacity-20"></div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 p-6 bg-gray-50 rounded-b-2xl border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleSelect}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            Select
          </button>
        </div>
      </div>
    </div>
  );
}
