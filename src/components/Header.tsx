'use client';

import { Baby } from 'lucide-react';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4 shadow-lg">
      <div className="max-w-md mx-auto flex items-center">
        <Baby size={32} className="mr-3" />
        <div>
          <h1 className="text-xl font-bold">ミルクタイム</h1>
          <p className="text-pink-100 text-sm">{title}</p>
        </div>
      </div>
    </header>
  );
}