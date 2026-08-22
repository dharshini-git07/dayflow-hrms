import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { User, Clock, CheckCircle2, Building, Calendar, Mail, Shield, Play, LogOut as OutIcon, DollarSign, Award, AlertCircle } from 'lucide-react';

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

  if (loading) {
    return (
      <Layout>
        <div className="p-8 text-center text-gray-400 text-xs">Loading Profile...</div>
      </Layout>
    );
  }

  const att = todayAttendance?.attendance;
  const isCheckedIn = todayAttendance?.checkedIn;
  const isCheckedOut = todayAttendance?.checkedOut;

  // Salary calculations
  const payroll = profile?.payrolls?.[0];
  const basic = payroll ? Number(payroll.basicSalary) : 25000;
  const hra = basic * 0.5;
  const allowances = payroll ? Number(payroll.allowances) : 12500;
  const deductions = payroll ? Number(payroll.deductions) : 3200;
  const netSalary = payroll ? Number(payroll.netSalary) : (basic + hra + allowances - deductions);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">My Profile</h1>
          <p className="text-xs text-gray-500 mt-1">Personal profile, employment details & daily check-in</p>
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

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Profile Main Content (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Header Profile Box */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-5 border-b border-gray-100 pb-6">
                <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
                  {profile?.firstName?.charAt(0)}
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-gray-900">{profile?.firstName} {profile?.lastName}</h2>
                  <p className="text-xs text-indigo-600 font-semibold">{profile?.designation} • {profile?.department}</p>
                  <div className="flex items-center space-x-2 pt-0.5 text-xs text-gray-500 font-mono">
                    <span>ID: <strong className="text-gray-900">{profile?.employeeCode}</strong></span>
                    <span>•</span>
                    <span className="text-emerald-700 font-sans">Dayflow Technologies</span>
                  </div>
                </div>
              </div>

              {/* Personal & Job Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email Address</span>
                  <p className="font-semibold text-gray-900 truncate">{profile?.user?.email}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Role</span>
                  <p className="font-semibold text-indigo-600">{profile?.user?.role}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Department</span>
                  <p className="font-semibold text-gray-900">{profile?.department} ({profile?.designation})</p>
                </div>

                <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Joining Date</span>
                  <p className="font-semibold text-gray-900">
                    {profile?.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5"><Award className="w-4 h-4 text-indigo-600" /> Core Skills</span>
                <div className="flex flex-wrap gap-2">
                  {['React.js', 'Node.js', 'PostgreSQL', 'REST APIs', 'Prisma ORM'].map((skill) => (
                    <span key={skill} className="px-2.5 py-1 rounded bg-gray-100 border border-gray-200 text-gray-700 text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Compensation Card */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" /> Compensation & Pay Structure
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Monthly Breakdown</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500">Basic Salary (50%)</span>
                  <p className="text-base font-bold text-gray-900">₹{basic.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500">HRA Allowance (50% Basic)</span>
                  <p className="text-base font-bold text-gray-900">₹{hra.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500">Fixed Allowances</span>
                  <p className="text-base font-bold text-gray-900">₹{allowances.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500">PF & Tax Deductions</span>
                  <p className="text-base font-bold text-rose-600">₹{deductions.toLocaleString()}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 font-semibold">Net Calculated Monthly Compensation</p>
                  <p className="text-lg font-bold text-emerald-700 font-mono">₹{netSalary.toLocaleString()}</p>
                </div>
                <span className="text-[10px] font-bold uppercase text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">PROCESSED</span>
              </div>
            </div>

          </div>

          {/* Today's Attendance Widget (1 col) */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" /> Today's Attendance
                </span>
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

              <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-gray-500">Check-In:</span>
                  <span className="text-gray-900 font-semibold">
                    {att?.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Check-Out:</span>
                  <span className="text-gray-900 font-semibold">
                    {att?.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2">
                  <span className="text-gray-500">Work Hours:</span>
                  <span className="font-bold text-indigo-600">{att?.workHours || 0} hrs</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div>
              {!isCheckedIn ? (
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Check In Now</span>
                </button>
              ) : !isCheckedOut ? (
                <button
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                >
                  <OutIcon className="w-4 h-4" />
                  <span>Check Out Now</span>
                </button>
              ) : (
                <div className="p-3 text-center rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-500">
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
