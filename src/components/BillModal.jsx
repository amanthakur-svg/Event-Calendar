import React, { useEffect, useState } from 'react';
import { CloseIcon } from '../icons/Icons';
import { generatePDF } from '../utils/invoicePdf';

const SHEET_WEBAPP_URL = import.meta.env.VITE_APP_SHEET_WEBAPP_URL;

export default function BillModal({ isOpen, onClose, team }) {
  const [tanksDone, setTanksDone] = useState(0);
  const [capacities, setCapacities] = useState([]);
  const [serviceType, setServiceType] = useState('');
  const [actualPrice, setActualPrice] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [modeOfPayment, setModeOfPayment] = useState('Cash');
  const [clientGSTIN, setClientGSTIN] = useState('');
  const [clientStateCode, setClientStateCode] = useState('');
  const [amcDone, setAmcDone] = useState('');
  const [amcTotal, setAmcTotal] = useState('');

  useEffect(() => {
    if (tanksDone > 0) {
      setCapacities(prev => Array.from({ length: tanksDone }, (_, i) => prev[i] ?? ''));
    } else {
      setCapacities([]);
    }
  }, [tanksDone]);

  if (!isOpen || !team) return null;

  const gstAmount = (() => {
    const base = parseFloat(actualPrice || '0');
    return Math.round(base * 0.18 * 100) / 100;
  })();
  const handleActualPriceChange = (e) => {
    const v = e.target.value;
    setActualPrice(v);
    const base = parseFloat(v || '0') || 0;
    const total = Math.round((base * 1.18) * 100) / 100;
    setTotalPrice(String(total));
  };
  const handleTotalPriceChange = (e) => {
    const v = e.target.value;
    setTotalPrice(v);
    const total = parseFloat(v || '0') || 0;
    const base = Math.round((total / 1.18) * 100) / 100;
    setActualPrice(String(base));
  };
  const isEAMC = serviceType.trim().toUpperCase() === 'EAMC';

  const handleGenerate = async () => {
    const litresSum = capacities.reduce((s, c) => s + (parseFloat(c || '0') || 0), 0);
    const basePrice = parseFloat(actualPrice || '0') || 0;
    const totalAmount = parseFloat(totalPrice || '0') || 0;
    const invoiceDate = new Date().toLocaleDateString('en-IN');
    const items = [{
      desc: serviceType || 'Tank Cleaning',
      litres: litresSum,
      pricePerLitre: 0,
      pricePerUnit: basePrice,
      units: 1,
      cleanings: tanksDone,
      discountPercent: 0,
      sgstPercent: 9,
      cgstPercent: 9,
      igstPercent: 0
    }];
    const done = parseInt(amcDone || '0', 10) || 0;
    const total = parseInt(amcTotal || '0', 10) || 0;
    const remaining = Math.max(0, total - done);
    const intervalMonths = total > 0 ? Math.max(1, Math.round(12 / total)) : 0;
    const baseDate = new Date();
    const nextDates = [];
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + intervalMonths * i, baseDate.getDate());
      nextDates.push(d.toLocaleDateString('en-IN'));
    }
    try {
      if (SHEET_WEBAPP_URL) {
        const params = new URLSearchParams();
        params.append('clientName', team.clientName || '');
        params.append('clientAddress', team.address || '');
        params.append('place', team.place || '');
        params.append('date', invoiceDate);
        params.append('serviceType', serviceType || 'Tank Cleaning');
        params.append('tanksDone', String(tanksDone || 0));
        params.append('tankCapacities', capacities.join(','));
        params.append('baseAmount', String(basePrice));
        params.append('gstAmount', gstAmount.toFixed(2));
        params.append('totalAmount', String(totalAmount));
        params.append('modeOfPayment', modeOfPayment);
        params.append('isEAMC', isEAMC ? 'TRUE' : 'FALSE');
        params.append('amcDone', String(done));
        params.append('amcTotal', String(total));
        params.append('amcNextDates', nextDates.join(','));
        params.append('source', 'event-calendar-app');
        try {
          fetch(SHEET_WEBAPP_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: params
          }).catch(() => {});
        } catch {}
      }
      await generatePDF({
      client: {
        name: team.clientName || '',
        address: team.address || '',
        city: '',
        state: team.place || '',
        pincode: '',
        gstin: clientGSTIN || '',
        stateCode: clientStateCode || ''
      },
      invoice: {
        date: invoiceDate,
        modeOfPayment
      },
      items,
      serviceType: serviceType || '',
      amc: isEAMC ? { done, total, nextDates } : null
      ,
    });
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => { onClose(); }, 300);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl border-2 border-blue-500 max-w-2xl w-full">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 flex items-center justify-between rounded-t-2xl">
          <div className="font-bold text-lg">Generate Bill</div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">No. of tanks done</p>
                <input
                  type="number"
                  min="0"
                  value={tanksDone}
                  onChange={(e) => setTanksDone(Math.max(0, parseInt(e.target.value || '0', 10)))}
                  placeholder="Enter number of tanks done"
                  className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">Service Type</p>
                <input
                  type="text"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  placeholder="Service Type"
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm font-medium bg-white hover:border-purple-400 transition-all duration-300 shadow-md hover:shadow-xl"
                />
              </div>
              {isEAMC && (
                <>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">No. of cleaning done</p>
                    <input
                      type="number"
                      min="0"
                      value={amcDone}
                      onChange={(e) => setAmcDone(e.target.value)}
                      placeholder="No. of cleaning done"
                      className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Total no. of cleaning</p>
                    <input
                      type="number"
                      min="0"
                      value={amcTotal}
                      onChange={(e) => setAmcTotal(e.target.value)}
                      placeholder="Total no. of cleaning"
                      className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl"
                    />
                  </div>
                </>
              )}
            </div>
          {tanksDone > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Array.from({ length: tanksDone }).map((_, i) => (
                <input
                  key={i}
                  type="number"
                  min="0"
                  value={capacities[i] ?? ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCapacities(prev => {
                      const next = [...prev];
                      next[i] = v;
                      return next;
                    });
                  }}
                  placeholder={`Capacity of tank ${i + 1}`}
                  className="w-full px-4 py-3 border-2 border-green-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-medium bg-white hover:border-green-400 transition-all duration-300 shadow-md hover:shadow-xl"
                />
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={clientGSTIN}
              onChange={(e) => setClientGSTIN(e.target.value)}
              placeholder="Client GSTIN"
              className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
            <input
              type="text"
              value={clientStateCode}
              onChange={(e) => setClientStateCode(e.target.value)}
              placeholder="Client State Code"
              className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm font-medium bg-white hover:border-purple-400 transition-all duration-300 shadow-md hover:shadow-xl"
            />
          </div>
          
          
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">Actual Price</p>
              <input
                type="number"
                min="0"
                value={actualPrice}
                onChange={handleActualPriceChange}
                placeholder="Actual Price"
                className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium bg-white hover:border-blue-400 transition-all duration-300 shadow-md hover:shadow-xl"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">GST 18%</p>
              <input
                type="text"
                readOnly
                value={gstAmount.toFixed(2)}
                className="w-full px-4 py-3 border-2 border-orange-300 rounded-xl bg-orange-50 text-orange-700 text-sm font-medium"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">Total Price</p>
              <input
                type="number"
                min="0"
                value={totalPrice}
                onChange={handleTotalPriceChange}
                placeholder="Total Price"
                className="w-full px-4 py-3 border-2 border-green-300 rounded-xl bg-green-50 text-green-700 text-sm font-medium"
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-1">Mode of Payment</p>
            <select
              value={modeOfPayment}
              onChange={(e) => setModeOfPayment(e.target.value)}
              className="w-full px-4 py-3 border-2 border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium bg-white hover:border-indigo-400 transition-all duration-300 shadow-md hover:shadow-xl"
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Card</option>
              <option>Net Banking</option>
            </select>
          </div>
        </div>
        </div>
        <div className="p-6 bg-gray-50 rounded-b-2xl border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            Generate Bill PDF
          </button>
        </div>
      </div>
    </div>
  );
}
