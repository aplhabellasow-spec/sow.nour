export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerTimeItem {
  id: PrayerName;
  name: string;
  labelFr: string;
  nameArabic: string;
  time: string;
  isNext: boolean;
  passed: boolean;
  notificationEnabled: boolean;
}

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  method?: string;
  customTimes?: Partial<Record<PrayerName, string>>;
}

export interface CalculationMethod {
  id: string;
  name: string;
  fajrAngle: number;
  ishaAngle: number;
}

export interface SurahInfo {
  number: number;
  nameArabic: string;
  nameEnglish: string;
  nameFrench: string;
  versesCount: number;
  revelationType: 'Meccan' | 'Medinan';
  startPage: number;
}

export interface Reciter {
  id: string;
  nameFr: string;
  nameAr: string;
  subtext?: string;
  identifier: string;
}

export interface QuranVerse {
  numberInSurah: number;
  numberInQuran?: number;
  arabicText: string;
  frenchTranslation: string;
  transliteration?: string;
  juz?: number;
  audioUrl?: string;
}

export interface QuranPageVerse extends QuranVerse {
  surahNumber: number;
  surahNameArabic: string;
  surahNameFrench: string;
  page: number;
  hizbQuarter?: number;
}

export interface QuranSearchMatch {
  surahNumber: number;
  surahNameArabic: string;
  surahNameFrench: string;
  numberInSurah: number;
  numberInQuran: number;
  arabicText: string;
  frenchTranslation: string;
  page: number;
  juz: number;
}

export interface JuzInfo {
  juzNumber: number;
  nameArabic: string;
  nameFrench: string;
  startPage: number;
}

export interface DhikrItem {
  id: string;
  title: string;
  arabicText: string;
  transliteration: string;
  frenchTranslation: string;
  targetCount: number;
  category: 'matin' | 'soir' | 'apres_priere' | 'general' | 'pardon';
  benefit?: string;
}

export interface DuaCategory {
  id: string;
  name: string;
  icon: string;
}

export interface DuaItem {
  id: string;
  title: string;
  category: string;
  arabicText: string;
  transliteration: string;
  frenchTranslation: string;
  reference: string;
  audioUrl?: string;
}

export interface GoodDeedItem {
  id: string;
  title: string;
  category: 'prière' | 'coran' | 'dhikr' | 'charité' | 'comportement';
  completed: boolean;
}

export interface HijriDateInfo {
  day: number;
  monthName: string;
  monthArabic: string;
  year: number;
  formattedFr: string;
  formattedAr: string;
  specialEvent?: string;
}

export interface IslamicEvent {
  id: string;
  nameFr: string;
  nameAr: string;
  hijriDateStr: string;
  gregorianEstimate: string;
  description: string;
  daysRemaining?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  topic?: string;
}
