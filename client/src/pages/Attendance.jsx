import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { Clock, Filter, AlertCircle, ChevronLeft, ChevronRight, Users, CheckCircle2, XCircle } from 'lucide-react';

export default function Attendance() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAttendance = useCallback(async (page = 1, status = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: 20 };
      if (status) params.status = status;
      const res = await api.attendance.getAll(params);
      if (res.success) {
        setAttendanceRecords(res.data.records || []);
        setPagination(res.data.pagination || { page: 1, limit: 20, totalPages: 1, total: 0 });
      }
    } catch (err) {
      setError(err.message || 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAttendance(1, statusFilter);
  }, [loadAttendance, statusFilter]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Workforce Attendance</h1>
            <p className="text-xs text-gray-500 mt-1">Company-wide daily attendance & check-in logs</p>
          </div>

          {/* Status Filters */}
          <div className="flex items-center space-x-1.5 bg-gray-100 p-1 rounded-lg border border-gray-200">
            {['', 'PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  statusFilter === st
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st === '' ? 'All' : st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Attendance Records Table */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-gray-900">Attendance Logs</h3>
            </div>
            <span className="text-xs font-semibold text-gray-500 font-mono">
              Total {pagination.total} Records
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400">Loading attendance logs...</div>
          ) : attendanceRecords.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">No attendance records matching filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 font-semibold text-[11px] uppercase">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Check In</th>
                    <th className="py-3 px-4">Check Out</th>
                    <th className="py-3 px-4">Work Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendanceRecords.map((record) => {
                    const empName = record.employee
                      ? `${record.employee.firstName} ${record.employee.lastName}`
                      : 'Employee';
                    const dateStr = new Date(record.date).toISOString().split('T')[0];
                    const inStr = record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';
                    const outStr = record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';

                    return (
                      <tr key={record.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-gray-700">{dateStr}</td>
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="font-semibold text-gray-900">{empName}</span>
                            <p className="text-[11px] font-mono text-gray-400">{record.employee?.employeeCode}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-gray-600">{record.employee?.department || 'N/A'}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 text-[10px] font-bold rounded uppercase border ${
                              record.status === 'PRESENT'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : record.status === 'ABSENT'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-600">{inStr}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-600">{outStr}</td>
                        <td className="py-3.5 px-4 font-semibold text-indigo-600">{record.workHours || 0} hrs</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-gray-500 bg-gray-50/50">
              <span>Page {pagination.page} of {pagination.totalPages}</span>
              <div className="flex items-center space-x-1.5">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => loadAttendance(pagination.page - 1)}
                  className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadAttendance(pagination.page + 1)}
                  className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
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
