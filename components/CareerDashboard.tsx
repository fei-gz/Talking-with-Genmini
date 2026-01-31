
import React from 'react';
import { CareerStats } from '../types';

interface DashboardProps {
  stats: CareerStats;
}

const CareerDashboard: React.FC<DashboardProps> = ({ stats }) => {
  const metrics = [
    { label: '薪资', value: stats.wealth, color: 'bg-emerald-500', icon: '💴' },
    { label: '元气', value: stats.happiness, color: 'bg-orange-400', icon: '🔋' },
    { label: '压力', value: stats.stress, color: 'bg-red-500', icon: '⚡' }
  ];

  return (
    <div className="w-full bg-gray-950/60 backdrop-blur-md border-b border-gray-800/50 px-8 py-3 flex items-center justify-between z-10">
      <div className="flex gap-10 items-center">
        {metrics.map((m) => (
          <div key={m.label} className="flex flex-col gap-1 w-28">
            <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
              <span>{m.icon} {m.label}</span>
              <span className="text-gray-300">{m.value}%</span>
            </div>
            <div className="h-1 w-full bg-gray-800 rounded-full">
              <div 
                className={`h-full ${m.color} transition-all duration-700`} 
                style={{ width: `${Math.min(100, Math.max(0, m.value))}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex items-center gap-4 text-gray-500">
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase">Q4 排期中</p>
          <p className="text-xs font-mono">Day {Math.floor(stats.level * 15)}</p>
        </div>
      </div>
    </div>
  );
};

export default CareerDashboard;
