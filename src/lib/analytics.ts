import { FeedingRecord, DailyStats, WeeklyStats } from '@/types';
import { addDays, differenceInMinutes, isSameDay } from 'date-fns';

export const calculateDailyStats = (records: FeedingRecord[], date: Date): DailyStats => {
  const dayRecords = records.filter(record => 
    isSameDay(record.startTime, date)
  );

  const totalFeedings = dayRecords.length;
  const totalAmount = dayRecords.reduce((sum, record) => sum + (record.amount || 0), 0);

  // Calculate average interval between feedings
  let totalInterval = 0;
  let longestInterval = 0;
  
  if (dayRecords.length > 1) {
    const sortedRecords = [...dayRecords].sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    
    for (let i = 1; i < sortedRecords.length; i++) {
      const interval = differenceInMinutes(sortedRecords[i].startTime, sortedRecords[i - 1].startTime);
      totalInterval += interval;
      longestInterval = Math.max(longestInterval, interval);
    }
  }

  const averageInterval = dayRecords.length > 1 ? totalInterval / (dayRecords.length - 1) : 0;

  return {
    date,
    totalFeedings,
    totalAmount,
    averageInterval,
    longestInterval,
  };
};

export const calculateWeeklyStats = (records: FeedingRecord[], weekStart: Date): WeeklyStats => {
  const dailyStats: DailyStats[] = [];
  
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    dailyStats.push(calculateDailyStats(records, date));
  }

  const totalFeedings = dailyStats.reduce((sum, day) => sum + day.totalFeedings, 0);
  const averageDailyFeedings = totalFeedings / 7;
  const totalAmount = dailyStats.reduce((sum, day) => sum + day.totalAmount, 0);

  return {
    weekStart,
    dailyStats,
    totalFeedings,
    averageDailyFeedings,
    totalAmount,
  };
};

export const getRecentFeedings = (records: FeedingRecord[], count: number = 5): FeedingRecord[] => {
  return records
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
    .slice(0, count);
};

export const getNextFeedingPrediction = (records: FeedingRecord[]): Date | null => {
  if (records.length < 2) return null;

  const recentRecords = getRecentFeedings(records, 10);
  const intervals: number[] = [];

  for (let i = 1; i < recentRecords.length; i++) {
    const interval = differenceInMinutes(recentRecords[i - 1].startTime, recentRecords[i].startTime);
    intervals.push(interval);
  }

  if (intervals.length === 0) return null;

  const averageInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  const lastFeeding = recentRecords[0];
  
  return new Date(lastFeeding.startTime.getTime() + averageInterval * 60 * 1000);
};

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${Math.round(minutes)}分`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}時間${mins}分`;
};

export const formatAmount = (amount: number): string => {
  return `${amount}ml`;
};