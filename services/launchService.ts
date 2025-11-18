import { ProcessedLaunch, KNOWN_AGENCIES, COUNTRY_CODES, SITE_TO_COUNTRY } from '../types';

const DATA_URL = 'launch.tsv';
const CACHE_KEY = 'gcat_launch_data_v5'; // Bumped version for new logic
const CACHE_META_KEY = 'gcat_launch_meta_v5';

export const getCachedData = (): ProcessedLaunch[] | null => {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((p: any) => ({
        ...p,
        date: new Date(p.date)
      }));
    }
  } catch (e) {
    console.error("Cache retrieval failed", e);
    localStorage.removeItem(CACHE_KEY);
  }
  return null;
};

export const getCacheMetadata = () => {
  const stored = localStorage.getItem(CACHE_META_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const fetchAndParseData = async (onProgress: (percent: number) => void): Promise<ProcessedLaunch[]> => {
  onProgress(10); 
  
  let text = '';
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Failed to load ${DATA_URL}`);
    onProgress(30); 
    text = await response.text();
    onProgress(60); 
  } catch (err) {
    console.error("Failed to load local launch data", err);
    throw err;
  }
  
  const lines = text.split('\n');
  const headers = lines[0].split('\t');
  
  const idxDate = headers.indexOf('Launch_Date');
  const idxTag = headers.indexOf('Launch_Tag') > -1 ? headers.indexOf('Launch_Tag') : headers.indexOf('#Launch_Tag');
  const idxAgency = headers.indexOf('Agency');
  const idxLV = headers.indexOf('LV_Type');
  const idxMass = headers.indexOf('OrbPay');
  const idxSite = headers.indexOf('Launch_Site');
  const idxMission = headers.indexOf('Mission');
  const idxFail = headers.indexOf('FailCode');
  const idxCategory = headers.indexOf('Category');
  
  // Try to find State Code (Country)
  let idxState = headers.indexOf('StateCode');
  if (idxState === -1) idxState = headers.indexOf('State');
  if (idxState === -1) idxState = headers.indexOf('COSPAR'); 

  const processed: ProcessedLaunch[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.startsWith('#')) continue;
    
    const cols = line.split('\t');
    if (cols.length < headers.length) continue;

    // FILTER: Only process Satellites
    const categoryStr = idxCategory !== -1 ? cols[idxCategory]?.trim() : '';
    if (!categoryStr || !categoryStr.startsWith('Sat')) continue;

    const dateStr = cols[idxDate]?.trim();
    if (!dateStr) continue;

    // Handle "2024 Jan 1" or "2024 Jan 1 1200"
    const cleanDateStr = dateStr.replace(/\?/, '').replace(/\s+/, ' '); 
    const date = new Date(cleanDateStr);

    if (isNaN(date.getTime())) continue;

    // Data Extraction
    const agencyCode = cols[idxAgency]?.trim() || 'UNKNOWN';
    const stateCode = idxState !== -1 ? cols[idxState]?.trim() : null;
    const launchSite = cols[idxSite]?.trim() || '';
    
    // Orbit Extraction (e.g., "Sat LEO O" -> LEO)
    let orbit = 'Unknown';
    if (categoryStr) {
      const parts = categoryStr.split(' ');
      // Usually format is "Sat ORBIT Status" or "Sat ORBIT"
      if (parts.length >= 2 && parts[0] === 'Sat') {
        orbit = parts[1];
      } else if (parts.includes('Suborbital') || categoryStr.includes('Test')) {
        orbit = 'Suborbital';
      } else if (parts.length > 0) {
         // Fallback logic, try to find common orbits in string
         if (categoryStr.includes('LEO')) orbit = 'LEO';
         else if (categoryStr.includes('GTO')) orbit = 'GTO';
         else if (categoryStr.includes('SSO')) orbit = 'SSO';
         else if (categoryStr.includes('MEO')) orbit = 'MEO';
         else if (categoryStr.includes('GEO')) orbit = 'GEO';
         else if (categoryStr.includes('HEO')) orbit = 'HEO';
         else if (categoryStr.includes('TLI') || categoryStr.includes('L1') || categoryStr.includes('L2')) orbit = 'Deep Space';
      }
    }

    // Logic: Resolve Country & Agency Name
    let country = 'Unknown';
    let agencyName = agencyCode;

    // 1. Check Known Agency Map (Highest fidelity for Agency Name)
    if (KNOWN_AGENCIES[agencyCode]) {
      country = KNOWN_AGENCIES[agencyCode].country;
      agencyName = KNOWN_AGENCIES[agencyCode].name;
    } 
    // 2. Check Site Map (High fidelity for Country)
    else if (SITE_TO_COUNTRY[launchSite]) {
      country = SITE_TO_COUNTRY[launchSite];
    }
    // 3. Check State Code
    else if (stateCode && COUNTRY_CODES[stateCode]) {
      country = COUNTRY_CODES[stateCode];
    }
    // 4. Fallback Heuristics
    else if (agencyCode.includes('China') || agencyCode.startsWith('CZ')) country = 'China';
    else if (agencyCode.includes('US') || agencyCode.includes('NASA')) country = 'USA';
    
    // Mass Parsing
    const massStr = cols[idxMass]?.trim();
    let mass = 0;
    if (massStr && massStr !== '-') {
      // Remove any non-numeric except dot
      const cleanMass = massStr.replace(/[^0-9.]/g, '');
      mass = parseFloat(cleanMass);
      if (isNaN(mass)) mass = 0;
    }

    // Time periods
    const month = date.getMonth() + 1;
    const q = Math.ceil(month / 3);
    const monthStr = `${date.getFullYear()}-${month.toString().padStart(2, '0')}`;

    processed.push({
      id: cols[idxTag] || `row-${i}`,
      date: date,
      year: date.getFullYear(),
      quarter: `Q${q}`,
      monthStr: monthStr,
      vehicle: cols[idxLV]?.trim(),
      mission: cols[idxMission]?.trim(),
      mass: mass,
      agency: agencyName,
      country: country,
      site: launchSite,
      orbit: orbit,
      success: !cols[idxFail] || cols[idxFail].trim() === '' 
    });
  }

  onProgress(90);
  processed.sort((a, b) => b.date.getTime() - a.date.getTime());

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(processed));
    localStorage.setItem(CACHE_META_KEY, JSON.stringify({
      lastUpdated: new Date().toISOString(),
      count: processed.length
    }));
  } catch (e) {
    console.warn("Quota exceeded, could not cache full dataset.");
  }

  onProgress(100);
  return processed;
};