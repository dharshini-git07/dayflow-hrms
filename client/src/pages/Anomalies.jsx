import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import StatCard from '../components/common/StatCard';
import { AlertTriangle, ShieldAlert, Activity, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Anomalies() {
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [resolvedFilter, setResolvedFilter] = useState('false');
  const [severityFilter, setSeverityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [detecting, setDetecting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const loadAnomalyData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { limit: 50 };
      if (resolvedFilter) params.isResolved = resolvedFilter;
      if (severityFilter) params.severity = severityFilter;

      const [summaryRes, listRes] = await Promise.all([
        api.anomalies.getSummary(),
        api.anomalies.getAll(params)
      ]);

      if (summaryRes.success) setSummary(summaryRes.data);
      if (listRes.success) setAlerts(listRes.data.records || []);
    } catch (err) {
      setError(err.message || 'Failed to load anomaly detection data');
    } finally {
      setLoading(false);
    }
  }, [resolvedFilter, severityFilter]);

  useEffect(() => {
    loadAnomalyData();
  }, [loadAnomalyData]);

  const handleRunDetection = async () => {
    setDetecting(true);
    setMessage(null);
    setError(null);
    try {
      await api.anomalies.detect();
      setMessage('Attendance anomaly detection run completed successfully!');
      await loadAnomalyData();
    } catch (err) {
      setError(err.message || 'Anomaly detection run failed');
    } finally {
      setDetecting(false);
    }
  };

  const handleResolveAlert = async (alertId) => {
    setActionLoading(true);
    setMessage(null);
    setError(null);
    try {
      await api.anomalies.resolve(alertId);
      setMessage('Anomaly alert resolved.');
      await loadAnomalyData();
    } catch (err) {
      setError(err.message || 'Failed to resolve alert');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Attendance Anomalies</h1>
            <p className="text-xs text-gray-500 mt-1">Operational anomaly detection & alert resolution engine</p>
          </div>

          <button
            onClick={handleRunDetection}
            disabled={detecting}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
          >
            <Activity className={`w-4 h-4 ${detecting ? 'animate-spin' : ''}`} />
            <span>{detecting ? 'Analyzing...' : 'Run Detection Engine'}</span>
          </button>
        </div>

        {/* Feedback Alerts */}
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

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Unresolved Alerts"
            value={summary?.unresolvedAlerts ?? 0}
            icon={ShieldAlert}
            color="rose"
            subtitle="Requires HR attention"
            loading={loading}
          />
          <StatCard
            title="High Severity"
            value={summary?.highSeverity ?? 0}
            icon={AlertTriangle}
            color="rose"
            subtitle="Critical attendance flags"
            loading={loading}
          />
          <StatCard
            title="Medium Severity"
            value={summary?.mediumSeverity ?? 0}
            icon={AlertTriangle}
            color="amber"
            subtitle="Moderate pattern alerts"
            loading={loading}
          />
          <StatCard
            title="Total Alerts Logged"
            value={summary?.totalAlerts ?? 0}
            icon={Activity}
            color="indigo"
            subtitle="All-time alert count"
            loading={loading}
          />
        </div>

        {/* Alert List Container Card */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-gray-900">Anomaly Alerts</h3>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg border border-gray-200">
                <button
                  onClick={() => setResolvedFilter('false')}
                  className={`px-2.5 py-1 rounded font-semibold transition-all ${
                    resolvedFilter === 'false' ? 'bg-white text-indigo-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Unresolved
                </button>
                <button
                  onClick={() => setResolvedFilter('true')}
                  className={`px-2.5 py-1 rounded font-semibold transition-all ${
                    resolvedFilter === 'true' ? 'bg-white text-indigo-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Resolved
                </button>
                <button
                  onClick={() => setResolvedFilter('')}
                  className={`px-2.5 py-1 rounded font-semibold transition-all ${
                    resolvedFilter === '' ? 'bg-white text-indigo-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  All
                </button>
              </div>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
              >
                <option value="">All Severities</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400">Loading anomaly alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">No anomaly alerts matching criteria.</div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => {
                const empName = alert.employee
                  ? `${alert.employee.firstName} ${alert.employee.lastName}`
                  : 'Employee';
                const isHigh = alert.severity === 'HIGH';
                const dateStr = new Date(alert.createdAt).toISOString().split('T')[0];

                return (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      alert.isResolved
                        ? 'bg-gray-50/60 border-gray-200/80 opacity-70'
                        : isHigh
                        ? 'bg-rose-50/50 border-rose-200'
                        : 'bg-amber-50/50 border-amber-200'
                    }`}
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-gray-900">{empName}</span>
                        <span className="font-mono text-gray-400">({alert.employee?.employeeCode})</span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                            isHigh
                              ? 'bg-rose-100 text-rose-700 border-rose-200'
                              : 'bg-amber-100 text-amber-700 border-amber-200'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="font-mono text-gray-500">{alert.alertType.replace('_', ' ')}</span>
                      </div>
                      <p className="text-gray-700">{alert.message}</p>
                      <p className="text-[10px] text-gray-400 font-mono">Logged on {dateStr}</p>
                    </div>

                    {!alert.isResolved ? (
                      <button
                        onClick={() => handleResolveAlert(alert.id)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 text-xs font-semibold text-gray-700 transition-all shrink-0 self-start sm:self-center"
                      >
                        Resolve Alert
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 shrink-0 self-start sm:self-center">
                        Resolved
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
