import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Eye, EyeOff } from 'lucide-react';
import { ProcessedLaunch, GroupByOption, TimeAggregation, MetricOption } from '../types';
import { StackMode } from './Dashboard';

interface ChartsProps {
  data: ProcessedLaunch[];
  groupBy: GroupByOption;
  aggregation: TimeAggregation;
  metric: MetricOption;
  stackMode: StackMode;
}

// Default Scientific palette
const DEFAULT_PALETTE = [
  '#2563eb', // Blue
  '#dc2626', // Red
  '#059669', // Emerald
  '#d97706', // Amber
  '#7c3aed', // Violet
  '#db2777', // Pink
  '#0891b2', // Cyan
  '#475569', // Slate
  '#84cc16', // Lime
  '#4b5563', // Gray
];

const CustomTooltip = ({ active, payload, label, metric }: any) => {
  if (active && payload && payload.length) {
    // Sort payload descending by value for the tooltip
    const sortedPayload = [...payload].sort((a, b) => (b.value || 0) - (a.value || 0));
    const total = payload.reduce((sum: number, p: any) => sum + (p.value || 0), 0);
    const unit = metric === 'Mass' ? ' t' : '';
    
    return (
      <div className="bg-white border border-slate-200 p-3 rounded shadow-lg text-xs font-mono z-50">
        <p className="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-1">{label}</p>
        {sortedPayload.map((entry: any, idx: number) => (
          <div key={idx} className="flex justify-between gap-4 items-center mb-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
              <span className="text-slate-600">{entry.name}</span>
            </span>
            <span className="font-bold text-slate-800">
              {metric === 'Mass' ? Number(entry.value).toFixed(1) : entry.value}{unit}
            </span>
          </div>
        ))}
        <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
          <span>Total</span>
          <span>{metric === 'Mass' ? total.toFixed(1) : total}{unit}</span>
        </div>
      </div>
    );
  }
  return null;
};

export const LaunchCharts: React.FC<ChartsProps> = ({ data, groupBy, aggregation, metric, stackMode }) => {
  const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(new Set());
  const [customColors, setCustomColors] = useState<Map<string, string>>(new Map());

  // Calculate data and keys
  const chartData = useMemo(() => {
    // 1. Identify Top N Entities
    const counts: Record<string, number> = {};
    data.forEach(d => {
      const key = groupBy === 'Country' ? d.country : d.agency;
      const val = metric === 'Mass' ? d.mass : 1;
      counts[key] = (counts[key] || 0) + val;
    });
    
    const topEntities = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, groupBy === 'Country' ? 8 : 10) 
      .map(([key]) => key);

    const entitiesSet = new Set(topEntities);
    const keys = [...topEntities, 'Other'];

    // 2. Group Data by Time Period
    const timeMap = new Map<string, { name: string; [key: string]: string | number }>();

    data.forEach(d => {
      let timeKey = '';
      if (aggregation === 'Year') timeKey = d.year.toString();
      else if (aggregation === 'Quarter') timeKey = `${d.year}-${d.quarter}`;
      else if (aggregation === 'Month') timeKey = d.monthStr;

      if (!timeMap.has(timeKey)) {
        timeMap.set(timeKey, { name: timeKey, 'Other': 0 });
        topEntities.forEach(e => {
           const entry = timeMap.get(timeKey)!;
           entry[e] = 0;
        });
      }

      const entry = timeMap.get(timeKey)!;
      const entity = groupBy === 'Country' ? d.country : d.agency;
      const valueToAdd = metric === 'Mass' ? d.mass : 1;
      
      if (entitiesSet.has(entity)) {
        entry[entity] = ((entry[entity] as number) || 0) + valueToAdd;
      } else {
        entry['Other'] = ((entry['Other'] as number) || 0) + valueToAdd;
      }
    });

    const result = Array.from(timeMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    
    return { result, keys };
  }, [data, groupBy, aggregation, metric]);

  // Toggle visibility
  const toggleKey = (key: string) => {
    const newHidden = new Set(hiddenKeys);
    if (newHidden.has(key)) {
      newHidden.delete(key);
    } else {
      newHidden.add(key);
    }
    setHiddenKeys(newHidden);
  };

  // Set Color
  const updateColor = (key: string, color: string) => {
    const newColors = new Map(customColors);
    newColors.set(key, color);
    setCustomColors(newColors);
  };

  const getColor = (key: string, index: number) => {
    if (customColors.has(key)) return customColors.get(key);
    if (key === 'Other') return '#cbd5e1';
    return DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
  };

  return (
    <div className="bg-white border border-science-200 rounded-lg p-6 shadow-sm h-[600px] w-full flex flex-col">
      <div className="flex justify-between items-end mb-4 shrink-0">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {metric === 'Mass' ? 'Payload Mass Upmass' : 'Launch Cadence'}
          </h3>
          <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">
            Grouped by {groupBy} • {aggregation} • {stackMode === 'percent' ? 'Percent Stacked' : stackMode === 'stacked' ? 'Stacked' : 'Grouped'}
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={chartData.result} 
            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            stackOffset={stackMode === 'percent' ? 'expand' : 'none'}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#64748b" 
              fontSize={11} 
              tickMargin={10}
              tickFormatter={(val) => aggregation === 'Month' ? val.substring(2) : val} 
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={11} 
              tickFormatter={(val) => stackMode === 'percent' ? `${(val * 100).toFixed(0)}%` : val}
              label={{ 
                value: stackMode === 'percent' ? 'Percentage' : (metric === 'Mass' ? 'Mass (Tons)' : 'Flights'), 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle', fill: '#94a3b8', fontSize: 10 } 
              }}
            />
            <Tooltip 
              content={<CustomTooltip metric={metric} />} 
              cursor={{fill: '#f1f5f9'}} 
            />
            
            {chartData.keys.map((key, index) => {
               if (hiddenKeys.has(key)) return null;
               return (
                <Bar 
                  key={key} 
                  dataKey={key} 
                  stackId={stackMode === 'grouped' ? undefined : "a"} 
                  fill={getColor(key, index)}
                  barSize={aggregation === 'Year' && stackMode !== 'grouped' ? 40 : undefined}
                  animationDuration={500}
                />
              );
            })}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Custom Legend */}
      <div className="mt-6 shrink-0 flex flex-wrap gap-4 justify-center border-t border-slate-100 pt-4">
        {chartData.keys.map((key, index) => {
          const color = getColor(key, index);
          const isHidden = hiddenKeys.has(key);
          
          return (
            <div key={key} className={`flex items-center gap-2 bg-slate-50 rounded pr-3 pl-2 py-1.5 transition-opacity ${isHidden ? 'opacity-50 grayscale' : 'opacity-100'}`}>
              <div className="relative group cursor-pointer">
                <div className="w-4 h-4 rounded shadow-sm" style={{ backgroundColor: color }}></div>
                <input 
                  type="color" 
                  value={color || '#000000'}
                  onChange={(e) => updateColor(key, e.target.value)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  title="Change Color"
                />
              </div>
              
              <button 
                onClick={() => toggleKey(key)}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 select-none flex items-center gap-1.5"
              >
                {key}
                {isHidden ? <EyeOff size={12} className="text-slate-400"/> : <Eye size={12} className="text-science-400 opacity-0 group-hover:opacity-100 transition-opacity"/>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};