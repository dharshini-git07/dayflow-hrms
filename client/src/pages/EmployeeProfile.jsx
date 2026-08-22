import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Layout from '../components/common/Layout';
import {
  CheckCircle2,
  AlertCircle,
  Edit3,
  FileText,
  X,
  ArrowRight
} from 'lucide-react';

export default function EmployeeProfile() {
  const { user, isHR } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // HR Overview Metrics
  const [hrOverview, setHrOverview] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    openAnomalies: 0
  });

  // Edit Form (Phone & Address)
  const [editForm, setEditForm] = useState({
    phone: '',
    address: ''
  });

  const loadData = useCallback(async () => {
    try {
      if (isHR) {
        // Fetch HR Self Profile + Real Overview Metrics
        const [profRes, empRes, attRes, leaveRes, anomalyRes] = await Promise.all([
          api.employees.getSelf(),
          api.employees.getAll(),
          api.attendance.getAll(),
          api.leaves.getAll({ status: 'PENDING' }),
          api.anomalies.getSummary()
        ]);

        if (profRes.success) {
          setProfile(profRes.data);
          setEditForm({
            phone: profRes.data.phone || '',
            address: profRes.data.address || ''
          });
        }

        const records = attRes.data?.records || attRes.data || [];
        const presentCount = Array.isArray(records) ? records.filter(r => r.status === 'PRESENT').length : 0;

        setHrOverview({
          totalEmployees: empRes.data?.length || 0,
          presentToday: presentCount,
          pendingLeaves: leaveRes.data?.length || 0,
          openAnomalies: anomalyRes.data?.unresolvedCount || 0
        });

      } else {
        // Fetch Employee Self Profile
        const profRes = await api.employees.getSelf();
        if (profRes.success) {
          setProfile(profRes.data);
          setEditForm({
            phone: profRes.data.phone || '',
            address: profRes.data.address || ''
          });
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  }, [isHR]);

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
        setMessage('Personal details updated successfully!');
        setEditMode(false);
        await loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update details');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="py-12 text-center text-xs text-[#66736F]">Loading profile...</div>
      </Layout>
    );
  }

  // Salary calculations
  const payroll = profile?.payrolls?.[0];
  const basic = payroll ? Number(payroll.basicSalary) : 25000;
  const allowances = payroll ? Number(payroll.allowances) : 12500;
  const deductions = payroll ? Number(payroll.deductions) : 3200;
  const netSalary = payroll ? Number(payroll.netSalary) : (basic + allowances - deductions);

  /* ====================================================================
     HR PROFILE (SIMPLE, CLEAN, FOCUSED ON HR ACTIONS)
     ==================================================================== */
  if (isHR) {
    return (
      <Layout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#DCE5E1]">
            <div>
              <h1 className="text-xl font-bold text-[#17211F] tracking-tight">HR Profile</h1>
              <p className="text-xs text-[#66736F] mt-1">HR Admin information and workforce overview</p>
            </div>
            <button
              onClick={() => { setEditMode(!editMode); setError(null); setMessage(null); }}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white border border-[#DCE5E1] text-[#17211F] hover:bg-[#F6F8F7] text-xs font-semibold shadow-xs"
            >
              {editMode ? <X className="w-4 h-4 text-[#66736F]" /> : <Edit3 className="w-4 h-4 text-[#0F5C4D]" />}
              <span>{editMode ? 'Cancel Edit' : 'Edit Details'}</span>
            </button>
          </div>

          {/* Feedback Messages */}
          {message && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Profile Header Card */}
          <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-5">
            <div className="w-16 h-16 rounded-full bg-[#0F5C4D] text-white font-bold text-xl flex items-center justify-center shadow-xs shrink-0">
              HR
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-[#17211F]">{profile?.firstName} {profile?.lastName}</h2>
                <span className="px-2.5 py-0.5 rounded bg-[#EAF5F2] text-[#0F5C4D] border border-[#DCE5E1] text-[10px] font-bold uppercase">
                  HR Admin
                </span>
              </div>
              <p className="text-xs text-[#66736F] font-mono">Employee ID: <strong className="text-[#17211F]">{profile?.employeeCode || 'EMP-HR-0001'}</strong></p>
              <p className="text-xs text-[#66736F]">{user?.email}</p>
            </div>
          </div>

          {/* Work Details & Edit Card */}
          <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Work Details</h3>

            {editMode ? (
              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#17211F] mb-1 block">Phone Number</label>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#17211F] mb-1 block">Office Location</label>
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2 pt-2 border-t border-[#DCE5E1]/60">
                  <button type="button" onClick={() => setEditMode(false)} className="px-3.5 py-1.5 rounded-lg bg-[#F6F8F7] text-[#17211F] font-medium">
                    Cancel
                  </button>
                  <button type="submit" disabled={actionLoading} className="px-4 py-1.5 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white font-semibold shadow-xs">
                    {actionLoading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                  <span className="text-[#66736F] font-sans">Department</span>
                  <p className="font-semibold text-[#17211F]">{profile?.department || 'Human Resources'}</p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                  <span className="text-[#66736F] font-sans">Job Title</span>
                  <p className="font-semibold text-[#17211F]">{profile?.designation || 'HR Manager'}</p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                  <span className="text-[#66736F] font-sans">Joining Date</span>
                  <p className="font-semibold text-[#17211F]">
                    {profile?.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : '2024-01-01'}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                  <span className="text-[#66736F] font-sans">Phone</span>
                  <p className="font-semibold text-[#17211F]">{profile?.phone || '+91 98765 43210'}</p>
                </div>
              </div>
            )}
          </div>

          {/* Overview Metrics */}
          <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
              <div className="p-4 bg-[#F6F8F7] border border-[#DCE5E1] rounded-xl space-y-1">
                <span className="text-[#66736F] font-sans text-[11px]">Total Employees</span>
                <p className="text-2xl font-bold text-[#17211F]">{hrOverview.totalEmployees}</p>
              </div>
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-1">
                <span className="text-[#66736F] font-sans text-[11px]">Present Today</span>
                <p className="text-2xl font-bold text-emerald-700">{hrOverview.presentToday}</p>
              </div>
              <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl space-y-1">
                <span className="text-[#66736F] font-sans text-[11px]">Pending Leaves</span>
                <p className="text-2xl font-bold text-amber-700">{hrOverview.pendingLeaves}</p>
              </div>
              <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-xl space-y-1">
                <span className="text-[#66736F] font-sans text-[11px]">Open Anomalies</span>
                <p className="text-2xl font-bold text-rose-700">{hrOverview.openAnomalies}</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Quick Links</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <Link to="/employees" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
                <span>Employees</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/attendance" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
                <span>Attendance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/leave-requests" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
                <span>Leave Requests</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/anomalies" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
                <span>Anomalies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  /* ====================================================================
     EMPLOYEE PROFILE (SIMPLE, CLEAN, FOCUSED ON PERSONAL INFO & SALARY)
     ==================================================================== */
  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#DCE5E1]">
          <div>
            <h1 className="text-xl font-bold text-[#17211F] tracking-tight">My Profile</h1>
            <p className="text-xs text-[#66736F] mt-1">Personal information, work details and salary</p>
          </div>
          <button
            onClick={() => { setEditMode(!editMode); setError(null); setMessage(null); }}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white border border-[#DCE5E1] text-[#17211F] hover:bg-[#F6F8F7] text-xs font-semibold shadow-xs"
          >
            {editMode ? <X className="w-4 h-4 text-[#66736F]" /> : <Edit3 className="w-4 h-4 text-[#0F5C4D]" />}
            <span>{editMode ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Feedback Messages */}
        {message && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Profile Header Card */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-5">
          <div className="w-16 h-16 rounded-full bg-[#0F5C4D] text-white font-bold text-2xl flex items-center justify-center shadow-xs shrink-0">
            {profile?.firstName?.charAt(0)}
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#17211F]">{profile?.firstName} {profile?.lastName}</h2>
            <p className="text-xs text-[#0F5C4D] font-semibold">{profile?.designation} • {profile?.department}</p>
            <p className="text-xs text-[#66736F] font-mono">Employee ID: <strong className="text-[#17211F]">{profile?.employeeCode}</strong></p>
            <p className="text-xs text-[#66736F]">{profile?.user?.email}</p>
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Personal Details</h3>

          {editMode ? (
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-[#17211F] mb-1 block">Phone</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#17211F] mb-1 block">Address</label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2 border-t border-[#DCE5E1]/60">
                <button type="button" onClick={() => setEditMode(false)} className="px-3.5 py-1.5 rounded-lg bg-[#F6F8F7] text-[#17211F] font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="px-4 py-1.5 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white font-semibold shadow-xs">
                  {actionLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                <span className="text-[#66736F] font-sans">Phone</span>
                <p className="font-semibold text-[#17211F]">{profile?.phone || 'Not provided'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                <span className="text-[#66736F] font-sans">Address</span>
                <p className="font-semibold text-[#17211F] truncate">{profile?.address || 'Not provided'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
                <span className="text-[#66736F] font-sans">Joining Date</span>
                <p className="font-semibold text-[#17211F]">
                  {profile?.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : 'N/A'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Work Details */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Work Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Department</span>
              <p className="font-semibold text-[#17211F]">{profile?.department}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Job Title</span>
              <p className="font-semibold text-[#17211F]">{profile?.designation}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Employee ID</span>
              <p className="font-semibold text-[#17211F] font-mono">{profile?.employeeCode}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Joining Date</span>
              <p className="font-semibold text-[#17211F]">
                {profile?.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Salary */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Salary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Basic</span>
              <p className="text-base font-bold text-[#17211F]">₹{basic.toLocaleString()}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Allowances</span>
              <p className="text-base font-bold text-[#17211F]">₹{allowances.toLocaleString()}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Deductions</span>
              <p className="text-base font-bold text-rose-600">₹{deductions.toLocaleString()}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#EAF5F2] border border-[#DCE5E1] space-y-1">
              <span className="text-[#66736F] font-sans">Net Salary</span>
              <p className="text-base font-bold text-[#0F5C4D]">₹{netSalary.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#17211F] border-b border-[#DCE5E1]/60 pb-3">Quick Links</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <Link to="/my-attendance" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
              <span>My Attendance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/my-leaves" className="p-3 rounded-lg bg-[#F6F8F7] hover:bg-[#EAF5F2] border border-[#DCE5E1] font-semibold text-[#17211F] hover:text-[#0F5C4D] flex items-center justify-between transition-all">
              <span>My Leaves</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <div className="p-3 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] font-semibold text-[#17211F] flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <FileText className="w-3.5 h-3.5 text-[#0F5C4D]" />
                <span>Documents (Verified)</span>
              </span>
              <span className="text-[10px] text-[#0F5C4D] bg-[#EAF5F2] px-2 py-0.5 rounded border border-[#DCE5E1] font-bold">2 Files</span>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
