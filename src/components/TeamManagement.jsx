import React, { useState, useMemo, useEffect, useRef } from 'react';
import { TrashIcon, PlusIcon } from '../icons/Icons';
import TimePicker from './TimePicker';
import BillModal from './BillModal';

const ALL_TEAMS = [
  'Team1', 'Team2', 'Team3', 'Team4', 'Team5',
  'Team6', 'Team7', 'Team8', 'Team9', 'Team10',
  'Team11', 'Team12', 'Team13', 'Team14'
];

export default function TeamManagement({
  selectedDate,
  teams,
  clients,
  onAddTeamMember,
  onRemoveTeamMember,
  onUpdateTeamMember,
  totalTeamsCount,
  onTotalTeamsCountChange,
  customTeams,
  onCustomTeamsChange
}) {
  const [newCustomTeamName, setNewCustomTeamName] = useState('');
  const [newCustomTeamTotal, setNewCustomTeamTotal] = useState(1);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamPlace, setNewTeamPlace] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [newFloor, setNewFloor] = useState('');
  const [newHouseNo, setNewHouseNo] = useState('');
  const [newTeamTimeFrom, setNewTeamTimeFrom] = useState('');
  const [newTeamTimeTo, setNewTeamTimeTo] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newAgentName, setNewAgentName] = useState('');
  const [newSource, setNewSource] = useState('');
  const [newClientMobile, setNewClientMobile] = useState('');
  const [newBookingStatus, setNewBookingStatus] = useState('');
  const [newServiceType, setNewServiceType] = useState('');
  const [newEmployeeName1, setNewEmployeeName1] = useState('');
  const [newHelper, setNewHelper] = useState('');
  const [newRemarks, setNewRemarks] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newPaymentMode, setNewPaymentMode] = useState('');
  const [newChequeNumber, setNewChequeNumber] = useState('');
  const [newBankName, setNewBankName] = useState('');
  const [tanksCount, setTanksCount] = useState(0);
  const [tankCapacities, setTankCapacities] = useState([]);
  const [showTimePickerFrom, setShowTimePickerFrom] = useState(false);
  const [showTimePickerTo, setShowTimePickerTo] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearch, setMobileSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showError, setShowError] = useState(false);
  const [canOverrideError, setCanOverrideError] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [billTeam, setBillTeam] = useState(null);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const allowOverrideAreaOnceRef = useRef(false);
  const [mobilePopupTeam, setMobilePopupTeam] = useState(null);
  const [mobilePopupKey, setMobilePopupKey] = useState('');
  const [mobilePopupError, setMobilePopupError] = useState('');
  const [mobileKeyValid, setMobileKeyValid] = useState(false);

  const places = ['Noida', 'Gurgaon', 'Faridabad', 'East Delhi', 'Central Delhi', 'West Delhi', 'South Delhi', 'North Delhi'];
  const roster = useMemo(() => {
    const fixed = [
      { place: 'Noida', count: 2, prefix: 'Team Noida ' },
      { place: 'Gurgaon', count: 2, prefix: 'Team Gurgaon ' },
      { place: 'West Delhi', count: 2, prefix: 'Team West Delhi ' },
      { place: 'Faridabad', count: 1, prefix: 'Team Faridabad ' }
    ];
    const base = fixed.flatMap(cfg => Array.from({ length: cfg.count }, (_, i) => ({ name: `${cfg.prefix}${i + 1}`, place: cfg.place })));
    const baseCount = 7;
    const sdCount = Math.max(0, totalTeamsCount - baseCount);
    const south = Array.from({ length: sdCount }, (_, i) => ({ name: `Team South Delhi ${i + 1}`, place: 'South Delhi' }));
    return [...base, ...south];
  }, [totalTeamsCount]);
  const rosterNames = useMemo(() => roster.map(r => r.name), [roster]);
  const getTeamPlace = (teamName) => {
    const match = roster.find(r => r.name === teamName);
    return match ? match.place : '';
  };
  const handleAddCustomTeam = (e) => {
    e.preventDefault();
    if (newCustomTeamName.trim() && newCustomTeamTotal > 0) {
      onCustomTeamsChange([...customTeams, { id: Date.now(), name: newCustomTeamName, total: newCustomTeamTotal }]);
      setNewCustomTeamName('');
      setNewCustomTeamTotal(1);
    }
  };

  const handleRemoveCustomTeam = (teamId) => {
    onCustomTeamsChange(customTeams.filter(t => t.id !== teamId));
  };

  const timeToMinutes = (timeStr) => {
    if (!timeStr) return null;
    const parts = timeStr.trim().split(' ');
    if (parts.length === 2) {
      const time = parts[0];
      const period = parts[1].toUpperCase();
      let [hours, minutes] = time.split(':').map(Number);
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      return hours * 60 + (minutes || 0);
    } else {
      const [hours, minutes] = timeStr.split(':').map(Number);
      if (Number.isNaN(hours)) return null;
      return hours * 60 + (minutes || 0);
    }
  };

  const minutesToTimeString = (totalMinutes) => {
    const dayMinutes = 24 * 60;
    const safe = ((totalMinutes % dayMinutes) + dayMinutes) % dayMinutes;
    const h = Math.floor(safe / 60);
    const m = safe % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const addMinutesToTime = (timeStr, minutesToAdd) => {
    const base = timeToMinutes(timeStr);
    if (base === null) return timeStr;
    const total = base + minutesToAdd;
    return minutesToTimeString(total);
  };

  const minutesToLabel = (totalMinutes) => {
    const dayMinutes = 24 * 60;
    const safe = ((totalMinutes % dayMinutes) + dayMinutes) % dayMinutes;
    const hour24 = Math.floor(safe / 60);
    const minute = safe % 60;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    let hour12 = hour24 % 12;
    if (hour12 === 0) hour12 = 12;
    return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
  };

  const hasTimeConflict = (newFrom, newTo, existingFrom, existingTo) => {
    const newStart = timeToMinutes(newFrom);
    const newEnd = timeToMinutes(newTo);
    const existingStart = timeToMinutes(existingFrom);
    const existingEnd = timeToMinutes(existingTo);

    if (newStart === null || newEnd === null || existingStart === null || existingEnd === null) return false;
    if (newStart === existingStart && newEnd === existingEnd) return true;

    return !(newEnd <= existingStart || newStart >= existingEnd);
  };

  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const handleMobileHistoryLoad = () => {
    const mobile = mobileSearch.trim();
    if (!mobile) return;
    const historyMatches = (clients || [])
      .filter(c => String(c.clientMobile || c.mobile || c.id || '').trim() === mobile);
    if (historyMatches.length > 0) {
      const last = historyMatches[0];
      setNewClientName(last.clientName || '');
      setNewAgentName(last.agentName || '');
      setNewSource(last.source || '');
      setNewClientMobile(last.clientMobile || mobile);
      setNewArea(last.area || '');
      setNewLandmark(last.landmark || '');
      setNewFloor(last.floor || '');
      setNewHouseNo(last.houseNo || '');
      setNewServiceType(last.serviceType || '');
      setNewBookingStatus(last.bookingStatus || '');
      setNewAmount(
        typeof last.amount === 'number' && !Number.isNaN(last.amount)
          ? String(last.amount)
          : ''
      );
      setNewPaymentMode(last.paymentMode || '');
      setNewChequeNumber('');
      setNewBankName('');
      setTanksCount(typeof last.tankCount === 'number' ? last.tankCount : 0);
      setTankCapacities(Array.isArray(last.tankCapacities) ? last.tankCapacities : []);
      setNewRemarks(last.remarks || '');
      return;
    }
    const matches = teams
      .filter(t => String(t.clientMobile || '').trim() === mobile);
    if (matches.length === 0) return;
    const sorted = matches.slice().sort((a, b) => {
      const dateA = new Date(a.date || 0);
      const dateB = new Date(b.date || 0);
      const cmpDate = dateA - dateB;
      if (cmpDate !== 0) return cmpDate;
      const tA = timeToMinutes(a.timeFrom || '00:00') || 0;
      const tB = timeToMinutes(b.timeFrom || '00:00') || 0;
      return tA - tB;
    });
    const last = sorted[sorted.length - 1];
    setNewClientName(last.clientName || '');
    setNewAgentName(last.agentName || '');
    setNewSource(last.source || '');
    setNewClientMobile(mobile);
    setNewArea(last.area || '');
    setNewLandmark(last.landmark || '');
    setNewFloor(last.floor || '');
    setNewHouseNo(last.houseNo || '');
    setNewServiceType(last.serviceType || '');
    setNewBookingStatus(last.bookingStatus || '');
    setNewAmount(
      typeof last.amount === 'number' && !Number.isNaN(last.amount)
        ? String(last.amount)
        : ''
    );
    setNewPaymentMode(last.paymentMode || '');
    setNewChequeNumber('');
    setNewBankName('');
    setTanksCount(typeof last.tankCount === 'number' ? last.tankCount : 0);
    setTankCapacities(Array.isArray(last.tankCapacities) ? last.tankCapacities : []);
    setNewRemarks(last.remarks || '');
  };

  const handleAddTeam = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setShowError(false);
    setCanOverrideError(false);

    if (!newTeamName.trim()) {
      setErrorMessage('❌ Please select a team');
      setShowError(true);
      return;
    }

    if (!newTeamPlace) {
      setErrorMessage('❌ Please select a place/area');
      setShowError(true);
      return;
    }

    if (!newArea.trim()) {
      setErrorMessage('❌ Please fill Area');
      setShowError(true);
      return;
    }

    const normalizedNewArea = newArea.trim().toLowerCase();
    const enforceAreaRule = !allowOverrideAreaOnceRef.current;
    if (enforceAreaRule) {
      const teamAreaConflict = dateTeams.find(t => {
        if (t.name !== newTeamName) return false;
        if (editingTeamId && t.id === editingTeamId) return false;
        const existingArea = (t.area || '').toString().trim().toLowerCase();
        if (!existingArea) return false;
        return existingArea !== normalizedNewArea;
      });

      const areaTeamConflict = dateTeams.find(t => {
        const existingArea = (t.area || '').toString().trim().toLowerCase();
        if (!existingArea || existingArea !== normalizedNewArea) return false;
        if (editingTeamId && t.id === editingTeamId) return false;
        return t.name !== newTeamName;
      });

      if (teamAreaConflict && areaTeamConflict) {
        setErrorMessage(
          `❌ ${newTeamName} is already assigned for "${teamAreaConflict.area}". Choose ${areaTeamConflict.name} for "${newArea}".`
        );
        setCanOverrideError(true);
        setShowError(true);
        return;
      }

      if (teamAreaConflict) {
        setErrorMessage(
          `❌ ${newTeamName} is already assigned for "${teamAreaConflict.area}". Choose another team for "${newArea}".`
        );
        setCanOverrideError(true);
        setShowError(true);
        return;
      }

      if (areaTeamConflict) {
        setErrorMessage(
          `❌ ${newTeamName} is working for Area "${newArea}". ${areaTeamConflict.name} is working in this area.`
        );
        setCanOverrideError(true);
        setShowError(true);
        return;
      }
    } else {
      allowOverrideAreaOnceRef.current = false;
    }
    if (!newClientName.trim()) {
      setErrorMessage('❌ Please enter client name');
      setShowError(true);
      return;
    }

    if (!newAgentName.trim()) {
      setErrorMessage('❌ Please enter agent name');
      setShowError(true);
      return;
    }

    if (!newSource.trim()) {
      setErrorMessage('❌ Please enter source');
      setShowError(true);
      return;
    }

    if (!newServiceType) {
      setErrorMessage('❌ Please select service type');
      setShowError(true);
      return;
    }

    if (newAmount && Number.isNaN(Number(newAmount))) {
      setErrorMessage('❌ Amount must be a valid number');
      setShowError(true);
      return;
    }
    
    if (tanksCount > 0) {
      if (tankCapacities.length !== tanksCount || tankCapacities.some(c => !String(c).trim())) {
        setErrorMessage('❌ Please enter capacity for all tanks');
        setShowError(true);
        return;
      }
    }
    
    if (isToday) {
      if (newTeamTimeFrom) {
        const fromMin = timeToMinutes(newTeamTimeFrom);
        if (fromMin !== null && fromMin < nowMin) {
          setErrorMessage('❌ Cannot select a past start time for today');
          setShowError(true);
          return;
        }
      }
      if (newTeamTimeTo) {
        const toMin = timeToMinutes(newTeamTimeTo);
        if (toMin !== null && toMin < nowMin) {
          setErrorMessage('❌ Cannot select a past end time for today');
          setShowError(true);
          return;
        }
      }
    }

    if (newTeamTimeFrom && newTeamTimeTo) {
      const fromMin = timeToMinutes(newTeamTimeFrom);
      const toMin = timeToMinutes(newTeamTimeTo);
      if (fromMin !== null && toMin !== null) {
        if (toMin <= fromMin) {
          setErrorMessage('❌ End time must be after start time');
          setShowError(true);
          return;
        }
        const requiredDiff = newServiceType === 'EAMC' ? 15 : 30;
        if (toMin - fromMin < requiredDiff) {
          setErrorMessage(`❌ Minimum time difference is ${requiredDiff} minutes for this service type`);
          setShowError(true);
          return;
        }
      }

      const conflictingAssignment = dateTeams.find(t => {
        if (t.name !== newTeamName) return false;
        if (t.status !== 'working') return false;
        if (editingTeamId && t.id === editingTeamId) return false;
        return hasTimeConflict(newTeamTimeFrom, newTeamTimeTo, t.timeFrom, t.timeTo);
      });
      if (conflictingAssignment) {
        setErrorMessage(
          `⚠️ ${newTeamName} already has a working slot from ${conflictingAssignment.timeFrom} - ${conflictingAssignment.timeTo}. Time slots cannot overlap!`
        );
        setShowError(true);
        return;
      }

      const travelConflict = dateTeams.find(t => {
        if (t.name !== newTeamName) return false;
        if (t.status !== 'working') return false;
        if (editingTeamId && t.id === editingTeamId) return false;
        if (!t.timeTo) return false;
        const endMin = timeToMinutes(t.timeTo);
        if (endMin === null) return false;
        const blockStart = endMin;
        const blockEnd = endMin + 15;
        const newStartMin = timeToMinutes(newTeamTimeFrom);
        if (newStartMin === null) return false;
        return newStartMin >= blockStart && newStartMin < blockEnd;
      });
      if (travelConflict) {
        setErrorMessage(
          `⚠️ ${newTeamName} needs 15 minutes travel time after ${travelConflict.timeTo}. Start time must be at least 15 minutes later.`
        );
        setShowError(true);
        return;
      }
    }

    const addressParts = [
      newHouseNo,
      newFloor,
      newLandmark,
      newArea
    ].filter(Boolean);
    const composedAddress = addressParts.join(', ');

    const basePayload = {
      name: newTeamName,
      place: newTeamPlace,
      address: composedAddress,
      area: newArea,
      landmark: newLandmark,
      floor: newFloor,
      houseNo: newHouseNo,
      status: newTeamTimeFrom && newTeamTimeTo ? 'working' : 'free',
      timeFrom: newTeamTimeFrom,
      timeTo: newTeamTimeTo,
      clientName: newClientName,
      agentName: newAgentName,
      source: newSource,
      clientMobile: newClientMobile,
      serviceType: newServiceType,
      bookingStatus: newBookingStatus,
      employeeName1: newEmployeeName1,
      helper: newHelper,
      remarks: newRemarks,
      amount: newAmount ? Number(newAmount) : null,
      paymentMode: newPaymentMode || '',
      chequeNumber: newPaymentMode === 'Cheque' ? newChequeNumber : '',
      bankName: newPaymentMode === 'Cheque' ? newBankName : '',
      tankCount: tanksCount,
      tankCapacities: tankCapacities,
      date: selectedDate.toDateString()
    };

    if (editingTeamId) {
      const existing = teams.find(t => t.id === editingTeamId);
      const updatedMember = existing ? { ...existing, ...basePayload } : { ...basePayload, id: editingTeamId };
      onUpdateTeamMember(updatedMember);
    } else {
      onAddTeamMember(basePayload);
    }
    setNewTeamName('');
    setNewTeamPlace('');
    setNewArea('');
    setNewLandmark('');
    setNewFloor('');
    setNewHouseNo('');
    setNewTeamTimeFrom('');
    setNewTeamTimeTo('');
    setNewClientName('');
    setNewAgentName('');
    setNewSource('');
    setNewClientMobile('');
    setNewServiceType('');
    setNewBookingStatus('');
    setNewEmployeeName1('');
    setNewHelper('');
    setNewRemarks('');
    setNewAmount('');
    setNewPaymentMode('');
    setNewChequeNumber('');
    setNewBankName('');
    setTanksCount(0);
    setTankCapacities([]);
    setEditingTeamId(null);
  };

  const normalizeTeamDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value.toDateString();
    const asString = value.toString();
    const parsed = new Date(asString);
    if (Number.isNaN(parsed.getTime())) return asString;
    return parsed.toDateString();
  };

  const dateTeams = teams
    .filter(t => normalizeTeamDate(t.date) === selectedDate.toDateString())
    .slice()
    .sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;

      const placeA = (a.place || '').toLowerCase();
      const placeB = (b.place || '').toLowerCase();
      if (placeA < placeB) return -1;
      if (placeA > placeB) return 1;

      const timeToMinutes = (time) => {
        if (!time) return Number.MAX_SAFE_INTEGER;
        const [h, m] = time.split(':').map(Number);
        if (Number.isNaN(h) || Number.isNaN(m)) return Number.MAX_SAFE_INTEGER;
        return h * 60 + m;
      };

      return timeToMinutes(a.timeFrom) - timeToMinutes(b.timeFrom);
    });

  const workingTeams = dateTeams.filter(t => t.status === 'working');
  const freeTeams = dateTeams.filter(t => t.status === 'free');
  const freeTeamsCount = Math.max(0, totalTeamsCount - workingTeams.length);
  const availableTeams = Math.max(0, totalTeamsCount - dateTeams.length);
  const allAvailableTeams = [...rosterNames, ...customTeams.map(t => t.name)];
  const totalTankCapacity = tankCapacities.reduce((sum, c) => {
    const v = parseFloat(c);
    if (Number.isNaN(v)) return sum;
    return sum + v;
  }, 0);
  const perThousandMinutes = newServiceType === 'EAMC' ? 15 : 30;
  const autoWorkMinutes = totalTankCapacity > 0 ? Math.ceil((totalTankCapacity / 1000) * perThousandMinutes) : null;

  const WORK_DAY_START_MIN = 8 * 60;
  const WORK_DAY_END_MIN = 19 * 60;

  const selectedTeamSchedule = useMemo(() => {
    if (!newTeamName) return null;
    const assignments = dateTeams
      .filter(t => t.name === newTeamName && t.status === 'working' && t.timeFrom && t.timeTo)
      .map(t => {
        const start = timeToMinutes(t.timeFrom);
        const end = timeToMinutes(t.timeTo);
        return { start, end };
      })
      .filter(slot => slot.start !== null && slot.end !== null && slot.end > slot.start);

    if (assignments.length === 0) {
      return {
        busy: [],
        free: [{ start: WORK_DAY_START_MIN, end: WORK_DAY_END_MIN }]
      };
    }

    const sorted = assignments
      .map(({ start, end }) => ({
        start: Math.max(start, WORK_DAY_START_MIN),
        end: Math.min(end, WORK_DAY_END_MIN)
      }))
      .filter(slot => slot.end > slot.start)
      .sort((a, b) => a.start - b.start);

    if (sorted.length === 0) {
      return {
        busy: [],
        free: [{ start: WORK_DAY_START_MIN, end: WORK_DAY_END_MIN }]
      };
    }

    const merged = [];
    let current = sorted[0];
    for (let i = 1; i < sorted.length; i += 1) {
      const next = sorted[i];
      if (next.start <= current.end) {
        current = {
          start: current.start,
          end: Math.max(current.end, next.end)
        };
      } else {
        merged.push(current);
        current = next;
      }
    }
    merged.push(current);

    const free = [];
    let cursor = WORK_DAY_START_MIN;
    merged.forEach(slot => {
      if (slot.start > cursor) {
        free.push({ start: cursor, end: slot.start });
      }
      if (slot.end > cursor) {
        cursor = slot.end;
      }
    });
    if (cursor < WORK_DAY_END_MIN) {
      free.push({ start: cursor, end: WORK_DAY_END_MIN });
    }

    return {
      busy: merged,
      free
    };
  }, [newTeamName, dateTeams]);

  const placeEmojis = {
    'Noida': '🏢',
    'Gurgaon': '🏙️',
    'Faridabad': '🏗️',
    'East Delhi': '🗼',
    'Central Delhi': '🏛️',
    'West Delhi': '🌆',
    'South Delhi': '⛪',
    'North Delhi': '🕌'
  };

  const handleToggleStatus = (teamId) => {
    const team = dateTeams.find(t => t.id === teamId);
    if (team) {
      onUpdateTeamMember({
        ...team,
        status: team.status === 'working' ? 'free' : 'working',
        timeFrom: team.status === 'working' ? '' : team.timeFrom,
        timeTo: team.status === 'working' ? '' : team.timeTo
      });
    }
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const normalizedMobile = mobileSearch.trim();

  const mobileFiltered = normalizedMobile
    ? dateTeams.filter(team =>
        String(team.clientMobile || '').includes(normalizedMobile)
      )
    : dateTeams;

  const filteredTeams = normalizedSearch
    ? mobileFiltered.filter(team => {
        const parts = [
          team.clientName,
          team.agentName,
          team.name,
          team.area,
          team.place,
          team.serviceType,
          team.employeeName1,
          team.helper,
          team.remarks,
          team.address
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return parts.includes(normalizedSearch);
      })
    : mobileFiltered;

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white rounded-3xl shadow-2xl animate-slide-in h-full flex flex-col overflow-hidden border border-gray-200">
      {/* Gradient Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
        </div>
        
        <div className="relative z-10">
          <h3 className="text-3xl sm:text-4xl font-bold mb-2 animate-fade-in">👥 Team Management</h3>
          <p className="text-blue-100 text-sm sm:text-lg animate-fade-in" style={{animationDelay: '0.1s'}}>
            {selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
      </div>

      <div className="px-4 sm:px-8 py-5 bg-gradient-to-b from-white to-gray-50 border-b-2 border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-1">Total Number Of Teams</p>
            <input
              type="number"
              min="7"
              value={totalTeamsCount}
              onChange={(e) => {
                const v = parseInt(e.target.value || '0', 10);
                onTotalTeamsCountChange(Math.max(7, v));
              }}
              placeholder="Enter Number of Teams"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>
        </div>
      </div>

      {/* Stats Dashboard + Search */}
      <div className="px-4 sm:px-8 py-6 bg-gradient-to-b from-white via-blue-50 to-white border-b-2 border-blue-100 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="group p-4 sm:p-5 bg-gradient-to-br from-white to-blue-50 rounded-2xl border-2 border-blue-200 hover:border-blue-500 transition-all duration-300 hover:shadow-2xl hover:scale-105 cursor-pointer relative overflow-hidden transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
            <p className="text-xs font-semibold text-gray-600 text-center mb-1">Total Teams</p>
            <p className="text-2xl sm:text-4xl font-bold text-blue-600 text-center relative z-10 animate-pulse-glow">{totalTeamsCount}</p>
          </div>
          
          <div className="group p-4 sm:p-5 bg-gradient-to-br from-white to-green-50 rounded-2xl border-2 border-green-200 hover:border-green-500 transition-all duration-300 hover:shadow-2xl hover:scale-105 cursor-pointer relative overflow-hidden transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-green-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
            <p className="text-xs font-semibold text-gray-600 text-center mb-1">Free Teams</p>
            <p className="text-2xl sm:text-4xl font-bold text-green-600 text-center relative z-10 animate-pulse-glow">{freeTeamsCount}</p>
          </div>
          
          <div className="group p-4 sm:p-5 bg-gradient-to-br from-white to-orange-50 rounded-2xl border-2 border-orange-200 hover:border-orange-500 transition-all duration-300 hover:shadow-2xl hover:scale-105 cursor-pointer relative overflow-hidden transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-orange-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
            <p className="text-xs font-semibold text-gray-600 text-center mb-1">Working Teams</p>
            <p className="text-2xl sm:text-4xl font-bold text-orange-600 text-center relative z-10 animate-pulse-glow">{workingTeams.length}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1">Search by Mobile Number</p>
            <input
              type="tel"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleMobileHistoryLoad();
                }
              }}
              placeholder="Enter client mobile number"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1">Search Client / Booking</p>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type client name, area, place, team name, service type..."
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>
        </div>
        {(searchQuery.trim() || mobileSearch.trim()) && (
          <p className="mt-1 text-xs text-gray-500">
            Showing {filteredTeams.length} of {dateTeams.length} bookings
          </p>
        )}
      </div>

      {/* Error Popup */}
      {showError && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl shadow-2xl border-2 border-red-500 max-w-md w-full animate-scale-in">
            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 flex items-center gap-4 rounded-t-2xl">
              <div className="text-4xl">⚠️</div>
              <div>
                <h3 className="font-bold text-lg">Scheduling Conflict!</h3>
                <p className="text-red-100 text-sm">Please review before assigning</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-700 text-center mb-6 font-semibold">{errorMessage}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {canOverrideError && (
                  <button
                    onClick={() => {
                      setShowError(false);
                      setCanOverrideError(false);
                      allowOverrideAreaOnceRef.current = true;
                      handleAddTeam({ preventDefault: () => {} });
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
                  >
                    Assign Anyway
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowError(false);
                    setCanOverrideError(false);
                    allowOverrideAreaOnceRef.current = false;
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  ✓ Understood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Team Form */}
      <div className="px-4 sm:px-8 py-6 border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 backdrop-blur">
        <form onSubmit={handleAddTeam} className="space-y-4">
          <h4 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2 animate-slide-up">
            <span className="text-2xl animate-bounce">{editingTeamId ? '✏️' : '➕'}</span> {editingTeamId ? 'Edit Team' : 'Add New Team'}
          </h4>
          
          <select
            value={newTeamName}
            onChange={(e) => {
              const name = e.target.value;
              setNewTeamName(name);
              const locked = getTeamPlace(name);
              if (locked && locked !== 'South Delhi') {
                setNewTeamPlace(locked);
              }
            }}
            className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-blue-50 cursor-pointer transform hover:scale-102 group relative"
          >
            <option value="" disabled className="text-gray-500">
              Team
            </option>
            {rosterNames.map(teamName => {
              const existingTeam = dateTeams.find(t => t.name === teamName);
              const status = existingTeam ? ` (${existingTeam.status === 'working' ? '🟢 Working' : '⚪ Free'})` : ' (Available)';
              return (
                <option key={teamName} value={teamName} className="text-gray-800 font-semibold">
                  {teamName}{status}
                </option>
              );
            })}
            {customTeams.map(customTeam => {
              const existingTeam = dateTeams.find(t => t.name === customTeam.name);
              const status = existingTeam ? ` (${existingTeam.status === 'working' ? '🟢 Working' : '⚪ Free'})` : ' (Available)';
              return (
                <option key={customTeam.id} value={customTeam.name} className="text-gray-800 font-semibold">
                  {customTeam.name}{status}
                </option>
              );
            })}
          </select>

          {selectedTeamSchedule && (
            <div className="mt-3 text-[11px] sm:text-xs text-gray-700 bg-white/80 border border-blue-100 rounded-xl p-3 shadow-sm">
              <p className="font-semibold text-gray-800 mb-1">
                {(newTeamName || 'Team')} schedule (8:00 AM – 7:00 PM)
              </p>
              {selectedTeamSchedule.busy.length === 0 ? (
                <p className="text-green-700 font-medium">
                  Free all day in working hours
                </p>
              ) : (
                <>
                  <p className="font-semibold text-red-600 mb-1">Busy:</p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {selectedTeamSchedule.busy.map((slot, idx) => (
                      <span
                        key={`busy-${idx}`}
                        className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold"
                      >
                        {minutesToLabel(slot.start)} – {minutesToLabel(slot.end)}
                      </span>
                    ))}
                  </div>
                  {selectedTeamSchedule.free.length > 0 && (
                    <>
                      <p className="font-semibold text-emerald-700 mb-1">Free:</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedTeamSchedule.free.map((slot, idx) => (
                          <span
                            key={`free-${idx}`}
                            className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold"
                          >
                            {minutesToLabel(slot.start)} – {minutesToLabel(slot.end)}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}
          
          <select
            value={(() => {
              const locked = getTeamPlace(newTeamName);
              return locked && locked !== 'South Delhi' ? locked : newTeamPlace;
            })()}
            onChange={(e) => setNewTeamPlace(e.target.value)}
            className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm font-medium bg-white hover:border-purple-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-purple-50 cursor-pointer transform hover:scale-102 group relative"
            disabled={(function(){ const p=getTeamPlace(newTeamName); return p && p !== 'South Delhi'; })()}
          >
            <option value="" disabled className="text-gray-500">
              Place/Area
            </option>
            {places.map(place => (
              <option key={place} value={place} className="text-gray-800 font-semibold">
                {placeEmojis[place]} {place}
              </option>
            ))}
          </select>
          {(function(){ const p=getTeamPlace(newTeamName); return p && p !== 'South Delhi'; })() && (
            <p className="text-xs text-gray-500">Place is locked to the team’s region.</p>
          )}

          <div className="mt-3">
            <input
              type="text"
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              placeholder="Area"
              className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-green-50 cursor-pointer transform hover:scale-102"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
            <input
              type="text"
              value={newLandmark}
              onChange={(e) => setNewLandmark(e.target.value)}
              placeholder="Landmark"
              className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-green-50 cursor-pointer transform hover:scale-102"
            />
            <input
              type="text"
              value={newFloor}
              onChange={(e) => setNewFloor(e.target.value)}
              placeholder="Floor"
              className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-green-50 cursor-pointer transform hover:scale-102"
            />
            <input
              type="text"
              value={newHouseNo}
              onChange={(e) => setNewHouseNo(e.target.value)}
              placeholder="House No"
              className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl hover:bg-green-50 cursor-pointer transform hover:scale-102"
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <input
              type="text"
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="Client Name"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
            <input
              type="tel"
              value={newClientMobile}
              onChange={(e) => setNewClientMobile(e.target.value)}
              placeholder="Mobile Number"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
            <select
              value={newServiceType}
              onChange={(e) => setNewServiceType(e.target.value)}
              className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm font-medium bg-white hover:border-purple-400 transition-all duration-300 shadow-md hover:shadow-xl bg-white cursor-pointer"
            >
              <option value="" disabled>
                Service Type
              </option>
              <option value="OC">OC</option>
              <option value="ROC">ROC</option>
              <option value="Fresh">Fresh</option>
              <option value="Final Cleaning">Final Cleaning</option>
              <option value="EAMC">EAMC</option>
              <option value="OCNA">OCNA</option>
              <option value="OCNT">OCNT</option>
              <option value="AR">AR</option>
              <option value="NR">NR</option>
              <option value="Payment Collection">Payment Collection</option>
              <option value="Estimate">Estimate</option>
            </select>
          </div>

          <div className="mt-3">
            <select
              value={newBookingStatus}
              onChange={(e) => setNewBookingStatus(e.target.value)}
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl bg-white cursor-pointer"
            >
              <option value="" disabled>
                Status
              </option>
              <option value="Confirmed">Confirmed</option>
              <option value="Call And Go">Call And Go</option>
              <option value="Assigned">Assigned</option>
              <option value="Tank Pending">Tank Pending</option>
              <option value="Completed">Completed</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Payment Collected">Payment Collected</option>
            </select>
          </div>

          <div className="mt-3">
            <input
              type="text"
              value={newAgentName}
              onChange={(e) => setNewAgentName(e.target.value)}
              placeholder="Agent Name (optional)"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>

          <div className="mt-3">
            <input
              type="text"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="Source"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <input
              type="number"
              min="0"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="Amount"
              className="w-full px-4 py-3 border-2 border-emerald-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm font-medium bg-white hover:border-emerald-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
            <select
              value={newPaymentMode}
              onChange={(e) => {
                const mode = e.target.value;
                setNewPaymentMode(mode);
                if (mode !== 'Cheque') {
                  setNewChequeNumber('');
                  setNewBankName('');
                }
              }}
              className="w-full px-4 py-3 border-2 border-emerald-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm font-medium bg-white hover:border-emerald-400 transition-all duration-300 shadow-md hover:shadow-xl bg-white cursor-pointer"
            >
              <option value="" disabled>
                Payment Mode
              </option>
              <option value="Cash">Cash</option>
              <option value="G Pay">G Pay</option>
              <option value="UPI">UPI</option>
              <option value="Cheque">Cheque</option>
              <option value="Razorpay">Razorpay</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {newPaymentMode === 'Cheque' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <input
                type="text"
                value={newChequeNumber}
                onChange={(e) => setNewChequeNumber(e.target.value)}
                placeholder="Cheque Number"
                className="w-full px-4 py-3 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium bg-white hover:border-indigo-400 transition-all duration-300 shadow-md hover:shadow-xl"
              />
              <input
                type="text"
                value={newBankName}
                onChange={(e) => setNewBankName(e.target.value)}
                placeholder="Bank Name"
                className="w-full px-4 py-3 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium bg-white hover:border-indigo-400 transition-all duration-300 shadow-md hover:shadow-xl"
              />
            </div>
          )}

          <div className="mt-3">
            <p className="text-sm font-semibold text-gray-700 mb-1">Number Of Tanks (this team)</p>
            <input
              type="number"
              min="0"
              value={tanksCount}
              onChange={(e) => {
                const count = Math.max(0, parseInt(e.target.value || '0', 10));
                setTanksCount(count);
                setTankCapacities(prev => Array.from({ length: count }, (_, i) => prev[i] ?? ''));
              }}
              placeholder="Total number of tanks for this team"
              className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>
          {tanksCount > 0 && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Array.from({ length: tanksCount }).map((_, i) => (
                <input
                  key={i}
                  type="number"
                  min="0"
                  value={tankCapacities[i] ?? ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTankCapacities(prev => {
                      const next = [...prev];
                      next[i] = value;
                      return next;
                    });
                  }}
                  placeholder={`Capacity of tank ${i + 1} (L)`}
                  className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl"
                />
              ))}
            </div>
          )}
          {tanksCount > 0 && (
            <p className="mt-2 text-xs text-gray-600 font-semibold">
              Total Capacity: {totalTankCapacity} L
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={newEmployeeName1}
              onChange={(e) => setNewEmployeeName1(e.target.value)}
              placeholder="Employee Name 1"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
            <input
              type="text"
              value={newHelper}
              onChange={(e) => setNewHelper(e.target.value)}
              placeholder="Helper"
              className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm font-medium bg-white hover:border-purple-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>

          <textarea
            value={newRemarks}
            onChange={(e) => setNewRemarks(e.target.value)}
            placeholder="Remarks"
            rows={2}
            className="w-full px-4 py-3 border-2 border-yellow-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm font-medium bg-white hover:border-yellow-400 transition-all duration-300 shadow-md hover:shadow-xl mt-2"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setShowTimePickerFrom(true)}
              className="group px-4 py-3 border-2 border-blue-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold text-blue-600 bg-gradient-to-br from-blue-50 to-white hover:from-blue-100 hover:to-blue-50 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 relative overflow-hidden transform"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative flex items-center justify-center gap-2"><span>⏰</span> {newTeamTimeFrom ? newTeamTimeFrom : 'From'}</span>
            </button>
            
            <button
              type="button"
              onClick={() => setShowTimePickerTo(true)}
              className="group px-4 py-3 border-2 border-purple-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-bold text-purple-600 bg-gradient-to-br from-purple-50 to-white hover:from-purple-100 hover:to-purple-50 transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 relative overflow-hidden transform"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative flex items-center justify-center gap-2"><span>⏰</span> {newTeamTimeTo ? newTeamTimeTo : 'To'}</span>
            </button>
          </div>

          <button
            type="submit"
            className="group w-full px-6 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 relative overflow-hidden text-base sm:text-lg shadow-lg hover:shadow-purple-500/50"
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <span className="relative flex items-center justify-center gap-2">
              <PlusIcon className="w-5 h-5 group-hover:animate-bounce" />
              {editingTeamId ? 'Update Team' : 'Add Team'}
            </span>
          </button>
          {editingTeamId && (
            <button
              type="button"
              onClick={() => {
                setEditingTeamId(null);
                setNewTeamName('');
                setNewTeamPlace('');
                setNewZone('');
                setNewArea('');
                setNewLandmark('');
                setNewFloor('');
                setNewHouseNo('');
                setNewTeamTimeFrom('');
                setNewTeamTimeTo('');
                setNewClientName('');
                setNewAgentName('');
                setNewSource('');
                setNewServiceType('');
                setNewBookingStatus('');
                setNewEmployeeName1('');
                setNewHelper('');
                setNewRemarks('');
                setNewAmount('');
                setNewPaymentMode('');
                setNewChequeNumber('');
                setNewBankName('');
                setTanksCount(0);
                setTankCapacities([]);
              }}
              className="mt-3 w-full px-6 py-3 rounded-xl border-2 border-gray-300 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Teams List */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-3 bg-gradient-to-b from-white to-gray-50">
        {dateTeams.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-3xl border-2 border-dashed border-gray-300 shadow-lg animate-scale-in">
              <div className="text-6xl mb-4 animate-bounce">👥</div>
              <p className="text-gray-600 text-lg font-semibold">No teams assigned</p>
              <p className="text-gray-400 text-sm mt-2">Add teams using the form above</p>
            </div>
          </div>
        ) : filteredTeams.length === 0 && searchQuery.trim() ? (
          <div className="h-full flex items-center justify-center text-center">
            <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-3xl border-2 border-dashed border-gray-300 shadow-lg animate-scale-in">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-600 text-lg font-semibold">No matching client found</p>
              <p className="text-gray-400 text-sm mt-2">Try searching with a different name, area, or team</p>
            </div>
          </div>
        ) : (
          filteredTeams.map((team, index) => (
            <div
              key={team.id}
              className={`group p-5 rounded-2xl border-2 transition-all duration-300 animate-fade-in hover:shadow-2xl hover:scale-102 relative overflow-hidden transform hover:-translate-y-1 ${
                team.serviceType === 'Payment Collection'
                  ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-emerald-50 hover:border-emerald-500 hover:from-emerald-100'
                  : team.serviceType === 'Estimate'
                    ? 'border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-indigo-50 hover:border-indigo-500 hover:from-indigo-100'
                    : team.status === 'working'
                      ? 'border-orange-300 bg-gradient-to-br from-orange-50 via-white to-orange-50 hover:border-orange-500 hover:from-orange-100'
                      : 'border-green-300 bg-gradient-to-br from-green-50 via-white to-green-50 hover:border-green-500 hover:from-green-100'
              }`}
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className={`absolute inset-0 ${
                  team.serviceType === 'Payment Collection'
                    ? 'bg-gradient-to-r from-emerald-400'
                    : team.serviceType === 'Estimate'
                      ? 'bg-gradient-to-r from-indigo-400'
                      : team.status === 'working'
                        ? 'bg-gradient-to-r from-orange-400'
                        : 'bg-gradient-to-r from-green-400'
                } to-transparent opacity-10`}></div>
              </div>

              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-3xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">{placeEmojis[team.place]}</div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-base sm:text-lg truncate group-hover:text-blue-600 transition-colors duration-300">
                        {team.name}
                      </h4>
                      <p className="text-xs text-gray-500 font-medium">{team.place}</p>
                      {team.address && <p className="text-xs text-gray-400 font-medium">📍 {team.address}</p>}
                      {team.clientName && <p className="text-xs text-gray-700 font-medium">👤 {team.clientName}</p>}
                      {team.serviceType && (
                        team.serviceType === 'Payment Collection' ? (
                          <p className="text-xs font-semibold text-emerald-700">💰 Payment Collection</p>
                        ) : team.serviceType === 'Estimate' ? (
                          <p className="text-xs font-semibold text-indigo-700">📐 Estimate</p>
                        ) : (
                          <p className="text-xs text-gray-400 font-medium">🧾 Service: {team.serviceType}</p>
                        )
                      )}
                      {team.bookingStatus && (
                        <p className="text-xs text-gray-700 font-medium">📌 Status: {team.bookingStatus}</p>
                      )}
                      {team.employeeName1 && <p className="text-xs text-gray-700 font-medium">👤 {team.employeeName1}</p>}
                      {team.helper && <p className="text-xs text-gray-400 font-medium">🧰 {team.helper}</p>}
                      {team.remarks && <p className="text-xs text-gray-500 font-medium">📝 {team.remarks}</p>}
                      {typeof team.amount === 'number' && !Number.isNaN(team.amount) && (
                        <p className="text-xs text-gray-700 font-medium">💰 Amount: ₹{team.amount}</p>
                      )}
                      {team.paymentMode && (
                        <p className="text-xs text-gray-500 font-medium">
                          💳 Payment: {team.paymentMode}
                          {team.paymentMode === 'Cheque' && (team.chequeNumber || team.bankName) && (
                            <>
                              {' '}(
                              {team.chequeNumber && `No: ${team.chequeNumber}`}
                              {team.chequeNumber && team.bankName && ', '}
                              {team.bankName && `Bank: ${team.bankName}`}
                              )
                            </>
                          )}
                        </p>
                      )}
                      {typeof team.tankCount === 'number' && team.tankCount > 0 && (
                        <p className="text-xs text-gray-600 font-medium">
                          🛢️ Tanks: {team.tankCount}{team.tankCapacities && team.tankCapacities.length > 0 ? ` • Capacities: ${team.tankCapacities.join(', ')}` : ''}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-12 space-y-1">
                    {team.status === 'working' ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-full text-xs font-bold shadow-md group-hover:shadow-xl transition-all duration-300 animate-pulse">
                        <span className="animate-pulse">🔴</span>
                        Working: {team.timeFrom} - {team.timeTo}
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-green-400 to-green-500 text-white rounded-full text-xs font-bold shadow-md group-hover:shadow-xl transition-all duration-300 animate-bounce" style={{animationDuration: '2s'}}>
                        <span>✅</span>
                        Free - Available
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:scale-110">
                  <button
                    onClick={() => {
                      setEditingTeamId(team.id);
                      setNewTeamName(team.name || '');
                      setNewTeamPlace(team.place || '');
                      setNewArea(team.area || '');
                      setNewLandmark(team.landmark || '');
                      setNewFloor(team.floor || '');
                      setNewHouseNo(team.houseNo || '');
                      setNewTeamTimeFrom(team.timeFrom || '');
                      setNewTeamTimeTo(team.timeTo || '');
                      setNewClientName(team.clientName || '');
                      setNewClientMobile(team.clientMobile || '');
                      setNewAgentName(team.agentName || '');
                      setNewServiceType(team.serviceType || '');
                      setNewBookingStatus(team.bookingStatus || '');
                      setNewEmployeeName1(team.employeeName1 || '');
                      setNewHelper(team.helper || '');
                      setNewRemarks(team.remarks || '');
                      setNewAmount(
                        typeof team.amount === 'number' && !Number.isNaN(team.amount)
                          ? String(team.amount)
                          : ''
                      );
                      setNewPaymentMode(team.paymentMode || '');
                      setNewChequeNumber(team.chequeNumber || '');
                      setNewBankName(team.bankName || '');
                      setTanksCount(typeof team.tankCount === 'number' ? team.tankCount : 0);
                      setTankCapacities(Array.isArray(team.tankCapacities) ? team.tankCapacities : []);
                    }}
                    className="p-2.5 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-xl transition-all duration-300 hover:scale-125 active:scale-95 shadow-md hover:shadow-lg transform hover:-rotate-12"
                    title="Edit team"
                  >
                    <span className="text-2xl">✏️</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobilePopupTeam(team);
                      setMobilePopupKey('');
                      setMobilePopupError('');
                      setMobileKeyValid(false);
                    }}
                    className="p-2.5 text-indigo-600 bg-indigo-100 hover:bg-indigo-200 rounded-xl transition-all duration-300 hover:scale-125 active:scale-95 shadow-md hover:shadow-lg transform hover:-rotate-12"
                    title="View client mobile"
                  >
                    <span className="text-2xl">📱</span>
                  </button>
                  <button
                    onClick={() => handleToggleStatus(team.id)}
                    className="p-2.5 rounded-xl transition-all duration-300 hover:scale-125 active:scale-95 shadow-md hover:shadow-lg transform hover:-rotate-12"
                    title="Toggle status"
                  >
                    {team.status === 'working' ? (
                      <span className="text-2xl animate-bounce">🟢</span>
                    ) : (
                      <span className="text-2xl animate-pulse">🔴</span>
                    )}
                  </button>
                  
                  <button
                    onClick={() => onRemoveTeamMember(team.id)}
                    className="p-2.5 text-red-600 bg-red-100 hover:bg-red-200 rounded-xl transition-all duration-300 hover:scale-125 active:scale-95 shadow-md hover:shadow-lg transform hover:rotate-12"
                    title="Remove team"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
                {team.status === 'free' && (
                  <button
                    onClick={() => { setBillTeam(team); setShowBillModal(true); }}
                    className="absolute bottom-3 right-3 px-3 py-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                    title="Generate Bill"
                  >
                    Generate Bill
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showBillModal && billTeam && (
        <BillModal
          isOpen={showBillModal}
          onClose={() => { setShowBillModal(false); setBillTeam(null); }}
          team={billTeam}
        />
      )}

      {/* Summary Footer */}
      {dateTeams.length > 0 && (
        <div className="px-4 sm:px-8 py-6 bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 border-t-2 border-gray-200">
          <p className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2 animate-slide-up">
            <span className="text-2xl animate-float">📊</span> Place Summary
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {places.map(place => {
              const count = dateTeams.filter(t => t.place === place).length;
              const placeWorking = dateTeams.filter(t => t.place === place && t.status === 'working').length;
              return count > 0 ? (
                <div 
                  key={place} 
                  className="group p-4 bg-gradient-to-br from-white to-gray-50 rounded-2xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer relative overflow-hidden transform hover:-translate-y-1 animate-scale-in"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  <p className="font-bold text-gray-700 text-sm mb-2 relative z-10 flex items-center gap-2">
                    <span className="text-lg group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">{placeEmojis[place]}</span> {place}
                  </p>
                  <p className="text-xs text-gray-600 relative z-10 font-semibold">
                    Total: <span className="font-bold text-blue-600 text-base">{count}</span>
                  </p>
                  <p className="text-xs text-gray-600 relative z-10">
                    Working: <span className="font-bold text-orange-600">{placeWorking}</span>
                  </p>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}

      {mobilePopupTeam && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl shadow-2xl border-2 border-indigo-500 max-w-sm w-full animate-scale-in">
            <div className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white p-5 rounded-t-2xl">
              <h3 className="font-bold text-lg">Secure Client Mobile</h3>
              <p className="text-indigo-100 text-sm mt-1">
                Enter access key to view mobile number
              </p>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Client: {mobilePopupTeam.clientName || 'Unknown'}
                </p>
                <input
                  type="password"
                  value={mobilePopupKey}
                  onChange={(e) => {
                    setMobilePopupKey(e.target.value);
                    setMobilePopupError('');
                    setMobileKeyValid(false);
                  }}
                  placeholder="Enter key"
                  className="w-full px-4 py-3 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium bg-white hover:border-indigo-400 transition-all duration-300 shadow-md hover:shadow-xl"
                />
                {mobilePopupError && (
                  <p className="mt-1 text-xs text-red-600 font-semibold">
                    {mobilePopupError}
                  </p>
                )}
              </div>

              {mobileKeyValid && (
                <div className="px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-sm font-semibold text-green-800 flex items-center justify-between">
                  <span>Client Mobile:</span>
                  <span>{mobilePopupTeam.clientMobile || 'Not available'}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    const expectedKey = import.meta.env.VITE_CLIENT_MOBILE_KEY || '';
                    if (!expectedKey) {
                      setMobilePopupError('Access key is not configured');
                      setMobileKeyValid(false);
                      return;
                    }
                    if (mobilePopupKey === expectedKey) {
                      setMobileKeyValid(true);
                      setMobilePopupError('');
                    } else {
                      setMobileKeyValid(false);
                      setMobilePopupError('Invalid key');
                    }
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Submit
                </button>
                <button
                  onClick={() => {
                    setMobilePopupTeam(null);
                    setMobilePopupKey('');
                    setMobilePopupError('');
                    setMobileKeyValid(false);
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 rounded-xl font-bold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Time Picker Modals */}
      <TimePicker
        isOpen={showTimePickerFrom}
        onClose={() => setShowTimePickerFrom(false)}
        onSelect={(time) => {
          setNewTeamTimeFrom(time);
          const requiredMin = newServiceType === 'EAMC' ? 15 : 30;
          const workMinutes = autoWorkMinutes !== null ? Math.max(autoWorkMinutes, requiredMin) : requiredMin;
          const startMinutes = timeToMinutes(time);
          if (startMinutes !== null) {
            const rawEnd = startMinutes + workMinutes;
            const clampedEnd = Math.min(rawEnd, WORK_DAY_END_MIN);
            const autoEnd = minutesToTimeString(clampedEnd);
            setNewTeamTimeTo(autoEnd);
          } else {
            setNewTeamTimeTo('');
          }
        }}
        label="Select Start Time"
        initialTime={newTeamTimeFrom}
        minMinutes={(() => {
          const base = isToday ? nowMin : WORK_DAY_START_MIN;
          return Math.max(base, WORK_DAY_START_MIN);
        })()}
        maxMinutes={WORK_DAY_END_MIN}
      />

      <TimePicker
        isOpen={showTimePickerTo}
        onClose={() => setShowTimePickerTo(false)}
        onSelect={(time) => {
          setNewTeamTimeTo(time);
        }}
        label="Select End Time"
        initialTime={newTeamTimeTo}
        minMinutes={(() => {
          const required = newServiceType === 'EAMC' ? 15 : 30;
          const from = newTeamTimeFrom ? timeToMinutes(newTeamTimeFrom) : null;
          const base = isToday ? nowMin : WORK_DAY_START_MIN;
          if (from === null) {
            return Math.max(base, WORK_DAY_START_MIN);
          }
          const requiredMin = from + required;
          return Math.max(requiredMin, Math.max(base, WORK_DAY_START_MIN));
        })()}
        maxMinutes={WORK_DAY_END_MIN}
      />
    </div>
  );
}

