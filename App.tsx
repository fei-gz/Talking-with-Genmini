
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import WorkHub from './components/WorkHub';
import Visuals from './components/Visuals';
import LiveMeeting from './components/LiveAssistant';
import CareerDashboard from './components/CareerDashboard';
import { AppView, CareerStats } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.WORK_HUB);
  const [stats, setStats] = useState<CareerStats>({
    wealth: 20,       // 实习生起始薪资低
    happiness: 90,    // 刚入职满怀期待
    stress: 30,       // 环境压力
    title: '产品实习生',
    company: '星云动力 (Big Tech)',
    level: 1
  });

  const updateStats = (newStats: Partial<CareerStats>) => {
    setStats(prev => ({ ...prev, ...newStats }));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.WORK_HUB:
        return <WorkHub stats={stats} updateStats={updateStats} />;
      case AppView.VISUALS:
        return <Visuals stats={stats} />;
      case AppView.LIVE_MEETING:
        return <LiveMeeting />;
      default:
        return <WorkHub stats={stats} updateStats={updateStats} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans">
      <Sidebar currentView={currentView} setView={setCurrentView} stats={stats} />
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <CareerDashboard stats={stats} />
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/5 via-transparent to-indigo-900/5 pointer-events-none"></div>
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
