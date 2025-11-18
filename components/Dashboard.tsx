import React, { useState, useMemo } from 'react';
import { ProcessedLaunch, GroupByOption, TimeAggregation, MetricOption } from '../types';
import { LaunchCharts } from './LaunchCharts';
import { StatCard } from './StatCard';
import { Calendar, Filter, Rocket, Weight, Crosshair, Clock, Globe, Building2, Orbit, BarChart3, Layers, AlignEndHorizontal, AlignVerticalJustifyCenter } from 'lucide-react';

interface DashboardProps {
  data: ProcessedLaunch[];
}

export type StackMode = 'grouped' | 'stacked' | 'percent';

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  // State
  const [groupBy, setGroupBy] = useState<GroupByOption>('Country');
  const [aggregation, setAggregation] = useState<TimeAggregation>('Year');
  const [metric, setMetric] = useState<MetricOption>('Mass'); 
  const [selectedOrbits, setSelectedOrbits] = useState<string[]>([]); // Multi-select
  const [stackMode, setStackMode] = useState<StackMode>('stacked');

  // Default Filters
  const currentYear = new Date().getFullYear();
  const [startYear, setStartYear] = useState<number>((new Date().getFullYear() - 5));
  const [endYear, setEndYear] = useState<number>(currentYear);

  // Derived Options
  const orbitOptions = useMemo(() => {
    const orbits = new Set<string>();
    data.forEach(d => {
      if(d.orbit && d.orbit !== 'Unknown') orbits.add(d.orbit);
    });
    return Array.from(orbits).sort();
  }, [data]);

  // Filter Data
  const filteredData = useMemo(() => {
    return data.filter(launch => {
      const inYearRange = launch.year >= startYear && launch.year <= endYear;
      const inOrbit = selectedOrbits.length === 0 || selectedOrbits.includes(launch.orbit);
      return inYearRange && inOrbit;
    });
  }, [data, startYear, endYear, selectedOrbits]);

  // Calculate Top Level Stats
  const stats = useMemo(() => {
    const totalFlights = filteredData.length;
    const successFlights = filteredData.filter(d => d.success).length;
    const successRate = totalFlights > 0 ? ((successFlights / totalFlights) * 100).toFixed(1) : '0';
    const totalMass = filteredData.reduce((sum, d) => sum + (d.mass || 0), 0);
    
    // Determine dominant entity (based on selected metric)
    const entityCounts: Record<string, number> = {};
    filteredData.forEach(d => {
        const k = groupBy === 'Country' ? d.country : d.agency;
        const val = metric === 'Mass' ? d.mass : 1;
        entityCounts[k] = (entityCounts[k] || 0) + val;
    });
    const topEntity = Object.entries(entityCounts).sort((a,b) => b[1] - a[1])[0];

    return { totalFlights, successRate, totalMass, topEntity };
  }, [filteredData, groupBy, metric]);

  // Year Options
  const yearOptions = useMemo(() => {
      if(data.length === 0) return [currentYear];
      const max = data[0].year;
      const min = data[data.length-1].year;
      const years = [];
      for(let y = max; y >= min; y--) years.push(y);
      return years;
  }, [data, currentYear]);

  const toggleOrbit = (orbit: string) => {
    setSelectedOrbits(prev => 
      prev.includes(orbit) ? prev.filter(o => o !== orbit) : [...prev, orbit]
    );
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <div className="bg-slate-100 p-4 rounded-full mb-4">
          <Rocket className="h-8 w-8 text-slate-300" />
        </div>
        <p className="text-sm font-medium uppercase tracking-wide">No dataset loaded</p>
        <p className="text-xs mt-2">Initiate data synchronization from the header.</p>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar / Controls */}
        <div className="lg:col-span-3 space-y-6">
            
            {/* View Settings */}
            <div className="bg-white border border-science-200 rounded-lg p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-slate-900">
                    <Filter className="h-4 w-4" />
                    <h2 className="text-sm font-bold uppercase tracking-wider">View Settings</h2>
                </div>

                <div className="space-y-5">
                    {/* Metric Selector */}
                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Metric</label>
                        <div className="flex bg-slate-100 p-1 rounded-md">
                            <button 
                                onClick={() => setMetric('Mass')}
                                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded ${metric === 'Mass' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Weight size={12} /> Payload
                            </button>
                            <button 
                                onClick={() => setMetric('Count')}
                                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded ${metric === 'Count' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <BarChart3 size={12} /> Count
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Group By</label>
                        <div className="flex bg-slate-100 p-1 rounded-md">
                            <button 
                                onClick={() => setGroupBy('Country')}
                                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded ${groupBy === 'Country' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Globe size={12} /> Country
                            </button>
                            <button 
                                onClick={() => setGroupBy('Agency')}
                                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded ${groupBy === 'Agency' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Building2 size={12} /> Agency
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Time Aggregation</label>
                         <div className="flex bg-slate-100 p-1 rounded-md">
                            {(['Year', 'Quarter', 'Month'] as TimeAggregation[]).map(agg => (
                                <button 
                                    key={agg}
                                    onClick={() => setAggregation(agg)}
                                    className={`flex-1 py-1.5 text-xs font-medium rounded ${aggregation === agg ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {agg}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Stacking</label>
                         <div className="flex bg-slate-100 p-1 rounded-md">
                             <button 
                                title="Grouped (Single)"
                                onClick={() => setStackMode('grouped')}
                                className={`flex-1 flex items-center justify-center py-1.5 text-xs font-medium rounded ${stackMode === 'grouped' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <AlignEndHorizontal size={14} className="rotate-90" />
                            </button>
                            <button 
                                title="Stacked Absolute"
                                onClick={() => setStackMode('stacked')}
                                className={`flex-1 flex items-center justify-center py-1.5 text-xs font-medium rounded ${stackMode === 'stacked' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Layers size={14} />
                            </button>
                            <button 
                                title="Stacked Percent"
                                onClick={() => setStackMode('percent')}
                                className={`flex-1 flex items-center justify-center py-1.5 text-xs font-medium rounded ${stackMode === 'percent' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <AlignVerticalJustifyCenter size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
             <div className="bg-white border border-science-200 rounded-lg p-5 shadow-sm">
                 <div className="flex items-center gap-2 mb-4 text-slate-900">
                    <Clock className="h-4 w-4" />
                    <h2 className="text-sm font-bold uppercase tracking-wider">Filters</h2>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Time Range</label>
                        <div className="flex gap-2">
                          <select 
                              value={startYear}
                              onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setStartYear(val);
                                  if(val > endYear) setEndYear(val);
                              }}
                              className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded p-2 focus:border-science-accent outline-none"
                          >
                              {yearOptions.slice().reverse().map(y => <option key={`start-${y}`} value={y}>{y}</option>)}
                          </select>
                          <select 
                              value={endYear}
                              onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setEndYear(val);
                                  if(val < startYear) setStartYear(val);
                              }}
                              className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded p-2 focus:border-science-accent outline-none"
                          >
                              {yearOptions.map(y => <option key={`end-${y}`} value={y}>{y}</option>)}
                          </select>
                        </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Orbit</label>
                        <span className="text-[10px] text-slate-400">{selectedOrbits.length === 0 ? 'All' : selectedOrbits.length}</span>
                      </div>
                      <div className="border border-slate-200 rounded bg-slate-50/50 max-h-40 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                          {orbitOptions.map(o => (
                            <label key={o} className="flex items-center gap-2 hover:bg-slate-100 p-1 rounded cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                checked={selectedOrbits.includes(o)}
                                onChange={() => toggleOrbit(o)}
                                className="rounded border-slate-300 text-science-accent focus:ring-science-accent/20"
                              />
                              <span className="text-xs text-slate-600">{o}</span>
                            </label>
                          ))}
                      </div>
                      <div className="mt-2 flex justify-end">
                          <button onClick={() => setSelectedOrbits([])} className="text-[10px] text-science-accent hover:underline">Clear Selection</button>
                      </div>
                    </div>
                </div>
             </div>

        </div>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
            
            {/* Chart */}
            <LaunchCharts 
                data={filteredData} 
                groupBy={groupBy} 
                aggregation={aggregation} 
                metric={metric}
                stackMode={stackMode}
            />

            {/* KPI Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard 
                    title="Total Payload" 
                    value={stats.totalMass.toLocaleString(undefined, { maximumFractionDigits: 1 })} 
                    subValue="Metric Tons"
                    icon={Weight}
                />
                <StatCard 
                    title="Attempts" 
                    value={stats.totalFlights} 
                    subValue={`${stats.successRate}% Success`}
                    icon={Rocket}
                />
                <StatCard 
                    title="Dominant Entity" 
                    value={stats.topEntity ? stats.topEntity[0] : '-'} 
                    subValue={stats.topEntity ? `${stats.topEntity[1].toFixed(metric === 'Mass' ? 1 : 0)} ${metric === 'Mass' ? 't' : 'launches'}` : ''}
                    icon={Crosshair}
                />
                <StatCard 
                    title="Timeframe" 
                    value={endYear - startYear + 1} 
                    subValue="Years"
                    icon={Calendar}
                />
            </div>

            {/* Data Table */}
            <div className="bg-white border border-science-200 rounded-lg overflow-hidden shadow-sm">
                 <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Flight Log</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500">
                            <tr>
                                <th className="px-6 py-3 border-b border-slate-200">Date</th>
                                <th className="px-6 py-3 border-b border-slate-200">Vehicle</th>
                                <th className="px-6 py-3 border-b border-slate-200">Mission</th>
                                <th className="px-6 py-3 border-b border-slate-200">Agency</th>
                                <th className="px-6 py-3 border-b border-slate-200">State</th>
                                <th className="px-6 py-3 border-b border-slate-200">Orbit</th>
                                <th className="px-6 py-3 border-b border-slate-200 text-right">Mass (t)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredData.slice(0, 10).map((launch) => (
                                <tr key={launch.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-3 font-mono text-xs text-slate-600">{launch.date.toLocaleDateString()}</td>
                                    <td className="px-6 py-3 font-medium text-science-900">{launch.vehicle}</td>
                                    <td className="px-6 py-3 text-slate-600 truncate max-w-[150px]">{launch.mission}</td>
                                    <td className="px-6 py-3 text-slate-500 text-xs">{launch.agency}</td>
                                    <td className="px-6 py-3 text-slate-500 text-xs">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                                            launch.country === 'Unknown' ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-blue-50 text-blue-700 border-blue-100'
                                        }`}>
                                            {launch.country}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 font-mono text-xs text-slate-500">{launch.orbit}</td>
                                    <td className="px-6 py-3 text-right font-mono text-xs text-slate-600">{launch.mass > 0 ? launch.mass : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredData.length > 10 && (
                    <div className="px-6 py-3 text-center text-xs border-t border-slate-100 bg-slate-50 text-slate-500">
                        Showing 10 of {filteredData.length} records
                    </div>
                )}
            </div>

        </div>
      </div>
    </main>
  );
};