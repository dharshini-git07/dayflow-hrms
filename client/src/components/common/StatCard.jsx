import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'emerald', subtitle, loading }) {
  const colorMap = {
    emerald: { bg: 'bg-[#EAF5F2] text-[#0F5C4D] border-[#DCE5E1]' },
    indigo: { bg: 'bg-[#EAF5F2] text-[#0F5C4D] border-[#DCE5E1]' },
    amber: { bg: 'bg-amber-50 text-amber-600 border-amber-200' },
    rose: { bg: 'bg-rose-50 text-rose-600 border-rose-200' },
    blue: { bg: 'bg-teal-50 text-teal-700 border-teal-200' }
  };

  const activeColor = colorMap[color] || colorMap.emerald;

  return (
    <div className="bg-white border border-[#DCE5E1] rounded-xl p-5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#66736F] uppercase tracking-wider">{title}</span>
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
          <p className="text-2xl font-bold text-[#17211F] tracking-tight">{value}</p>
        )}
        {subtitle && <p className="text-xs text-[#66736F] mt-1 font-normal">{subtitle}</p>}
      </div>
    </div>
  );
}
