'use client';

import { useState, useEffect } from 'react';
import { FeedingRecord, WeeklyStats } from '@/types';
import { storage } from '@/lib/storage';
import { calculateWeeklyStats } from '@/lib/analytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Clock, Activity, Droplets } from 'lucide-react';
import { format, startOfWeek, subWeeks, addWeeks } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function Analytics() {
  const [feedingRecords, setFeedingRecords] = useState<FeedingRecord[]>([]);
  const [currentWeek, setCurrentWeek] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    if (feedingRecords.length > 0) {
      const stats = calculateWeeklyStats(feedingRecords, currentWeek);
      setWeeklyStats(stats);
    }
  }, [feedingRecords, currentWeek]);

  const loadRecords = () => {
    const records = storage.getFeedingRecords();
    setFeedingRecords(records);
  };

  const getDailyChartData = () => {
    if (!weeklyStats) return [];
    
    return weeklyStats.dailyStats.map((day) => ({
      day: format(day.date, 'E', { locale: ja }),
      feedings: day.totalFeedings,
      amount: day.totalAmount,
      avgInterval: Math.round(day.averageInterval),
    }));
  };

  const getFeedingTypeData = () => {
    const typeCount = feedingRecords.reduce((acc, record) => {
      acc[record.feedingType] = (acc[record.feedingType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const typeLabels = {
      breast: '母乳',
      bottle: 'ミルク',
      mixed: '混合'
    };

    return Object.entries(typeCount).map(([type, count]) => ({
      name: typeLabels[type as keyof typeof typeLabels] || type,
      value: count,
    }));
  };

  const getHourlyPattern = () => {
    const hourlyCount = new Array(24).fill(0);
    
    feedingRecords.forEach(record => {
      const hour = record.startTime.getHours();
      hourlyCount[hour]++;
    });

    return hourlyCount.map((count, hour) => ({
      hour: `${hour}:00`,
      count,
    }));
  };

  const COLORS = ['#ec4899', '#8b5cf6', '#06b6d4', '#10b981'];

  const navigateWeek = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentWeek(subWeeks(currentWeek, 1));
    } else {
      setCurrentWeek(addWeeks(currentWeek, 1));
    }
  };

  const resetToCurrentWeek = () => {
    setCurrentWeek(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  if (!weeklyStats || feedingRecords.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Activity size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">分析するデータがありません</p>
          <p className="text-gray-400 text-sm">授乳記録を追加してください</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Week Navigation */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            {format(currentWeek, 'M月d日')} - {format(addWeeks(currentWeek, 1), 'M月d日')}の週
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={() => navigateWeek('prev')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
            >
              前週
            </button>
            <button
              onClick={resetToCurrentWeek}
              className="px-3 py-1 bg-pink-100 text-pink-700 rounded-lg text-sm hover:bg-pink-200 transition-colors"
            >
              今週
            </button>
            <button
              onClick={() => navigateWeek('next')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
            >
              次週
            </button>
          </div>
        </div>

        {/* Weekly Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-pink-50 rounded-xl">
            <div className="text-2xl font-bold text-pink-600 mb-1">
              {weeklyStats.totalFeedings}
            </div>
            <div className="text-sm text-pink-800">総授乳回数</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {Math.round(weeklyStats.averageDailyFeedings * 10) / 10}
            </div>
            <div className="text-sm text-blue-800">平均/日</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-xl">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {weeklyStats.totalAmount}ml
            </div>
            <div className="text-sm text-purple-800">総ミルク量</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-xl">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {Math.round(weeklyStats.totalAmount / weeklyStats.totalFeedings) || 0}ml
            </div>
            <div className="text-sm text-green-800">平均/回</div>
          </div>
        </div>
      </div>

      {/* Daily Feeding Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="mr-2" />
          日別授乳回数
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={getDailyChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip 
                labelFormatter={(label) => `${label}曜日`}
                formatter={(value, name) => {
                  if (name === 'feedings') return [value, '授乳回数'];
                  if (name === 'amount') return [`${value}ml`, 'ミルク量'];
                  return [value, name];
                }}
              />
              <Bar dataKey="feedings" fill="#ec4899" name="授乳回数" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feeding Type Distribution */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <Droplets className="mr-2" />
          授乳方法の割合
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={getFeedingTypeData()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {getFeedingTypeData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly Pattern */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <Clock className="mr-2" />
          時間別授乳パターン
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={getHourlyPattern()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="hour" 
                interval={3}
              />
              <YAxis />
              <Tooltip 
                formatter={(value) => [value, '授乳回数']}
                labelFormatter={(label) => `${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          * 全期間のデータから時間別の授乳頻度を表示しています
        </p>
      </div>

      {/* Tips */}
      <div className="bg-yellow-50 rounded-2xl p-6 border border-yellow-200">
        <h4 className="font-bold text-yellow-800 mb-2">📊 分析のポイント</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• 規則的な授乳パターンができると赤ちゃんの生活リズムが安定します</li>
          <li>• 夜間の授乳間隔が長くなるのは成長の証拠です</li>
          <li>• ミルクの場合、月齢に応じて1回の量を調整しましょう</li>
          <li>• データを小児科受診時に持参すると診察に役立ちます</li>
        </ul>
      </div>
    </div>
  );
}