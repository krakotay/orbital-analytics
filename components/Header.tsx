import React from 'react';
import { Rocket, RefreshCw, Database } from 'lucide-react';

interface HeaderProps {
  onUpdate: () => void;
  isLoading: boolean;
  progress: number;
  lastUpdated: Date | null;
  totalRecords: number;
}

export const Header: React.FC<HeaderProps> = ({ onUpdate, isLoading, progress, lastUpdated, totalRecords }) => {
  return (
    <header className="bg-white border-b border-science-200 sticky top-0 z-50 bg-opacity-90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="bg-science-900 p-2 rounded shadow-sm">
              <Rocket className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight font-sans">ORBITAL ANALYTICS</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Scientific Data Visualization</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-6">
            {lastUpdated && (
              <div className="hidden md:flex flex-col items-end text-xs text-slate-500 font-mono">
                <span className="flex items-center gap-1">
                  <Database size={10} /> N = {totalRecords.toLocaleString()}
                </span>
                <span className="opacity-75">Ref: {lastUpdated.toLocaleDateString()}</span>
              </div>
            )}
            
            <button
              onClick={onUpdate}
              disabled={isLoading}
              className={`
                flex items-center gap-2 px-4 py-2 rounded border text-xs font-semibold uppercase tracking-wide transition-all
                ${isLoading 
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:text-science-accent hover:border-science-accent active:bg-slate-100'}
              `}
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? `SYNC ${progress}%` : 'SYNC DATA'}
            </button>
          </div>
        </div>
        
        {/* Progress Line */}
        {isLoading && (
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-slate-100 overflow-hidden">
            <div 
              className="h-full bg-science-accent transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </header>
  );
};