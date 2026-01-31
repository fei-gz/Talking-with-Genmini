
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { GeneratedVisual } from '../types';

const ImageLab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  // Correctly use GeneratedVisual from types.ts
  const [images, setImages] = useState<GeneratedVisual[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);

    try {
      // Use process.env.API_KEY directly as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: { aspectRatio: "1:1" }
        }
      });

      let foundImageUrl = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          foundImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (foundImageUrl) {
        setImages(prev => [{ url: foundImageUrl, prompt, timestamp: Date.now() }, ...prev]);
        setPrompt('');
      } else {
        alert("Failed to extract image from response.");
      }
    } catch (error) {
      console.error('Image gen error:', error);
      alert("Error generating image.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 bg-gray-950 overflow-y-auto space-y-8">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold ai-gradient-text">Image Generation Lab</h2>
          <p className="text-gray-400">Describe what you want to see, and let Gemini 2.5 visualize it.</p>
        </div>

        <div className="glass p-6 rounded-3xl space-y-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A surreal landscape with floating islands and neon waterfalls..."
            className="w-full bg-gray-900/50 border border-gray-700 rounded-xl p-4 text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-purple-500 outline-none h-32 transition-all"
          />
          <button
            onClick={generateImage}
            disabled={!prompt.trim() || isGenerating}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 py-4 rounded-xl font-semibold shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating Art...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                Generate Image
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img, idx) => (
          <div key={idx} className="group relative glass rounded-3xl overflow-hidden aspect-square border-gray-800 hover:border-purple-500/50 transition-all">
            <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
              <p className="text-sm font-medium line-clamp-2 text-white">{img.prompt}</p>
              <button 
                onClick={() => {
                   const link = document.createElement('a');
                   link.href = img.url;
                   link.download = `gemini-gen-${idx}.png`;
                   link.click();
                }}
                className="mt-2 text-xs text-purple-400 hover:text-purple-300 font-bold"
              >
                Download HD
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && !isGenerating && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-600">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>Your generation history will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageLab;
