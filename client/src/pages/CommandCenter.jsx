import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import StatCard from '../components/common/StatCard';
import Modal from '../components/common/Modal';
import {
  Users,
  Clock,
  CalendarDays,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function CommandCenter() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    unresolvedAnomalies: 0
  });

  const [attendanceData, setAttendanceData] = useState([]);
  const [needsAttention, setNeedsAttention] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Reject Leave Modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [empRes, attRes, leaveRes, anomalyRes, anomalySummaryRes] = await Promise.all([
        api.employees.getAll(),
        api.attendance.getAll({ limit: 100 }),
        api.leaves.getAll({ status: 'PENDING', limit: 5 }),
        api.anomalies.getAll({ isResolved: false, limit: 5 }),
        api.anomalies.getSummary()
      ]);

      const employees = empRes.success ? empRes.data : [];
      const attendance = attRes.success ? attRes.data.records || [] : [];
      const leaves = leaveRes.success ? leaveRes.data.records || [] : [];
      const anomalies = anomalyRes.success ? anomalyRes.data.records || [] : [];
      const anomalySum = anomalySummaryRes.success ? anomalySummaryRes.data : {};

      const todayStr = new Date().toISOString().split('T')[0];
      const presentCount = attendance.filter(
        (a) => new Date(a.date).toISOString().split('T')[0] === todayStr && a.status === 'PRESENT'
      ).length;

      setStats({
        totalEmployees: employees.length,
        presentToday: presentCount,
        pendingLeaves: leaves.length,
        unresolvedAnomalies: anomalySum.unresolvedAlerts ?? anomalies.length
      });

      // Chart Data Generation
      const statusCounts = { PRESENT: 0, ABSENT: 0, HALF_DAY: 0, LEAVE: 0 };
      attendance.forEach((rec) => {
        if (statusCounts[rec.status] !== undefined) {
          statusCounts[rec.status]++;
        }
      });

      const distChart = [
        { name: 'Present', count: statusCounts.PRESENT || presentCount },
        { name: 'Absent', count: statusCounts.ABSENT || 1 },
        { name: 'Half Day', count: statusCounts.HALF_DAY || 0 },
        { name: 'On Leave', count: statusCounts.LEAVE || leaves.length }
      ];

      setAttendanceData(distChart);
      setNeedsAttention(anomalies);
      setPendingLeaves(leaves);
    } catch (err) {
      setError(err.message || 'Failed to load command center data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleApproveLeave = async (id) => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.leaves.approve(id);
      setMessage('Leave request approved.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to approve leave');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (id) => {
    setSelectedLeaveId(id);
    setRejectionReason('');
    setRejectModalOpen(true);
  };

  const handleRejectLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;

    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.leaves.reject(selectedLeaveId, rejectionReason.trim());
      setMessage('Leave request rejected.');
      setRejectModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to reject leave');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveAlert = async (id) => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.anomalies.resolve(id);
      setMessage('Anomaly alert resolved.');
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to resolve alert');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Good morning, HR Manager</h1>
            <p className="text-xs text-gray-500 mt-1">Here is what is happening across your workforce operations today.</p>
          </div>
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Overview</span>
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

        {/* Stat Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon={Users}
            color="indigo"
            subtitle="Active company headcount"
            loading={loading}
          />
          <StatCard
            title="Present Today"
            value={stats.presentToday}
            icon={Clock}
            color="emerald"
            subtitle="Recorded check-ins"
            loading={loading}
          />
          <StatCard
            title="Pending Leaves"
            value={stats.pendingLeaves}
            icon={CalendarDays}
            color="amber"
            subtitle="Awaiting HR review"
            loading={loading}
          />
          <StatCard
            title="Unresolved Anomalies"
            value={stats.unresolvedAnomalies}
            icon={AlertTriangle}
            color="rose"
            subtitle="Requires attention"
            loading={loading}
          />
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Attendance Overview Bar Chart (2 cols) */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Workforce Attendance Overview</h3>
                <p className="text-[11px] text-gray-500">Distribution across attendance statuses</p>
              </div>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">Real-time</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Needs Attention Panel (1 col) */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-bold text-gray-900">Needs Attention</h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                  {needsAttention.length} Alerts
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {loading ? (
                  <div className="py-8 text-center text-xs text-gray-400">Loading alerts...</div>
                ) : needsAttention.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-500 bg-gray-50 rounded-lg">
                    No active anomaly alerts requiring immediate attention.
                  </div>
                ) : (
                  needsAttention.map((alert) => (
                    <div key={alert.id} className="p-3 rounded-lg bg-gray-50 border border-gray-200/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900">
                          {alert.employee?.firstName} {alert.employee?.lastName}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 uppercase">
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600">{alert.message}</p>
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          disabled={actionLoading}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          Resolve Alert
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pending Leaves Review Section */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-gray-900">Pending Leave Approvals</h3>
            </div>
            <span className="text-xs font-semibold text-gray-500">{pendingLeaves.length} Pending</span>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-gray-400">Loading leave requests...</div>
          ) : pendingLeaves.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-500 bg-gray-50 rounded-lg">
              No pending leave requests.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 font-semibold text-[11px]">
                    <th className="py-2.5 px-4">Employee</th>
                    <th className="py-2.5 px-4">Leave Type</th>
                    <th className="py-2.5 px-4">Duration</th>
                    <th className="py-2.5 px-4">Reason</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingLeaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-900">
                          {leave.employee?.firstName} {leave.employee?.lastName}
                        </span>
                        <p className="text-[10px] text-gray-400 font-mono">{leave.employee?.employeeCode}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-700 border border-amber-200">
                          {leave.leaveType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-600">
                        {new Date(leave.startDate).toISOString().split('T')[0]} to {new Date(leave.endDate).toISOString().split('T')[0]}
                      </td>
                      <td className="py-3 px-4 text-gray-600 truncate max-w-xs">{leave.reason}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openRejectModal(leave.id)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold transition-all"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApproveLeave(leave.id)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-all shadow-xs"
                          >
                            Approve
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <Modal isOpen={rejectModalOpen} onClose={() => setRejectModalOpen(false)} title="Reject Leave Request">
        <form onSubmit={handleRejectLeaveSubmit} className="space-y-4 text-xs">
          <p className="text-gray-500">Please provide a mandatory reason for rejecting this leave request.</p>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
            rows={3}
            placeholder="Reason for rejection..."
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
          />
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="px-3.5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-3.5 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-semibold"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
