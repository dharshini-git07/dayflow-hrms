import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { CalendarDays, CheckCircle2, AlertTriangle, Send } from 'lucide-react';

export default function MyLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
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
    try {
      const res = await api.leaves.getMyLeaves({ limit: 50 });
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      await api.leaves.apply(formData);
      setMessage('Leave application submitted successfully!');
      setFormData({
        leaveType: 'PAID',
        startDate: '',
        endDate: '',
        reason: ''
      });
      await loadLeaves();
    } catch (err) {
      setError(err.message || 'Failed to submit leave application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-tight">My Leaves</h1>
          <p className="text-sm text-slate-400 mt-1">Apply for leave and track approval status</p>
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

        {/* Main Grid: Application Form (1 col) + History (2 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Apply Leave Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <CalendarDays className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">Apply for Leave</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-400 mb-1 block">Leave Type</label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="PAID">PAID LEAVE</option>
                  <option value="SICK">SICK LEAVE</option>
                  <option value="UNPAID">UNPAID LEAVE</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-400 mb-1 block">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-400 mb-1 block">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-400 mb-1 block">Reason for Leave</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Provide reason for request..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 mt-2"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
              </button>
            </form>
          </div>

          {/* Leave History List (2 cols) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-white tracking-tight">Leave History</h2>

            {loading ? (
              <div className="text-center py-8 text-slate-400">Loading leave requests...</div>
            ) : leaves.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/50 border border-slate-800/60 rounded-xl text-xs text-slate-500">
                No leave requests found.
              </div>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {leaves.map((leave) => {
                  const startStr = new Date(leave.startDate).toISOString().split('T')[0];
                  const endStr = new Date(leave.endDate).toISOString().split('T')[0];
                  const isApproved = leave.status === 'APPROVED';
                  const isRejected = leave.status === 'REJECTED';

                  return (
                    <div
                      key={leave.id}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white">{leave.leaveType} LEAVE</span>
                          <span className="text-slate-400">• {startStr} to {endStr}</span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase border ${
                            isApproved
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : isRejected
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}
                        >
                          {leave.status}
                        </span>
                      </div>

                      <p className="text-slate-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        "{leave.reason}"
                      </p>

                      {isRejected && leave.rejectionReason && (
                        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px]">
                          <strong>Rejection Reason:</strong> {leave.rejectionReason}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </Layout>
  );
}
