import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import Modal from '../components/common/Modal';
import { CalendarDays, Plus, CheckCircle2, AlertCircle } from 'lucide-react';

export default function MyLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    leaveType: 'PAID',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.leaves.getMyLeaves();
      if (res.success) {
        setLeaves(res.data.records || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load leave history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      await api.leaves.apply(formData);
      setMessage('Leave request submitted successfully!');
      setApplyModalOpen(false);
      setFormData({ leaveType: 'PAID', startDate: '', endDate: '', reason: '' });
      await loadLeaves();
    } catch (err) {
      setError(err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DCE5E1]">
          <div>
            <h1 className="text-xl font-bold text-[#17211F] tracking-tight">My Leave Requests</h1>
            <p className="text-xs text-[#66736F] mt-1">Apply for time off and track application status</p>
          </div>

          <button
            onClick={() => setApplyModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for Leave</span>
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

        {/* Leaves Table Card */}
        <div className="bg-white border border-[#DCE5E1] rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCE5E1]/60 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-[#0F5C4D]" />
              <h3 className="text-sm font-bold text-[#17211F]">Leave Applications</h3>
            </div>
            <span className="text-xs font-semibold text-[#66736F] font-mono">{leaves.length} Applications</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-[#66736F]">Loading leave requests...</div>
          ) : leaves.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#66736F]">No leave applications found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE5E1] bg-[#F6F8F7]/50 text-[#66736F] font-semibold text-[11px] uppercase">
                    <th className="py-3 px-4">Leave Type</th>
                    <th className="py-3 px-4">Start Date</th>
                    <th className="py-3 px-4">End Date</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5E1]/60 font-mono">
                  {leaves.map((leave) => {
                    const startStr = new Date(leave.startDate).toISOString().split('T')[0];
                    const endStr = new Date(leave.endDate).toISOString().split('T')[0];
                    const isPending = leave.status === 'PENDING';
                    const isApproved = leave.status === 'APPROVED';
                    const isRejected = leave.status === 'REJECTED';

                    return (
                      <tr key={leave.id} className="hover:bg-[#F6F8F7]/70 transition-colors">
                        <td className="py-3.5 px-4 font-sans">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#EAF5F2] text-[#0F5C4D] border border-[#DCE5E1]">
                            {leave.leaveType}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#17211F]">{startStr}</td>
                        <td className="py-3.5 px-4 text-[#17211F]">{endStr}</td>
                        <td className="py-3.5 px-4 font-sans text-[#66736F] truncate max-w-xs">{leave.reason}</td>
                        <td className="py-3.5 px-4 font-sans">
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Apply Leave Modal */}
      <Modal isOpen={applyModalOpen} onClose={() => setApplyModalOpen(false)} title="Apply for Time Off">
        <form onSubmit={handleApplySubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-[#17211F] mb-1 block">Leave Type</label>
            <select
              value={formData.leaveType}
              onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
            >
              <option value="PAID">PAID LEAVE</option>
              <option value="SICK">SICK LEAVE</option>
              <option value="UNPAID">UNPAID LEAVE</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#17211F] mb-1 block">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
                className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
              />
            </div>
            <div>
              <label className="font-semibold text-[#17211F] mb-1 block">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
                className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#17211F] mb-1 block">Reason for Leave</label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
              rows={3}
              placeholder="State reason for time off..."
              className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setApplyModalOpen(false)} className="px-3.5 py-2 rounded-lg bg-[#F6F8F7] text-[#17211F] font-medium">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="px-3.5 py-2 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white font-semibold disabled:opacity-50">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
