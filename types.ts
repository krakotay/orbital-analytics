export interface RawLaunchData {
  Launch_Tag: string;
  Launch_Date: string;
  LV_Type: string;
  Flight_ID: string;
  Mission: string;
  OrbPay: string; 
  Agency: string;
  Launch_Site: string;
  FailCode: string;
  StateCode?: string;
  Category?: string; 
}

export interface ProcessedLaunch {
  id: string;
  date: Date;
  year: number;
  quarter: string;
  monthStr: string;
  vehicle: string;
  mission: string;
  mass: number; 
  agency: string;
  country: string; 
  site: string;
  orbit: string;
  success: boolean;
}

export type GroupByOption = 'Country' | 'Agency';
export type TimeAggregation = 'Year' | 'Quarter' | 'Month';
export type MetricOption = 'Count' | 'Mass';

export interface AgencyMap {
  [key: string]: { name: string; country: string };
}

// Expanded based on typical GCAT codes
export const KNOWN_AGENCIES: AgencyMap = {
  'SPX': { name: 'SpaceX', country: 'USA' },
  'CALT': { name: 'CALT', country: 'China' },
  'SAST': { name: 'SAST', country: 'China' },
  'CASC': { name: 'CASC', country: 'China' },
  'EXPACE': { name: 'ExPace', country: 'China' },
  'CZHJ': { name: 'China Rocket', country: 'China' },
  'LANDSP': { name: 'LandSpace', country: 'China' },
  'ZKYT': { name: 'CAS Space', country: 'China' },
  'XIDO': { name: 'Gala Energy', country: 'China' },
  'XJRY': { name: 'iSpace', country: 'China' },
  'DFK': { name: 'DFK', country: 'China' },
  'CASIC': { name: 'CASIC', country: 'China' },
  
  'FKA': { name: 'Roscosmos', country: 'Russia' },
  'ROSC': { name: 'Roscosmos', country: 'Russia' },
  'KHRU': { name: 'Khrunichev', country: 'Russia' },
  'VVKO': { name: 'Russian Space Forces', country: 'Russia' },
  'RVSN': { name: 'RVSN', country: 'Russia' },
  'RVSNR': { name: 'RVSN', country: 'Russia' },
  
  'ULA': { name: 'ULA', country: 'USA' },
  'ULAL': { name: 'ULA', country: 'USA' },
  'ULAD': { name: 'ULA', country: 'USA' },
  'NASA': { name: 'NASA', country: 'USA' },
  'USSF': { name: 'US Space Force', country: 'USA' },
  'USAF': { name: 'US Air Force', country: 'USA' },
  'USN': { name: 'US Navy', country: 'USA' },
  'USNAEG': { name: 'US Navy Aegis', country: 'USA' },
  'USNSSP': { name: 'US Navy SSP', country: 'USA' },
  'MDA': { name: 'MDA', country: 'USA' },
  'AFGSC': { name: 'AFGSC', country: 'USA' },
  'NG': { name: 'Northrop Grumman', country: 'USA' },
  'NGIS': { name: 'Northrop Grumman', country: 'USA' },
  'BO': { name: 'Blue Origin', country: 'USA' },
  'BLOR': { name: 'Blue Origin', country: 'USA' },
  'RL': { name: 'Rocket Lab', country: 'USA' },
  'RLABN': { name: 'Rocket Lab', country: 'USA' }, // USA company, launches NZ/USA
  'RLABU': { name: 'Rocket Lab', country: 'USA' },
  'FFLY': { name: 'Firefly', country: 'USA' },
  'VO': { name: 'Virgin Orbit', country: 'USA' },
  'VGX': { name: 'Virgin Galactic', country: 'USA' },
  'STRATO': { name: 'Stratolaunch', country: 'USA' },
  'USCLA': { name: 'USCLA', country: 'USA' },
  
  'ESA': { name: 'ESA', country: 'Europe' },
  'AE': { name: 'Arianespace', country: 'Europe' },
  'ARI': { name: 'Arianespace', country: 'Europe' },
  'DLR': { name: 'DLR', country: 'Europe' }, // Germany
  'EUROL': { name: 'EuroLaunch', country: 'Europe' },
  
  'ISRO': { name: 'ISRO', country: 'India' },
  'IDRDL': { name: 'DRDO', country: 'India' },
  'ISFC': { name: 'SFC', country: 'India' },
  
  'JAXA': { name: 'JAXA', country: 'Japan' },
  'MHI': { name: 'Mitsubishi', country: 'Japan' },
  'SPONE': { name: 'Space One', country: 'Japan' },
  
  'KPA': { name: 'KPA', country: 'North Korea' },
  'KCST': { name: 'KCST', country: 'North Korea' },
  'JRG': { name: 'JRG', country: 'North Korea' },
  'KPAMJ': { name: 'KPA', country: 'North Korea' },

  'IRGC': { name: 'IRGC', country: 'Iran' },
  'IRSA': { name: 'IRSA', country: 'Iran' },
  'IR': { name: 'Iran', country: 'Iran' },
  
  'ANSAL': { name: 'Ansar Allah', country: 'Yemen' },
  
  'ISA': { name: 'Israel Space Agency', country: 'Israel' },
  'IAI': { name: 'IAI', country: 'Israel' },
  
  'KARI': { name: 'KARI', country: 'South Korea' },
};

export const SITE_TO_COUNTRY: {[key: string]: string} = {
  // USA
  'CC': 'USA', 'KSC': 'USA', 'VSFBS': 'USA', 'VSFB': 'USA', 'V': 'USA', 'WI': 'USA', 'MARS': 'USA', 'STB': 'USA', 'PSCA': 'USA', 'KAU': 'USA', 'HICK': 'USA', 'WTEX': 'USA', 'SPAM': 'USA', 'SPFLA': 'USA',
  // China
  'JQ': 'China', 'XSC': 'China', 'TYSC': 'China', 'WEN': 'China', 'HCSLS': 'China', 'GONGYI': 'China', 'HAIY': 'China',
  // Russia / Kaz (operated by Russia)
  'GIK-5': 'Russia', 'VOST': 'Russia', 'PLE': 'Russia', 'GIK-1': 'Russia', 'Kura': 'Russia', 'DOM': 'Russia', 'KAP': 'Russia', 'GNIIP': 'Russia',
  // Europe
  'CSG': 'Europe', 'ESR': 'Europe', 'AND': 'Europe', // Andoya is Norway, grouping to Europe for brevity
  // Japan
  'TNSC': 'Japan', 'KII': 'Japan', 'USC': 'Japan',
  // India
  'SHAR': 'India', 'THIR': 'India', 'CHAN': 'India',
  // Others
  'MAHIA': 'USA', // Rocket Lab (US Company)
  'SEM': 'Iran', 'SHAHR': 'Iran', 'SHIRS': 'Iran',
  'SOHAE': 'North Korea', 'TONG': 'North Korea', 'SUNAN': 'North Korea', 'CHDONG': 'North Korea',
  'PALB': 'Israel',
};

export const COUNTRY_CODES: {[key: string]: string} = {
  'US': 'USA', 'CN': 'China', 'RU': 'Russia', 'SU': 'Russia', 'JP': 'Japan', 'IN': 'India', 'FR': 'France', 'ESA': 'Europe', 'EU': 'Europe', 'IR': 'Iran', 'KP': 'North Korea', 'KR': 'South Korea', 'IL': 'Israel', 'GB': 'United Kingdom', 'UK': 'United Kingdom', 'BR': 'Brazil', 'NZ': 'USA'
};