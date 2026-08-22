import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import Modal from '../components/common/Modal';
import { CalendarDays, CheckCircle2, AlertCircle } from 'lucide-react';

export default function LeaveRequests() {
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadLeaves = useCallback(async (status = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const params = { limit: 50 };
      if (status) params.status = status;
      const res = await api.leaves.getAll(params);
      if (res.success) {
        setLeaves(res.data.records || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadLeaves(statusFilter);
  }, [loadLeaves, statusFilter]);

  const handleApprove = async (leaveId) => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.leaves.approve(leaveId);
      setMessage('Leave request approved successfully!');
      await loadLeaves(statusFilter);
    } catch (err) {
      setError(err.message || 'Failed to approve leave');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (leaveId) => {
    setSelectedLeaveId(leaveId);
    setRejectionReason('');
    setRejectModalOpen(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;

    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.leaves.reject(selectedLeaveId, rejectionReason.trim());
      setMessage('Leave request rejected.');
      setRejectModalOpen(false);
      setSelectedLeaveId(null);
      setRejectionReason('');
      await loadLeaves(statusFilter);
    } catch (err) {
      setError(err.message || 'Failed to reject leave');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DCE5E1]">
          <div>
            <h1 className="text-xl font-bold text-[#17211F] tracking-tight">Leave Requests</h1>
            <p className="text-xs text-[#66736F] mt-1">Review and approve workforce time-off applications</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-1.5 bg-[#F6F8F7] p-1 rounded-lg border border-[#DCE5E1]">
            {['PENDING', 'APPROVED', 'REJECTED', ''].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  statusFilter === st
                    ? 'bg-white text-[#0F5C4D] shadow-xs'
                    : 'text-[#66736F] hover:text-[#17211F]'
                }`}
              >
                {st === '' ? 'All Requests' : st}
              </button>
            ))}
          </div>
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

        {/* Leave Requests Table Card */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCE5E1]/60 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-[#0F5C4D]" />
              <h3 className="text-sm font-bold text-[#17211F]">
                {statusFilter ? `${statusFilter} Requests` : 'All Leave Requests'}
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#66736F] font-mono">{leaves.length} Items</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-[#66736F]">Loading leave requests...</div>
          ) : leaves.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#66736F]">No leave requests found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE5E1] bg-[#F6F8F7]/50 text-[#66736F] font-semibold text-[11px] uppercase">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Leave Type</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5E1]/60">
                  {leaves.map((leave) => {
                    const empName = leave.employee
                      ? `${leave.employee.firstName} ${leave.employee.lastName}`
                      : 'Employee';
                    const startStr = new Date(leave.startDate).toISOString().split('T')[0];
                    const endStr = new Date(leave.endDate).toISOString().split('T')[0];
                    const isPending = leave.status === 'PENDING';
                    const isApproved = leave.status === 'APPROVED';
                    const isRejected = leave.status === 'REJECTED';

                    return (
                      <tr key={leave.id} className="hover:bg-[#F6F8F7]/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-[#17211F]">{empName}</span>
                          <p className="text-[10px] text-[#66736F] font-mono">{leave.employee?.employeeCode}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#EAF5F2] text-[#0F5C4D] border border-[#DCE5E1]">
                            {leave.leaveType}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#66736F]">
                          {startStr} to {endStr}
                        </td>
                        <td className="py-3.5 px-4 text-[#66736F] truncate max-w-xs">{leave.reason}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 text-[10px] font-bold rounded uppercase border ${
                              isApproved
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isRejected
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {leave.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {isPending ? (
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => openRejectModal(leave.id)}
                                disabled={actionLoading}
                                className="px-2.5 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold transition-all"
                              >
                                Reject
                              </button>
                              <button
                                onClick={() => handleApprove(leave.id)}
                                disabled={actionLoading}
                                className="px-2.5 py-1 rounded bg-[#0F5C4D] hover:bg-[#0A4338] text-white text-[11px] font-semibold transition-all shadow-xs"
                              >
                                Approve
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#66736F] font-medium">Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <Modal isOpen={rejectModalOpen} onClose={() => setRejectModalOpen(false)} title="Reject Leave Request">
        <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
          <p className="text-[#66736F]">Provide a mandatory reason for rejecting this leave request.</p>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
            rows={3}
            placeholder="Reason for rejection..."
            className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
          />
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={() => setRejectModalOpen(false)} className="px-3.5 py-2 rounded-lg bg-[#F6F8F7] text-[#17211F] font-medium">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="px-3.5 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-semibold">
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
