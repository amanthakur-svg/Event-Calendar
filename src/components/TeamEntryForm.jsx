import React, { useState } from "react";

const SCRIPT_URL = import.meta.env.VITE_APP_BOOKING_SHEET_WEBAPP_URL;

export default function TeamEntryForm() {
  const [formData, setFormData] = useState({
    date: "",
    agentName: "",
    serviceType: "",
    status: "",
    remarks: "",
    employee: "",
    helper: "",
    timeSlot: "",
    place: "",
    area: "",
    landmark: "",
    floor: "",
    houseNo: "",
    clientName: "",
    clientMobile: "",
    tankCapacity: "",
    amount: "",
    paymentType: ""
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (result.success) {
        alert("Entry Saved");
        setFormData({
          date: "",
          agentName: "",
          serviceType: "",
          status: "",
          remarks: "",
          employee: "",
          helper: "",
          timeSlot: "",
          place: "",
          area: "",
          landmark: "",
          floor: "",
          houseNo: "",
          clientName: "",
          clientMobile: "",
          tankCapacity: "",
          amount: "",
          paymentType: ""
        });
      } else {
        alert("Error saving data");
      }
    } catch {
      alert("Error saving data");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 px-4 py-8">
      <div className="w-full max-w-3xl bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-purple-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
              Team Booking Entry
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1">
              Quickly push a manual booking to the Google Sheet
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-indigo-50 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Live Sheet Connected
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 sm:py-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={handleChange("date")}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Agent Name
              </label>
              <input
                type="text"
                value={formData.agentName}
                onChange={handleChange("agentName")}
                placeholder="Agent Name"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Service Type
              </label>
              <input
                type="text"
                value={formData.serviceType}
                onChange={handleChange("serviceType")}
                placeholder="Service Type"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={handleChange("status")}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              >
                <option value="">Status</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Call And Go">Call And Go</option>
                <option value="Assigned">Assigned</option>
                <option value="Tank Pending">Tank Pending</option>
                <option value="Completed">Completed</option>
                <option value="Rescheduled">Rescheduled</option>
                <option value="Payment Collected">Payment Collected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Employee
              </label>
              <input
                type="text"
                value={formData.employee}
                onChange={handleChange("employee")}
                placeholder="Employee"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Helper
              </label>
              <input
                type="text"
                value={formData.helper}
                onChange={handleChange("helper")}
                placeholder="Helper"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Time Slot
              </label>
              <input
                type="text"
                value={formData.timeSlot}
                onChange={handleChange("timeSlot")}
                placeholder="e.g. 10:00 AM - 12:00 PM"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Place
              </label>
              <input
                type="text"
                value={formData.place}
                onChange={handleChange("place")}
                placeholder="Place"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Area
              </label>
              <input
                type="text"
                value={formData.area}
                onChange={handleChange("area")}
                placeholder="Area"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Landmark
              </label>
              <input
                type="text"
                value={formData.landmark}
                onChange={handleChange("landmark")}
                placeholder="Landmark"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Floor
              </label>
              <input
                type="text"
                value={formData.floor}
                onChange={handleChange("floor")}
                placeholder="Floor"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                House No
              </label>
              <input
                type="text"
                value={formData.houseNo}
                onChange={handleChange("houseNo")}
                placeholder="House No"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Client Name
              </label>
              <input
                type="text"
                value={formData.clientName}
                onChange={handleChange("clientName")}
                placeholder="Client Name"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Client Mobile
              </label>
              <input
                type="tel"
                value={formData.clientMobile}
                onChange={handleChange("clientMobile")}
                placeholder="Mobile Number"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Tank Capacity
              </label>
              <input
                type="text"
                value={formData.tankCapacity}
                onChange={handleChange("tankCapacity")}
                placeholder="Tank Capacity"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Amount
              </label>
              <input
                type="number"
                min="0"
                value={formData.amount}
                onChange={handleChange("amount")}
                placeholder="Amount"
                className="w-full px-3 py-2.5 rounded-xl border-2 border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm bg-white shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Payment Mode
              </label>
              <select
                value={formData.paymentType}
                onChange={handleChange("paymentType")}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm bg-white shadow-sm"
              >
                <option value="">Payment Mode</option>
                <option value="Cash">Cash</option>
                <option value="G Pay">G Pay</option>
                <option value="UPI">UPI</option>
                <option value="Cheque">Cheque</option>
                <option value="Net Banking">Net Banking</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Remarks
            </label>
            <textarea
              value={formData.remarks}
              onChange={handleChange("remarks")}
              placeholder="Remarks"
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent text-sm bg-white shadow-sm"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 shadow-lg hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-transform transition-shadow disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
