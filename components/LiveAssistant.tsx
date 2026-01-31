
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { decode, decodeAudioData, createPcmBlob } from '../utils/audio-helpers';

const LiveAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const cleanup = useCallback(() => {
    if (sessionRef.current) {
        try { sessionRef.current.close(); } catch(e) {}
        sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();
    setIsActive(false);
    setIsConnecting(false);
  }, []);

  const handleKeySetup = async () => {
    // @ts-ignore
    if (window.aistudio?.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setError(null);
    }
  };

  const startSession = async () => {
    setIsConnecting(true);
    setError(null);
    setTranscriptions([]);

    try {
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        await handleKeySetup();
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inCtx;
      outAudioContextRef.current = outCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            const source = inCtx.createMediaStreamSource(stream);
            const scriptProcessor = inCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              const outCtx = outAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              source.start(nextStartTimeRef.current);
              
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.outputTranscription) {
               const text = message.serverContent.outputTranscription.text;
               setTranscriptions(prev => [...prev.slice(-4), `AI: ${text}`]);
            }
            if (message.serverContent?.inputTranscription) {
               const text = message.serverContent.inputTranscription.text;
               setTranscriptions(prev => [...prev.slice(-4), `你: ${text}`]);
            }
          },
          onerror: (err: any) => {
            setError("连接失败。Gemini Live 可能需要付费 API 密钥。");
            cleanup();
          },
          onclose: () => cleanup()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: '你是一名严厉但专业的职场导师或面试官。使用中文进行交流。保持简短有力的对话，专注于模拟汇报或面试场景。',
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (error: any) {
      setError(`启动失败: ${error.message}`);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    cleanup();
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-950 text-center">
      <div className="w-full max-w-lg glass p-10 rounded-[3rem] space-y-8 relative overflow-hidden">
        {isActive && (
          <div className="absolute inset-0 bg-blue-500/5 animate-pulse -z-10"></div>
        )}

        <div className="space-y-2">
          <h2 className="text-3xl font-bold ai-gradient-text">职场模拟汇报</h2>
          <p className="text-gray-400">与 AI 导师进行实时的汇报练习或模拟面试。</p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm text-left">
            <p className="font-semibold mb-2">连接错误</p>
            <p className="mb-4">{error}</p>
            <button 
              onClick={handleKeySetup}
              className="bg-red-500 hover:bg-red-400 text-white py-2 px-4 rounded-xl transition-all font-bold text-center w-full"
            >
              选择付费 API 密钥
            </button>
          </div>
        )}

        <div className="flex justify-center py-6">
          <div className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 ${
            isActive ? 'bg-blue-600 scale-110 shadow-[0_0_60px_-15px_rgba(37,99,235,0.6)]' : 'bg-gray-800'
          }`}>
            {isActive ? (
              <div className="flex gap-1 items-end h-12">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-2 bg-white rounded-full animate-wave" style={{
                    height: '20px',
                    animation: `wave 1s ease-in-out infinite ${i * 0.15}s`
                  }}></div>
                ))}
              </div>
            ) : (
              <svg className="w-16 h-16 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
            
            {isActive && (
               <div className="absolute inset-0 rounded-full border-4 border-blue-400/30 animate-ping"></div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={isActive ? stopSession : startSession}
            disabled={isConnecting}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
              isActive 
                ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/20'
            }`}
          >
            {isConnecting ? '连接中...' : isActive ? '结束汇报' : '开始模拟'}
          </button>
          
          <div className="h-24 overflow-hidden text-sm text-gray-500 flex flex-col justify-end space-y-1">
            {transcriptions.length > 0 ? (
              transcriptions.map((t, idx) => (
                <p key={idx} className="animate-fade-in opacity-80">{t}</p>
              ))
            ) : (
              !isActive && !isConnecting && <p>点击开始实时职场对话模拟</p>
            )}
            {isConnecting && <p className="animate-pulse">正在与 AI 导师建立连接...</p>}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes wave {
          0%, 100% { height: 10px; }
          50% { height: 40px; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 0.8; transform: translateY(0); }
        }
        .animate-wave { animation-name: wave; }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default LiveAssistant;
