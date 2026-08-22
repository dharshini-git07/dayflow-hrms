import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'indigo', subtitle, loading }) {
  const colorMap = {
    indigo: { bg: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
    emerald: { bg: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    amber: { bg: 'bg-amber-50 text-amber-600 border-amber-100' },
    rose: { bg: 'bg-rose-50 text-rose-600 border-rose-100' },
    blue: { bg: 'bg-blue-50 text-blue-600 border-blue-100' }
  };

  const activeColor = colorMap[color] || colorMap.indigo;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className={`p-2.5 rounded-lg border ${activeColor.bg}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        {loading ? (
          <div className="h-8 w-20 bg-gray-100 animate-pulse rounded-md" />
        ) : (
          <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
        )}
        {subtitle && <p className="text-xs text-gray-500 mt-1 font-normal">{subtitle}</p>}
      </div>
    </div>
  );
}
