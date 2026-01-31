
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, CareerStats } from '../types';

interface WorkHubProps {
  stats: CareerStats;
  updateStats: (s: Partial<CareerStats>) => void;
}

const WorkHub: React.FC<WorkHubProps> = ({ stats, updateStats }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  useEffect(() => {
    if (messages.length === 0) startDay();
  }, []);

  const startDay = async () => {
    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview', // 使用快模型
        contents: `我是${stats.company}的${stats.title}。请开始我的第一天实习剧情。要求：1. 使用大厂黑话（对齐、闭环、赋能）。2. 极其精简，不废话。3. 给出3个决策选项。`,
        config: {
          systemInstruction: '你是一款互联网大厂生存模拟器的GM。风格：冷峻、高效、充满职场黑话。每次描述不超过80字。',
        }
      });
      setMessages([{ role: 'model', text: response.text || '', timestamp: Date.now() }]);
    } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };

  const handleChoice = async (choiceText: string) => {
    if (isLoading) return;
    setMessages(prev => [...prev, { role: 'user', text: choiceText, timestamp: Date.now() }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `当前进展: ${messages.slice(-1)[0]?.text}\n用户选择: ${choiceText}\n要求：给出结果并开启新局面。包含[UPDATE: {"wealth": 0, "happiness": 0, "stress": 0}]标签。语言精简，黑话浓度高。`,
        config: {
          systemInstruction: '你是大厂模拟器GM。拒绝长篇大论，只要干货。'
        }
      });

      const text = response.text || '';
      setMessages(prev => [...prev, { role: 'model', text, timestamp: Date.now() }]);

      const updateMatch = text.match(/\[UPDATE:\s*({.*?})\]/);
      if (updateMatch) {
        const updates = JSON.parse(updateMatch[1]);
        const newStats = { ...stats };
        Object.keys(updates).forEach(key => {
          // @ts-ignore
          newStats[key] = Math.min(100, Math.max(0, newStats[key] + updates[key]));
        });
        updateStats(newStats);
      }
    } catch (e) { console.error(e); } finally { setIsLoading(false); setInput(''); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
              msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-900 border border-gray-800'
            }`}>
              <p className="text-sm">{msg.text.replace(/\[UPDATE:.*?\]/g, '').trim()}</p>
            </div>
          </div>
        ))}
        {isLoading && <div className="text-[10px] text-gray-500 font-bold animate-pulse">正在生成排期...</div>}
      </div>

      <div className="p-6">
        <div className="max-w-3xl mx-auto flex gap-3 glass p-2 rounded-2xl border-gray-800">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleChoice(input)}
            placeholder="做出你的决策..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4"
          />
          <button onClick={() => handleChoice(input)} className="bg-blue-600 p-2 rounded-xl">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkHub;
