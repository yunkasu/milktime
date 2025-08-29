'use client';

import { useState, useEffect } from 'react';
import { FeedingRecord } from '@/types';
import { storage } from '@/lib/storage';
import { getRecentFeedings, getNextFeedingPrediction } from '@/lib/analytics';
import { Clock, Plus, Baby, Droplets } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface HomeProps {
  onNavigate: (tab: 'record') => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [feedingRecords, setFeedingRecords] = useState<FeedingRecord[]>([]);
  const [lastFeeding, setLastFeeding] = useState<FeedingRecord | null>(null);
  const [nextFeedingPrediction, setNextFeedingPrediction] = useState<Date | null>(null);

  useEffect(() => {
    const records = storage.getFeedingRecords();
    setFeedingRecords(records);
    
    if (records.length > 0) {
      setLastFeeding(records[0]);
      setNextFeedingPrediction(getNextFeedingPrediction(records));
    }
  }, []);

  const recentFeedings = getRecentFeedings(feedingRecords, 3);
  
  const getFeedingTypeDisplay = (type: string) => {
    switch (type) {
      case 'breast': return '母乳';
      case 'bottle': return 'ミルク';
      case 'mixed': return '混合';
      default: return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Record Button */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <Baby className="mr-2" />
          授乳記録
        </h2>
        <button
          onClick={() => onNavigate('record')}
          className="w-full bg-white text-pink-600 py-4 rounded-xl font-bold text-lg shadow-md hover:shadow-lg transition-shadow flex items-center justify-center"
        >
          <Plus className="mr-2" size={24} />
          授乳を記録する
        </button>
      </div>

      {/* Last Feeding Info */}
      {lastFeeding && (
        <div className="bg-blue-50 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-3 flex items-center">
            <Clock className="mr-2" />
            前回の授乳
          </h3>
          <div className="space-y-2">
            <p className="text-blue-800">
              <span className="font-medium">時間:</span> {format(lastFeeding.startTime, 'MM/dd HH:mm')}
              {lastFeeding.endTime && ` - ${format(lastFeeding.endTime, 'HH:mm')}`}
            </p>
            <p className="text-blue-800">
              <span className="font-medium">種類:</span> {getFeedingTypeDisplay(lastFeeding.feedingType)}
            </p>
            {lastFeeding.amount && (
              <p className="text-blue-800">
                <span className="font-medium">量:</span> {lastFeeding.amount}ml
              </p>
            )}
            <p className="text-blue-600 text-sm">
              {formatDistanceToNow(lastFeeding.startTime, { locale: ja })}前
            </p>
          </div>
        </div>
      )}

      {/* Next Feeding Prediction */}
      {nextFeedingPrediction && (
        <div className="bg-green-50 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-green-900 mb-3 flex items-center">
            <Clock className="mr-2" />
            次の授乳予定
          </h3>
          <p className="text-green-800 text-xl font-bold">
            {format(nextFeedingPrediction, 'HH:mm')}
          </p>
          <p className="text-green-600 text-sm">
            約{formatDistanceToNow(nextFeedingPrediction, { locale: ja })}後
          </p>
        </div>
      )}

      {/* Recent Feedings */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <Droplets className="mr-2" />
          最近の授乳記録
        </h3>
        {recentFeedings.length > 0 ? (
          <div className="space-y-3">
            {recentFeedings.map((feeding) => (
              <div key={feeding.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    {format(feeding.startTime, 'MM/dd HH:mm')}
                  </p>
                  <p className="text-sm text-gray-600">
                    {getFeedingTypeDisplay(feeding.feedingType)}
                    {feeding.amount && ` • ${feeding.amount}ml`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(feeding.startTime, { locale: ja })}前
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Baby size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">まだ記録がありません</p>
            <p className="text-gray-400 text-sm">授乳を記録してみましょう</p>
          </div>
        )}
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-orange-600 mb-1">
            {feedingRecords.filter(r => 
              new Date(r.startTime).toDateString() === new Date().toDateString()
            ).length}
          </div>
          <div className="text-sm text-orange-800">今日の授乳回数</div>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-purple-600 mb-1">
            {feedingRecords
              .filter(r => new Date(r.startTime).toDateString() === new Date().toDateString())
              .reduce((sum, r) => sum + (r.amount || 0), 0)}ml
          </div>
          <div className="text-sm text-purple-800">今日の授乳量</div>
        </div>
      </div>
    </div>
  );
}