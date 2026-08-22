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
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldAlert,
  Search,
  UserX,
  FileText,
  Activity
} from 'lucide-react';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

export default function CommandCenter() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState(null);

  // Dashboard Data State
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [anomalySummary, setAnomalySummary] = useState(null);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch all dashboard data
  const loadDashboardData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setError(null);

    try {
      // Execute detection first or fetch directly
      const [empRes, attRes, leaveRes, anomalyRes, summaryRes] = await Promise.allSettled([
        api.employees.getAll(),
        api.attendance.getAll({ limit: 100 }),
        api.leaves.getAll({ status: 'PENDING', limit: 50 }),
        api.anomalies.getAll({ isResolved: false, limit: 50 }),
        api.anomalies.getSummary()
      ]);

      if (empRes.status === 'fulfilled' && empRes.value.success) {
        setEmployees(empRes.value.data || []);
      }
      if (attRes.status === 'fulfilled' && attRes.value.success) {
        setAttendanceRecords(attRes.value.data?.records || []);
      }
      if (leaveRes.status === 'fulfilled' && leaveRes.value.success) {
        setPendingLeaves(leaveRes.value.data?.records || []);
      }
      if (anomalyRes.status === 'fulfilled' && anomalyRes.value.success) {
        setAnomalies(anomalyRes.value.data?.records || []);
      }
      if (summaryRes.status === 'fulfilled' && summaryRes.value.success) {
        setAnomalySummary(summaryRes.value.data || null);
      }
    } catch (err) {
      console.error('[CommandCenter] Data load error:', err);
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Trigger Anomaly Detection Engine
  const handleTriggerDetection = async () => {
    setDetecting(true);
    try {
      await api.anomalies.detect();
      await loadDashboardData();
    } catch (err) {
      alert(`Detection failed: ${err.message}`);
    } finally {
      setDetecting(false);
    }
  };

  // Resolve Anomaly
  const handleResolveAnomaly = async (alertId) => {
    setActionLoading(true);
    try {
      await api.anomalies.resolve(alertId);
      await loadDashboardData();
    } catch (err) {
      alert(`Failed to resolve anomaly: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Approve Leave
  const handleApproveLeave = async (leaveId) => {
    setActionLoading(true);
    try {
      await api.leaves.approve(leaveId);
      await loadDashboardData();
    } catch (err) {
      alert(`Failed to approve leave: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Open Reject Modal
  const openRejectModal = (leaveId) => {
    setSelectedLeaveId(leaveId);
    setRejectionReason('');
    setRejectModalOpen(true);
  };

  // Submit Rejection
  const handleRejectLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;

    setActionLoading(true);
    try {
      await api.leaves.reject(selectedLeaveId, rejectionReason.trim());
      setRejectModalOpen(false);
      setSelectedLeaveId(null);
      setRejectionReason('');
      await loadDashboardData();
    } catch (err) {
      alert(`Failed to reject leave: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Metric Computations
  const totalEmployeesCount = employees.length;
  const presentTodayCount = attendanceRecords.filter((a) => a.status === 'PRESENT').length;
  const pendingLeavesCount = pendingLeaves.length;
  const unresolvedAnomaliesCount = anomalySummary?.unresolvedAlerts ?? anomalies.length;

  // Chart Data: Attendance Distribution
  const presentCount = attendanceRecords.filter((a) => a.status === 'PRESENT').length;
  const absentCount = attendanceRecords.filter((a) => a.status === 'ABSENT').length;
  const leaveCount = attendanceRecords.filter((a) => a.status === 'LEAVE').length;
  const halfDayCount = attendanceRecords.filter((a) => a.status === 'HALF_DAY').length;

  const pieChartData = [
    { name: 'Present', value: presentCount || (totalEmployeesCount > 0 ? totalEmployeesCount - pendingLeavesCount : 1), color: '#10B981' },
    { name: 'Absent', value: absentCount, color: '#EF4444' },
    { name: 'Leave', value: leaveCount || pendingLeavesCount, color: '#F59E0B' },
    { name: 'Half Day', value: halfDayCount, color: '#3B82F6' }
  ].filter((item) => item.value > 0);

  // Chart Data: Work Hours per Employee (Top 5 Recent)
  const barChartData = attendanceRecords.slice(0, 6).map((att) => ({
    name: att.employee ? `${att.employee.firstName}` : 'EMP',
    workHours: att.workHours || 0
  }));

  return (
    <Layout>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">HR Command Center</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Operational Real-Time
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">Real-time workforce insights and attention areas</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleTriggerDetection}
            disabled={detecting}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-all disabled:opacity-50"
          >
            <Activity className={`w-4 h-4 text-indigo-400 ${detecting ? 'animate-spin' : ''}`} />
            <span>{detecting ? 'Analyzing...' : 'Run Detection'}</span>
          </button>

          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => loadDashboardData(true)} className="text-xs font-bold underline hover:text-rose-300">
            Retry
          </button>
        </div>
      )}

      {/* Top Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Employees"
          value={totalEmployeesCount}
          icon={Users}
          color="indigo"
          subtitle="Registered staff"
          loading={loading}
        />
        <StatCard
          title="Present Today"
          value={presentTodayCount}
          icon={Clock}
          color="emerald"
          subtitle="Active checked-in staff"
          loading={loading}
        />
        <StatCard
          title="Pending Leave Requests"
          value={pendingLeavesCount}
          icon={CalendarDays}
          color="amber"
          subtitle="Awaiting HR approval"
          loading={loading}
        />
        <StatCard
          title="Unresolved Anomalies"
          value={unresolvedAnomaliesCount}
          icon={AlertTriangle}
          color="rose"
          subtitle="Active operational alerts"
          loading={loading}
        />
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols wide on desktop): Needs Attention + Analytics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section B: Needs Attention (Unresolved Anomalies) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                <h2 className="text-lg font-bold text-white tracking-tight">Needs Attention</h2>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {anomalies.length} Unresolved Alerts
              </span>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-16 bg-slate-800/60 rounded-xl animate-pulse"></div>
                <div className="h-16 bg-slate-800/60 rounded-xl animate-pulse"></div>
              </div>
            ) : anomalies.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/50 border border-slate-800/60 rounded-xl space-y-2">
                <Sparkles className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-200">No active anomalies 🎉</p>
                <p className="text-xs text-slate-500">Workforce attendance is running smoothly.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {anomalies.map((alert) => {
                  const isHigh = alert.severity === 'HIGH';
                  const empName = alert.employee
                    ? `${alert.employee.firstName} ${alert.employee.lastName}`
                    : 'Employee';

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border flex items-start justify-between gap-4 transition-all ${
                        isHigh
                          ? 'bg-rose-500/10 border-rose-500/30'
                          : 'bg-amber-500/10 border-amber-500/30'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-sm">{empName}</span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase border ${
                              isHigh
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {alert.severity}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            {alert.alertType.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{alert.message}</p>
                      </div>

                      <button
                        onClick={() => handleResolveAnomaly(alert.id)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600/20 hover:text-emerald-400 hover:border-emerald-500/30 border border-slate-700 text-xs font-semibold text-slate-200 transition-all shrink-0"
                      >
                        Resolve
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section C: Attendance Analytics (Recharts) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white tracking-tight">Attendance Analytics</h2>
              <span className="text-xs text-slate-400">Distribution & Recent Work Hours</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Pie Chart */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400 text-center">Status Distribution</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                      />
                      <Legend formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400 text-center">Recent Employee Work Hours</p>
                <div className="h-56">
                  {barChartData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      No attendance data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                        />
                        <Bar dataKey="workHours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (1 Col wide): Pending Leaves + Employee Risk Indicators */}
        <div className="space-y-6">
          
          {/* Section D: Pending Leave Requests */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <CalendarDays className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white tracking-tight">Pending Leaves</h2>
              </div>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                {pendingLeaves.length}
              </span>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-20 bg-slate-800/60 rounded-xl animate-pulse"></div>
              </div>
            ) : pendingLeaves.length === 0 ? (
              <div className="p-6 text-center bg-slate-950/50 border border-slate-800/60 rounded-xl space-y-1">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-300">No pending leave requests</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                {pendingLeaves.map((leave) => {
                  const empName = leave.employee
                    ? `${leave.employee.firstName} ${leave.employee.lastName}`
                    : 'Employee';
                  const startStr = new Date(leave.startDate).toISOString().split('T')[0];
                  const endStr = new Date(leave.endDate).toISOString().split('T')[0];

                  return (
                    <div
                      key={leave.id}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-white">{empName}</p>
                          <p className="text-[11px] text-slate-400">{startStr} to {endStr}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {leave.leaveType}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                        "{leave.reason}"
                      </p>

                      <div className="flex items-center justify-end space-x-2 pt-1">
                        <button
                          onClick={() => openRejectModal(leave.id)}
                          disabled={actionLoading}
                          className="px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold transition-all"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApproveLeave(leave.id)}
                          disabled={actionLoading}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section E: Employee Attention / Risk Indicators */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white tracking-tight">Employee Attention</h2>
              </div>
              <span className="text-[11px] text-slate-400">Operational Risk</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Operational attention indicators based on unresolved anomaly alert counts.
            </p>

            {loading ? (
              <div className="space-y-3">
                <div className="h-16 bg-slate-800/60 rounded-xl animate-pulse"></div>
              </div>
            ) : !anomalySummary?.concerningEmployees || anomalySummary.concerningEmployees.length === 0 ? (
              <div className="p-6 text-center bg-slate-950/50 border border-slate-800/60 rounded-xl">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto mb-1" />
                <p className="text-xs font-semibold text-slate-300">All employees operating normally</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {anomalySummary.concerningEmployees.map((emp) => {
                  const isHigh = emp.riskIndicators >= 3;
                  const isMedium = emp.riskIndicators === 1 || emp.riskIndicators === 2;

                  return (
                    <div
                      key={emp.employeeId}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-white">{emp.employeeName}</p>
                          <p className="text-[11px] text-slate-400">{emp.department} • {emp.employeeCode}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md border ${
                            isHigh
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : isMedium
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}
                        >
                          {isHigh ? 'HIGH ATTENTION' : isMedium ? 'MEDIUM ATTENTION' : 'NORMAL'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {emp.alerts.map((a) => (
                          <span
                            key={a}
                            className="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-900 border border-slate-800 text-slate-400"
                          >
                            {a.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Reject Leave Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Leave Request"
      >
        <form onSubmit={handleRejectLeaveSubmit} className="space-y-4">
          <p className="text-xs text-slate-400">
            Please provide a mandatory reason for rejecting this leave request.
          </p>

          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter reason for rejection (required)..."
            required
            rows={4}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
          />

          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading || !rejectionReason.trim()}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold disabled:opacity-50"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
