import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { Clock, Play, LogOut, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';

export default function MyAttendance() {
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const loadAttendance = useCallback(async (page = 1) => {
    try {
      const [todayRes, historyRes] = await Promise.all([
        api.attendance.getToday(),
        api.attendance.getMyHistory(page, 10)
      ]);

      if (todayRes.success) setTodayAttendance(todayRes.data);
      if (historyRes.success) {
        setHistory(historyRes.data.records || []);
        setPagination(historyRes.data.pagination || { page: 1, limit: 10, totalPages: 1, total: 0 });
      }
    } catch (err) {
      setError(err.message || 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendance(1);
  }, [loadAttendance]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.attendance.checkIn();
      setMessage('Checked in successfully!');
      await loadAttendance(pagination.page);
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
      setMessage('Checked out successfully!');
      await loadAttendance(pagination.page);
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
        <div className="pb-4 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-tight">My Attendance</h1>
          <p className="text-sm text-slate-400 mt-1">Daily check-in, check-out, and attendance history</p>
        </div>

        {/* Feedback Alerts */}
        {message && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Today's Attendance Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Today's Status</h2>
              <span
                className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                  isCheckedOut
                    ? 'bg-slate-800 text-slate-400 border-slate-700'
                    : isCheckedIn
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                {isCheckedOut ? 'Completed' : isCheckedIn ? 'Checked In' : 'Not Checked In'}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
              <span>Check-In: <strong className="text-white">{att?.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</strong></span>
              <span>Check-Out: <strong className="text-white">{att?.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</strong></span>
              <span>Work Hours: <strong className="text-indigo-400">{att?.workHours || 0} hrs</strong></span>
            </div>
          </div>

          <div>
            {!isCheckedIn ? (
              <button
                onClick={handleCheckIn}
                disabled={actionLoading}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50 flex items-center space-x-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Check In Now</span>
              </button>
            ) : !isCheckedOut ? (
              <button
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-all disabled:opacity-50 flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Check Out Now</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500 italic">Day Completed</span>
            )}
          </div>
        </div>

        {/* History Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Attendance History</h2>

          {loading ? (
            <div className="text-center py-8 text-slate-400">Loading history...</div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center bg-slate-950/50 border border-slate-800/60 rounded-xl text-xs text-slate-500">
              No historical attendance records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Check In</th>
                    <th className="py-3 px-4">Check Out</th>
                    <th className="py-3 px-4">Work Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {history.map((record) => {
                    const dateStr = new Date(record.date).toISOString().split('T')[0];
                    const inStr = record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';
                    const outStr = record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';

                    return (
                      <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-slate-200">{dateStr}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase border ${
                              record.status === 'PRESENT'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : record.status === 'ABSENT'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">{inStr}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">{outStr}</td>
                        <td className="py-3.5 px-4 font-bold text-indigo-400">{record.workHours || 0} hrs</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
              <span>Page {pagination.page} of {pagination.totalPages}</span>
              <div className="flex items-center space-x-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => loadAttendance(pagination.page - 1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadAttendance(pagination.page + 1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
