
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
      // Check for API key if available in the environment helper
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        await handleKeySetup();
      }

      // Instantiate fresh GoogleGenAI to ensure latest key is used right before connect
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
                if (session) session.sendRealtimeInput({ media: pcmBlob });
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
               setTranscriptions(prev => [...prev.slice(-4), `Model: ${text}`]);
            }
            if (message.serverContent?.inputTranscription) {
               const text = message.serverContent.inputTranscription.text;
               setTranscriptions(prev => [...prev.slice(-4), `You: ${text}`]);
            }
          },
          onerror: (err: any) => {
            console.error('Live Error:', err);
            const errMsg = err?.message || String(err);
            if (errMsg.toLowerCase().includes('permission') || errMsg.toLowerCase().includes('unavailable') || errMsg.toLowerCase().includes('not found')) {
              setError("API access issue. A paid API key with billing enabled is likely required for Gemini Live features.");
            } else {
              setError(`Connection error: ${errMsg}`);
            }
            cleanup();
          },
          onclose: () => cleanup()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are a lively, helpful voice assistant. Keep answers brief for voice flow.',
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (error: any) {
      console.error('Failed to start live session:', error);
      const errMsg = error?.message || String(error);
      setError(`Startup failed: ${errMsg}`);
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
          <h2 className="text-3xl font-bold ai-gradient-text">Live Voice Intelligence</h2>
          <p className="text-gray-400">Natural, low-latency conversation with Gemini.</p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm animate-fade-in text-left">
            <p className="font-semibold mb-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              Connection Issue
            </p>
            <p className="mb-4 opacity-90">{error}</p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={handleKeySetup}
                className="bg-red-500 hover:bg-red-400 text-white py-2.5 px-4 rounded-xl transition-all font-bold shadow-lg shadow-red-500/20 text-center"
              >
                Select Paid API Key
              </button>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-center underline opacity-70 hover:opacity-100 mt-1"
              >
                View Billing Documentation
              </a>
            </div>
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
            {isConnecting ? 'Connecting...' : isActive ? 'End Conversation' : 'Start Talking'}
          </button>
          
          <div className="h-24 overflow-hidden text-sm text-gray-500 flex flex-col justify-end space-y-1">
            {transcriptions.length > 0 ? (
              transcriptions.map((t, idx) => (
                <p key={idx} className="animate-fade-in opacity-80">{t}</p>
              ))
            ) : (
              !isActive && !isConnecting && <p>Click to start a real-time voice session</p>
            )}
            {isConnecting && <p className="animate-pulse">Handshaking with Gemini Live...</p>}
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
        .animate-wave {
          animation-name: wave;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default LiveAssistant;
