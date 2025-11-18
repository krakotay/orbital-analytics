import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subValue, icon: Icon }) => {
  return (
    <div className="bg-white border border-science-200 rounded-lg p-5 shadow-sm flex items-start justify-between hover:border-science-300 transition-colors">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-slate-900 font-mono">{value}</h4>
        {subValue && <p className="text-xs text-slate-500 mt-2 border-t border-slate-100 pt-1">{subValue}</p>}
      </div>
      <div className="text-slate-300">
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
};