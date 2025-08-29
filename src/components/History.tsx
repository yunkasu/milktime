'use client';

import { useState, useEffect } from 'react';
import { FeedingRecord } from '@/types';
import { storage } from '@/lib/storage';
import { Calendar, Clock, Trash2 } from 'lucide-react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function History() {
  const [feedingRecords, setFeedingRecords] = useState<FeedingRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filteredRecords, setFilteredRecords] = useState<FeedingRecord[]>([]);

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    filterRecordsByDate(selectedDate);
  }, [feedingRecords, selectedDate]);

  const loadRecords = () => {
    const records = storage.getFeedingRecords();
    setFeedingRecords(records);
  };

  const filterRecordsByDate = (date: Date) => {
    const filtered = feedingRecords.filter(record =>
      format(record.startTime, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
    setFilteredRecords(filtered);
  };

  const deleteRecord = (id: string) => {
    if (confirm('この記録を削除しますか？')) {
      storage.deleteFeedingRecord(id);
      loadRecords();
    }
  };

  const getFeedingTypeDisplay = (type: string) => {
    switch (type) {
      case 'breast': return '母乳';
      case 'bottle': return 'ミルク';
      case 'mixed': return '混合';
      default: return type;
    }
  };

  const getSideDisplay = (side?: string) => {
    switch (side) {
      case 'left': return '左';
      case 'right': return '右';
      case 'both': return '両方';
      default: return '';
    }
  };

  const getDurationDisplay = (record: FeedingRecord): string => {
    if (!record.endTime) return '記録中';
    
    const duration = Math.floor((record.endTime.getTime() - record.startTime.getTime()) / 1000 / 60);
    return `${duration}分`;
  };

  const getDateDisplay = (date: Date): string => {
    if (isToday(date)) return '今日';
    if (isYesterday(date)) return '昨日';
    return format(date, 'M/d (E)', { locale: ja });
  };

  // Get unique dates from records
  const uniqueDates = Array.from(
    new Set(feedingRecords.map(record => format(record.startTime, 'yyyy-MM-dd')))
  ).map(dateString => parseISO(dateString + 'T00:00:00'))
    .sort((a, b) => b.getTime() - a.getTime());

  return (
    <div className="space-y-6">
      {/* Date Selector */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <Calendar className="mr-2" />
          日付選択
        </h3>
        <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto">
          {uniqueDates.map((date) => (
            <button
              key={date.toISOString()}
              onClick={() => setSelectedDate(date)}
              className={`p-3 rounded-lg text-left transition-colors ${
                format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="font-medium">{getDateDisplay(date)}</div>
              <div className="text-sm opacity-75">
                {feedingRecords.filter(r =>
                  format(r.startTime, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                ).length}件
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Date Summary */}
      <div className="bg-blue-50 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-3">
          {getDateDisplay(selectedDate)} の記録
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {filteredRecords.length}
            </div>
            <div className="text-sm text-blue-800">授乳回数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {filteredRecords.reduce((sum, r) => sum + (r.amount || 0), 0)}ml
            </div>
            <div className="text-sm text-blue-800">ミルク量</div>
          </div>
        </div>
      </div>

      {/* Feeding Records List */}
      <div className="space-y-3">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record) => (
            <div key={record.id} className="bg-white rounded-xl p-4 shadow-sm border">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center text-gray-900 font-medium mb-1">
                    <Clock className="mr-2" size={16} />
                    {format(record.startTime, 'HH:mm')}
                    {record.endTime && ` - ${format(record.endTime, 'HH:mm')}`}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex items-center space-x-4">
                      <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded-md text-xs font-medium">
                        {getFeedingTypeDisplay(record.feedingType)}
                      </span>
                      {record.side && (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-xs font-medium">
                          {getSideDisplay(record.side)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-xs">
                      <span>時間: {getDurationDisplay(record)}</span>
                      {record.amount && <span>量: {record.amount}ml</span>}
                    </div>
                    {record.notes && (
                      <p className="text-gray-500 text-xs italic">
                        {record.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => deleteRecord(record.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="削除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-2">
              {getDateDisplay(selectedDate)} の記録はありません
            </p>
            <p className="text-gray-400 text-sm">
              記録画面から授乳を記録してみましょう
            </p>
          </div>
        )}
      </div>

      {/* Clear All Records Button */}
      {feedingRecords.length > 0 && (
        <div className="pt-6">
          <button
            onClick={() => {
              if (confirm('すべての記録を削除しますか？この操作は取り消せません。')) {
                storage.clearAllRecords();
                loadRecords();
              }
            }}
            className="w-full py-3 px-4 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors border border-red-200"
          >
            すべての記録を削除
          </button>
        </div>
      )}
    </div>
  );
}