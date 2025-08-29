export interface FeedingRecord {
  id: string;
  date: Date;
  startTime: Date;
  endTime?: Date;
  feedingType: 'breast' | 'bottle' | 'mixed';
  amount?: number; // ml
  side?: 'left' | 'right' | 'both';
  notes?: string;
}

export interface FeedingSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
  feedingType: 'breast' | 'bottle' | 'mixed';
  side?: 'left' | 'right' | 'both';
}

export interface DailyStats {
  date: Date;
  totalFeedings: number;
  totalAmount: number;
  averageInterval: number; // minutes
  longestInterval: number; // minutes
}

export interface WeeklyStats {
  weekStart: Date;
  dailyStats: DailyStats[];
  totalFeedings: number;
  averageDailyFeedings: number;
  totalAmount: number;
}

export type NavigationTab = 'home' | 'record' | 'history' | 'analytics';