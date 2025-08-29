import { FeedingRecord } from '@/types';

const STORAGE_KEY = 'milktime-feeding-records';

export const storage = {
  getFeedingRecords: (): FeedingRecord[] => {
    if (typeof window === 'undefined') return [];
    
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      
      const records = JSON.parse(data);
      return records.map((record: any) => ({
        ...record,
        date: new Date(record.date),
        startTime: new Date(record.startTime),
        endTime: record.endTime ? new Date(record.endTime) : undefined,
      })) as FeedingRecord[];
    } catch (error) {
      console.error('Error loading feeding records:', error);
      return [];
    }
  },

  saveFeedingRecord: (record: FeedingRecord): void => {
    if (typeof window === 'undefined') return;
    
    try {
      const records = storage.getFeedingRecords();
      const existingIndex = records.findIndex(r => r.id === record.id);
      
      if (existingIndex >= 0) {
        records[existingIndex] = record;
      } else {
        records.push(record);
      }
      
      records.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Error saving feeding record:', error);
    }
  },

  deleteFeedingRecord: (id: string): void => {
    if (typeof window === 'undefined') return;
    
    try {
      const records = storage.getFeedingRecords().filter(r => r.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Error deleting feeding record:', error);
    }
  },

  clearAllRecords: (): void => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing records:', error);
    }
  }
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};