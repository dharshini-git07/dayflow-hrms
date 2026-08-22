import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { Clock, Play, LogOut as OutIcon, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

export default function MyAttendance() {
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [todayRes, histRes] = await Promise.all([
        api.attendance.getToday(),
        api.attendance.getMyHistory(1, 20)
      ]);

      if (todayRes.success) setTodayAttendance(todayRes.data);
      if (histRes.success) setHistory(histRes.data.records || []);
    } catch (err) {
      setError(err.message || 'Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.attendance.checkIn();
      setMessage('Successfully checked in for today!');
      await loadData();
    } catch (err) {
      setError(err.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.attendance.checkOut();
      setMessage('Successfully checked out for today!');
      await loadData();
    } catch (err) {
      setError(err.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const att = todayAttendance?.attendance;
  const isCheckedIn = todayAttendance?.checkedIn;
  const isCheckedOut = todayAttendance?.checkedOut;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">My Attendance</h1>
          <p className="text-xs text-gray-500 mt-1">Track your daily check-in, check-out and work hours history</p>
        </div>

        {/* Feedback Messages */}
        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Today's Status Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-gray-900">Today's Attendance Status</h3>
            </div>
            <span
              className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                isCheckedOut
                  ? 'bg-gray-100 text-gray-600 border-gray-200'
                  : isCheckedIn
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCheckedOut ? 'Completed' : isCheckedIn ? 'Checked In' : 'Not Checked In'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
              <span className="text-gray-500 font-sans">Check-In Time</span>
              <p className="text-base font-bold text-gray-900">
                {att?.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
              <span className="text-gray-500 font-sans">Check-Out Time</span>
              <p className="text-base font-bold text-gray-900">
                {att?.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-indigo-50/50 border border-indigo-100 space-y-1">
              <span className="text-gray-500 font-sans">Total Work Hours</span>
              <p className="text-base font-bold text-indigo-700">{att?.workHours || 0} hrs</p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            {!isCheckedIn ? (
              <button
                onClick={handleCheckIn}
                disabled={actionLoading}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Check In Now</span>
              </button>
            ) : !isCheckedOut ? (
              <button
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
              >
                <OutIcon className="w-4 h-4" />
                <span>Check Out Now</span>
              </button>
            ) : (
              <div className="px-4 py-2 bg-gray-50 border border-gray-200 text-xs text-gray-500 rounded-lg">
                Today's attendance completed.
              </div>
            )}
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Attendance History</h3>
            <span className="text-xs font-semibold text-gray-500 font-mono">{history.length} Entries</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400">Loading attendance history...</div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">No attendance history found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 font-semibold text-[11px] uppercase">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Check In</th>
                    <th className="py-3 px-4">Check Out</th>
                    <th className="py-3 px-4">Work Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono">
                  {history.map((item) => {
                    const dateStr = new Date(item.date).toISOString().split('T')[0];
                    const inStr = item.checkIn ? new Date(item.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
                    const outStr = item.checkOut ? new Date(item.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';

                    return (
                      <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{dateStr}</td>
                        <td className="py-3.5 px-4 font-sans">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                              item.status === 'PRESENT'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : item.status === 'ABSENT'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-gray-600">{inStr}</td>
                        <td className="py-3.5 px-4 text-gray-600">{outStr}</td>
                        <td className="py-3.5 px-4 font-bold text-indigo-600">{item.workHours || 0} hrs</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
