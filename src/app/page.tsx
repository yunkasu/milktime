'use client';

import { useState } from 'react';
import { NavigationTab } from '@/types';
import Header from '@/components/Header';
import Navigation from '@/components/Navigation';
import Home from '@/components/Home';
import Record from '@/components/Record';
import History from '@/components/History';
import Analytics from '@/components/Analytics';

export default function MilkTimeApp() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');

  const getPageTitle = (): string => {
    switch (activeTab) {
      case 'home': return '授乳記録アプリ';
      case 'record': return '授乳記録';
      case 'history': return '授乳履歴';
      case 'analytics': return '分析・統計';
      default: return 'ミルクタイム';
    }
  };

  const handleRecordSaved = () => {
    setActiveTab('home');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home onNavigate={setActiveTab} />;
      case 'record':
        return <Record onRecordSaved={handleRecordSaved} />;
      case 'history':
        return <History />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Home onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={getPageTitle()} />
      
      <main className="max-w-md mx-auto px-4 py-6 pb-20">
        {renderContent()}
      </main>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}