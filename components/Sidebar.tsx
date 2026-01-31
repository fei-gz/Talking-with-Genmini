
import React from 'react';
import { AppView, CareerStats } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  stats: CareerStats;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, stats }) => {
  const navItems = [
    { id: AppView.WORK_HUB, label: '职场中心', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { id: AppView.VISUALS, label: '职场愿景', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: AppView.LIVE_MEETING, label: '模拟汇报', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' }
  ];

  return (
    <div className="w-72 h-full bg-gray-900 border-r border-gray-800 flex flex-col p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-black ai-gradient-text tracking-tighter uppercase italic">职场人生</h1>
        <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-1">职业生涯模拟器 v2.5</p>
      </div>

      <div className="space-y-1">
        <p className="text-[10px] text-gray-500 font-bold uppercase mb-4 px-2">模拟控制面板</p>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
                currentView === item.id
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/5'
                  : 'text-gray-500 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto">
        <div className="glass p-5 rounded-3xl border-gray-700/30 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
          </div>
          <p className="text-[10px] text-gray-500 font-bold uppercase mb-3">当前档案</p>
          <div className="space-y-1">
            <h3 className="font-black text-sm text-gray-100 truncate">{stats.title}</h3>
            <p className="text-xs text-blue-400 font-medium">{stats.company}</p>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-800">
            <p className="text-[10px] text-gray-500 font-bold">等级 {stats.level}</p>
            <div className="w-full h-1 bg-gray-800 rounded-full mt-1 overflow-hidden">
               <div className="h-full bg-emerald-500" style={{width: `${(stats.wealth % 100)}%`}}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
