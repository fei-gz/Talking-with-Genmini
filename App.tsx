
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ImageLab from './components/ImageLab';
import LiveAssistant from './components/LiveAssistant';
import { AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHAT);

  const renderView = () => {
    switch (currentView) {
      case AppView.CHAT:
        return <ChatWindow />;
      case AppView.IMAGE:
        return <ImageLab />;
      case AppView.LIVE:
        return <LiveAssistant />;
      default:
        return <ChatWindow />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-purple-600/5 pointer-events-none"></div>
        {renderView()}
      </main>
    </div>
  );
};

export default App;
