
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down';
  trendValue?: string;
  onClick?: () => void;
  isLoading?: boolean;
  isClickable?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  label, 
  value, 
  subValue, 
  icon, 
  trend, 
  trendValue,
  onClick,
  isLoading = false,
  isClickable = true
}) => {
  return (
    <div 
      onClick={onClick && isClickable && !isLoading ? onClick : undefined}
      className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between transition-all duration-300 ${
        onClick && isClickable ? 'cursor-pointer hover:shadow-md hover:border-indigo-200 active:scale-95' : ''
      } ${isLoading ? 'opacity-75' : ''}`}
    >
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            value
          )}
        </h3>
        {subValue && <p className="text-sm text-slate-400 mt-1">{subValue}</p>}
        {trendValue && (
          <div className={`flex items-center mt-2 text-xs font-semibold ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
            <span className="text-slate-400 font-normal ml-1">vs last quarter</span>
          </div>
        )}
        {onClick && isClickable && (
          <p className="text-xs text-indigo-600 mt-3 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
            Click to view details →
          </p>
        )}
      </div>
      <div className="bg-slate-50 p-3 rounded-xl text-slate-500">
        {icon}
      </div>
    </div>
  );
};
