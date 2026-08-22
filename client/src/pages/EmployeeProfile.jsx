import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import {
  User,
  Clock,
  CheckCircle2,
  Building,
  Calendar,
  Mail,
  Shield,
  Play,
  LogOut as OutIcon,
  DollarSign,
  Award,
  AlertCircle,
  Edit3,
  Phone,
  MapPin,
  FileText,
  Save,
  X
} from 'lucide-react';

export default function EmployeeProfile() {
  const [profile, setProfile] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Edit Form State (Phone & Address ONLY)
  const [editForm, setEditForm] = useState({
    phone: '',
    address: ''
  });

  const loadData = useCallback(async () => {
    try {
      const [profRes, attRes] = await Promise.all([
        api.employees.getSelf(),
        api.attendance.getToday()
      ]);

      if (profRes.success) {
        setProfile(profRes.data);
        setEditForm({
          phone: profRes.data.phone || '',
          address: profRes.data.address || ''
        });
      }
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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setMessage(null);
    setError(null);

    try {
      const res = await api.employees.updateSelf(editForm);
      if (res.success) {
        setMessage('Profile details updated successfully!');
        setEditMode(false);
        await loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setActionLoading(false);
    }
  };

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">My Profile</h1>
            <p className="text-xs text-gray-500 mt-1">Personal profile, employment details & compensation</p>
          </div>

          <button
            onClick={() => { setEditMode(!editMode); setError(null); setMessage(null); }}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold shadow-xs transition-all"
          >
            {editMode ? <X className="w-4 h-4 text-gray-500" /> : <Edit3 className="w-4 h-4 text-indigo-600" />}
            <span>{editMode ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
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
          
          {/* Main Content (2 cols) */}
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

              {/* Profile Edit Mode Form vs View Mode */}
              {editMode ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 text-gray-600">
                    <span className="font-semibold text-indigo-700">Self-Service Profile Edit:</span> You may update your contact phone and address. Core organizational attributes (Code, Role, Department, Salary) are managed authoritatively by HR.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-gray-700 mb-1 block">Phone Number</label>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-gray-700 mb-1 block">Residential Address</label>
                      <input
                        type="text"
                        value={editForm.address}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        placeholder="City, State, Country"
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="px-3.5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{actionLoading ? 'Saving...' : 'Save Profile Changes'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* View Mode Attributes */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                    <span className="text-gray-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email Address</span>
                    <p className="font-semibold text-gray-900 truncate">{profile?.user?.email}</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                    <span className="text-gray-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone Number</span>
                    <p className="font-semibold text-gray-900">{profile?.phone || 'Not specified'}</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                    <span className="text-gray-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Residential Address</span>
                    <p className="font-semibold text-gray-900 truncate">{profile?.address || 'Not specified'}</p>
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
              )}

              {/* Skills */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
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

            {/* Document Management Section */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" /> Employee Documents
                </span>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">Local Verified</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">Offer_Letter.pdf</p>
                      <p className="text-[10px] text-gray-400">Employment Contract</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Verified</span>
                </div>

                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">ID_Proof_Passport.pdf</p>
                      <p className="text-[10px] text-gray-400">Identity Document</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Verified</span>
                </div>
              </div>
            </div>

          </div>

          {/* Today's Attendance Action Widget (1 col) */}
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
                <div className="p-3 text-center rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-500 font-semibold">
                  Today's attendance completed. Checked Out ✓
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
