import React, { useState } from 'react';
import { TrashIcon, EditIcon, ClockIcon } from '../icons/Icons';

export default function EventList({ events, selectedDate, onEditEvent, onDeleteEvent, isDetailView = false }) {
  const [showTimeSlots, setShowTimeSlots] = useState(true);

  const colorClasses = {
    red: 'border-l-4 border-red-400 bg-red-50',
    blue: 'border-l-4 border-blue-400 bg-blue-50',
    green: 'border-l-4 border-green-400 bg-green-50',
    purple: 'border-l-4 border-purple-400 bg-purple-50',
    yellow: 'border-l-4 border-yellow-400 bg-yellow-50',
    pink: 'border-l-4 border-pink-400 bg-pink-50',
  };

  const colorDots = {
    red: 'bg-red-400',
    blue: 'bg-blue-400',
    green: 'bg-green-400',
    purple: 'bg-purple-400',
    yellow: 'bg-yellow-400',
    pink: 'bg-pink-400',
  };

  // Generate 24 hours
  const generateTimeSlots = () => {
    const slots = [];
    for (let i = 0; i < 24; i++) {
      const hour = i % 12 || 12;
      const period = i < 12 ? 'AM' : 'PM';
      const timeString = `${hour.toString().padStart(2, '0')}:00 ${period}`;
      slots.push({
        time: timeString,
        hour: i,
        display: `${hour}:00 ${period}`
      });
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Check if a time slot has an event
  const hasEventAtTime = (timeString) => {
    return events.some(e => e.time === timeString);
  };

  const handleTimeSlotClick = (timeString) => {
    const newEvent = {
      title: '',
      time: timeString,
      description: '',
      color: 'blue',
      date: selectedDate
    };
    onEditEvent(newEvent);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 h-full animate-slide-in flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-1">
          {selectedDate.toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'short', 
            day: 'numeric' 
          })}
        </h3>
        <p className="text-gray-500 text-sm">
          {events.length} {events.length === 1 ? 'event' : 'events'}
        </p>
      </div>

      {/* Toggle Button */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setShowTimeSlots(false)}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
            !showTimeSlots 
              ? 'bg-blue-500 text-white shadow-lg' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          📋 Events
        </button>
        <button
          onClick={() => setShowTimeSlots(true)}
          className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
            showTimeSlots 
              ? 'bg-blue-500 text-white shadow-lg' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          ⏰ Time Slots
        </button>
      </div>

      {/* Events List View */}
      {!showTimeSlots ? (
        <div className="space-y-3 max-h-96 overflow-y-auto flex-1">
          {events.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-gray-500">No events scheduled</p>
              <p className="text-gray-400 text-sm mt-1">Click the day to add an event</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div
                key={event.id}
                className={`p-4 rounded-lg hover:shadow-md transition-all duration-300 animate-fade-in cursor-pointer group ${colorClasses[event.color] || colorClasses.blue}`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-3 h-3 rounded-full ${colorDots[event.color] || colorDots.blue}`}></div>
                      <h4 className="font-semibold text-gray-800 truncate group-hover:text-blue-600 transition-colors">
                        {event.title}
                      </h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-1 ml-5">⏰ {event.time}</p>
                    {event.description && (
                      <p className="text-sm text-gray-600 ml-5 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditEvent(event);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200 transform hover:scale-110"
                      title="Edit event"
                    >
                      <EditIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEvent(event.id);
                      }}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200 transform hover:scale-110"
                      title="Delete event"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Time Slots View */
        <div className="flex-1 overflow-y-auto space-y-1">
          {timeSlots.map((slot, index) => {
            const hasEvent = hasEventAtTime(slot.time);
            const slotEvent = events.find(e => e.time === slot.time);
            
            return (
              <div
                key={slot.hour}
                className={`p-3 rounded-lg border-2 transition-all duration-300 animate-fade-in cursor-pointer group hover:shadow-md ${
                  hasEvent
                    ? 'border-green-400 bg-green-50'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
                }`}
                style={{ animationDelay: `${index * 20}ms` }}
              >
                {hasEvent && slotEvent ? (
                  // Booked Slot
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-2 h-2 rounded-full ${colorDots[slotEvent.color] || colorDots.blue}`}></div>
                        <p className="font-semibold text-sm text-gray-800">{slot.display}</p>
                        <span className="text-xs bg-green-400 text-white px-2 py-0.5 rounded-full">Booked</span>
                      </div>
                      <p className="text-sm text-gray-700 ml-4 font-medium">{slotEvent.title}</p>
                      {slotEvent.description && (
                        <p className="text-xs text-gray-600 ml-4 truncate">{slotEvent.description}</p>
                      )}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEvent(slotEvent);
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors duration-200"
                        title="Edit"
                      >
                        <EditIcon className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteEvent(slotEvent.id);
                        }}
                        className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors duration-200"
                        title="Delete"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  // Available Slot
                  <button
                    onClick={() => handleTimeSlotClick(slot.time)}
                    className="w-full text-left flex items-center justify-between group/btn"
                  >
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-gray-600 group-hover/btn:text-blue-600 transition-colors">
                        {slot.display}
                      </p>
                      <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full opacity-0 group-hover/btn:opacity-100 transition-opacity">
                        Available
                      </span>
                    </div>
                    <span className="text-lg opacity-0 group-hover/btn:opacity-100 transition-opacity">➕</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
