import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { User, Clock, CheckCircle2, Building, Calendar, Mail, Shield, Play, LogOut as OutIcon } from 'lucide-react';

export default function EmployeeProfile() {
  const [profile, setProfile] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [profRes, attRes] = await Promise.all([
        api.employees.getSelf(),
        api.attendance.getToday()
      ]);

      if (profRes.success) setProfile(profRes.data);
      if (attRes.success) setTodayAttendance(attRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load profile data');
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
      const res = await api.attendance.checkIn();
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
      const res = await api.attendance.checkOut();
      setMessage('Successfully checked out for today!');
      await loadData();
    } catch (err) {
      setError(err.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 text-center text-slate-400">Loading Profile...</div>
      </Layout>
    );
  }

  const att = todayAttendance?.attendance;
  const isCheckedIn = todayAttendance?.checkedIn;
  const isCheckedOut = todayAttendance?.checkedOut;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-tight">Employee Profile</h1>
          <p className="text-sm text-slate-400 mt-1">Personal information & daily attendance status</p>
        </div>

        {/* Feedback Messages */}
        {message && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {/* Profile Card & Today's Attendance Widget Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Profile Card (2 cols) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center space-x-4 border-b border-slate-800 pb-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-2xl text-indigo-400">
                {profile?.firstName?.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{profile?.firstName} {profile?.lastName}</h2>
                <p className="text-xs text-indigo-400 font-semibold mt-0.5">{profile?.designation}</p>
                <p className="text-xs text-slate-400 mt-0.5">{profile?.department} Department</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email Address</span>
                <p className="font-semibold text-white truncate">{profile?.user?.email}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Employee Code</span>
                <p className="font-mono font-semibold text-white">{profile?.employeeCode}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Role</span>
                <p className="font-semibold text-indigo-400">{profile?.user?.role}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Joining Date</span>
                <p className="font-semibold text-white">
                  {profile?.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Today's Attendance Action Widget (1 col) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-400" /> Today's Attendance
                </span>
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

              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">Check-In:</span>
                  <span className="text-slate-200">
                    {att?.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Check-Out:</span>
                  <span className="text-slate-200">
                    {att?.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-800/80 pt-2">
                  <span className="text-slate-400">Work Hours:</span>
                  <span className="font-bold text-indigo-400">{att?.workHours || 0} hrs</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {!isCheckedIn ? (
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Check In Now</span>
                </button>
              ) : !isCheckedOut ? (
                <button
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-all disabled:opacity-50"
                >
                  <OutIcon className="w-4 h-4" />
                  <span>Check Out Now</span>
                </button>
              ) : (
                <div className="p-3 text-center rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                  Attendance for today has been recorded.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
