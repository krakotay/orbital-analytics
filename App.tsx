import React, { useEffect, useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { fetchAndParseData, getCachedData, getCacheMetadata } from './services/launchService';
import { ProcessedLaunch } from './types';

function App() {
  const [launchData, setLaunchData] = useState<ProcessedLaunch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadCache = useCallback(() => {
    const cached = getCachedData();
    const meta = getCacheMetadata();
    if (cached && meta) {
      setLaunchData(cached);
      setLastUpdated(new Date(meta.lastUpdated));
    }
  }, []);

  useEffect(() => {
    loadCache();
  }, [loadCache]);

  const handleUpdate = async () => {
    setIsLoading(true);
    setProgress(0);
    try {
      const newData = await fetchAndParseData((p) => setProgress(p));
      setLaunchData(newData);
      setLastUpdated(new Date());
    } catch (error) {
      alert("Failed to update launch data. Please try again later.");
      console.error(error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-science-200 selection:text-science-900">
      <Header 
        onUpdate={handleUpdate} 
        isLoading={isLoading} 
        progress={progress}
        lastUpdated={lastUpdated}
        totalRecords={launchData.length}
      />
      <Dashboard data={launchData} />
    </div>
  );
}

export default App;