
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { GeneratedVisual, CareerStats } from '../types';

interface VisualsProps {
  stats: CareerStats;
}

const Visuals: React.FC<VisualsProps> = ({ stats }) => {
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState<GeneratedVisual[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() || isGenerating) return;
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `High-tech office cubicle, ${activePrompt}, corporate professional photography, clean lighting.` }] }
      });

      let found = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          found = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
      if (found) setImages(prev => [{ url: found, prompt: activePrompt, timestamp: Date.now() }, ...prev]);
    } catch (e) { console.error(e); } finally { setIsGenerating(false); setPrompt(''); }
  };

  return (
    <div className="h-full overflow-y-auto p-10 space-y-8 no-scrollbar">
      <div className="max-w-2xl mx-auto space-y-6 text-center">
        <h2 className="text-2xl font-black text-white">大厂空间模拟</h2>
        <div className="flex flex-wrap gap-2 justify-center">
          {['狭窄的工位', '深夜的会议室', '字节风格食堂', '满是红牛的办公桌'].map(tag => (
            <button key={tag} onClick={() => generate(tag)} className="px-3 py-1.5 rounded-full border border-gray-800 text-xs text-gray-400 hover:bg-gray-800 transition-all">
              + {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {images.map((img, idx) => (
          <div key={idx} className="glass rounded-xl overflow-hidden border-gray-800 shadow-xl">
            <img src={img.url} className="w-full aspect-video object-cover" />
            <div className="p-3 text-[10px] text-gray-500 font-bold uppercase">{img.prompt}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Visuals;
