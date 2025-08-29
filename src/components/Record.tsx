'use client';

import { useState, useEffect } from 'react';
import { FeedingRecord } from '@/types';
import { storage, generateId } from '@/lib/storage';
import { Play, Pause, Save, X } from 'lucide-react';
import { format } from 'date-fns';

interface RecordProps {
  onRecordSaved: () => void;
}

export default function Record({ onRecordSaved }: RecordProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [feedingType, setFeedingType] = useState<'breast' | 'bottle' | 'mixed'>('breast');
  const [side, setSide] = useState<'left' | 'right' | 'both'>('left');
  const [amount, setAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRecording && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime.getTime()) / 1000));
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, startTime]);

  const startRecording = () => {
    const now = new Date();
    setStartTime(now);
    setIsRecording(true);
    setElapsedTime(0);
  };

  const stopRecording = () => {
    setIsRecording(false);
  };

  const resetForm = () => {
    setIsRecording(false);
    setStartTime(null);
    setElapsedTime(0);
    setAmount('');
    setNotes('');
  };

  const saveRecord = () => {
    if (!startTime) return;

    const record: FeedingRecord = {
      id: generateId(),
      date: startTime,
      startTime,
      endTime: isRecording ? undefined : new Date(),
      feedingType,
      amount: amount ? parseInt(amount) : undefined,
      side: feedingType === 'breast' ? side : undefined,
      notes: notes || undefined,
    };

    storage.saveFeedingRecord(record);
    resetForm();
    onRecordSaved();
  };

  const formatElapsedTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Timer Section */}
      <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white text-center">
        <h2 className="text-xl font-bold mb-4">授乳時間</h2>
        <div className="text-4xl font-mono font-bold mb-6">
          {formatElapsedTime(elapsedTime)}
        </div>
        <div className="flex justify-center space-x-4">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="bg-green-500 hover:bg-green-600 px-8 py-4 rounded-full font-bold flex items-center transition-colors"
            >
              <Play className="mr-2" size={20} />
              開始
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="bg-red-500 hover:bg-red-600 px-8 py-4 rounded-full font-bold flex items-center transition-colors"
            >
              <Pause className="mr-2" size={20} />
              停止
            </button>
          )}
        </div>
        {startTime && (
          <p className="mt-4 text-blue-100">
            開始時刻: {format(startTime, 'HH:mm')}
          </p>
        )}
      </div>

      {/* Feeding Type Selection */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4">授乳方法</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'breast', label: '母乳' },
            { value: 'bottle', label: 'ミルク' },
            { value: 'mixed', label: '混合' },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFeedingType(value as typeof feedingType)}
              className={`py-3 px-4 rounded-xl font-medium transition-colors ${
                feedingType === value
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Side Selection (for breast feeding) */}
      {feedingType === 'breast' && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-bold text-gray-900 mb-4">授乳する側</h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: 'left', label: '左' },
              { value: 'right', label: '右' },
              { value: 'both', label: '両方' },
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setSide(value as typeof side)}
                className={`py-3 px-4 rounded-xl font-medium transition-colors ${
                  side === value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Amount Input (for bottle feeding) */}
      {(feedingType === 'bottle' || feedingType === 'mixed') && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-bold text-gray-900 mb-4">ミルクの量 (ml)</h3>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="例: 80"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
          />
        </div>
      )}

      {/* Notes */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4">メモ</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="赤ちゃんの様子など..."
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button
          onClick={saveRecord}
          disabled={!startTime}
          className="flex-1 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold flex items-center justify-center transition-colors"
        >
          <Save className="mr-2" size={20} />
          記録保存
        </button>
        <button
          onClick={resetForm}
          className="px-6 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-bold flex items-center transition-colors"
        >
          <X className="mr-2" size={20} />
          リセット
        </button>
      </div>
    </div>
  );
}