'use client';

import { NavigationTab } from '@/types';
import { Home, Plus, History, BarChart3 } from 'lucide-react';

interface NavigationProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { id: 'home' as const, icon: Home, label: 'ホーム' },
    { id: 'record' as const, icon: Plus, label: '記録' },
    { id: 'history' as const, icon: History, label: '履歴' },
    { id: 'analytics' as const, icon: BarChart3, label: '分析' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
      <div className="flex justify-around max-w-md mx-auto">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
              activeTab === id
                ? 'text-pink-600 bg-pink-50'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Icon size={24} />
            <span className="text-xs mt-1 font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}