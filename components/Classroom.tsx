import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Tool } from '@google/genai';
import { Scenario } from '../types';
import { SYSTEM_INSTRUCTION } from '../constants';
import { createPcmBlob, decodeAudioData, base64ToUint8Array, arrayBufferToBase64 } from '../utils/audioUtils';

interface ClassroomProps {
  scenario: Scenario;
  onEndSession: () => void;
}

const slideTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'nextSlide',
        description: 'Move to the next slide or image. Call this when the user asks for the next picture, says "next", or when the current discussion is finished.',
      },
      {
        name: 'previousSlide',
        description: 'Move to the previous slide or image. Call this when the user asks to go back or says "previous".',
      }
    ]
  }
];

const Classroom: React.FC<ClassroomProps> = ({ scenario, onEndSession }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // AI is speaking
  const [micActive, setMicActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Slide State
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const slides = scenario.slides && scenario.slides.length > 0 ? scenario.slides : [scenario.imageUrl];
  
  // Ref to track slide index inside async callbacks/closures
  const slideIndexRef = useRef(0);
  useEffect(() => {
    slideIndexRef.current = currentSlideIndex;
  }, [currentSlideIndex]);

  // Audio Context Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Session Ref to access session outside of closure
  const sessionRef = useRef<any>(null);

  // Canvas Ref for "Vision"
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const videoIntervalRef = useRef<number | null>(null);

  // Helper: Stop all current audio
  const stopAudio = () => {
    try {
        sourcesRef.current.forEach(s => {
            try { s.stop(); } catch(e) {}
        });
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;
        
        // Reset time if context exists to avoid long delays
        if (outputAudioContextRef.current) {
            nextStartTimeRef.current = outputAudioContextRef.current.currentTime;
        }
        
        setIsSpeaking(false);
    } catch (e) {
        console.error("Error stopping audio:", e);
    }
  };

  // Function to capture current canvas and send to AI
  const sendFrame = async () => {
    if (!sessionRef.current || !canvasRef.current || !imageRef.current) return;
    if (!imageRef.current.complete || imageRef.current.naturalWidth === 0) return;

    try {
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        // Downscale image to max 640px width for performance and API limits
        const MAX_WIDTH = 640;
        let width = imageRef.current.naturalWidth;
        let height = imageRef.current.naturalHeight;

        if (width > MAX_WIDTH) {
            height = Math.round(height * (MAX_WIDTH / width));
            width = MAX_WIDTH;
        }

        canvasRef.current.width = width;
        canvasRef.current.height = height;
        
        ctx.drawImage(imageRef.current, 0, 0, width, height);
        
        canvasRef.current.toBlob(async (blob) => {
            if (blob) {
                const buffer = await blob.arrayBuffer();
                const base64 = arrayBufferToBase64(buffer);
                
                try {
                    if (sessionRef.current) {
                        sessionRef.current.sendRealtimeInput({
                            media: { mimeType: 'image/jpeg', data: base64 }
                        });
                        // console.log("Sent frame size:", width, "x", height); 
                    }
                } catch (sendError) {
                    console.warn("Frame send error (often transient):", sendError);
                }
            }
        }, 'image/jpeg', 0.6); // Compress to 60% quality
    } catch (e) {
        console.error("Error preparing frame:", e);
    }
  };

  // Initialization Effect
  useEffect(() => {
    let sessionPromise: Promise<any> | null = null;
    let stream: MediaStream | null = null;
    let mounted = true;

    const initSession = async () => {
      try {
        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
            if (isLocal) {
                throw new Error("Local_Missing_Key");
            }
            throw new Error("API Key not found");
        }

        const ai = new GoogleGenAI({ apiKey });
        
        // Setup Audio Contexts
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        inputAudioContextRef.current = new AudioContextClass({ sampleRate: 16000 });
        outputAudioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
        
        if (inputAudioContextRef.current.state === 'suspended') {
            await inputAudioContextRef.current.resume();
        }
        if (outputAudioContextRef.current.state === 'suspended') {
            await outputAudioContextRef.current.resume();
        }
        
        const outputNode = outputAudioContextRef.current!.createGain();
        outputNode.connect(outputAudioContextRef.current!.destination);

        // Get Microphone Stream
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (e) {
            throw new Error("Mic_Permission_Denied");
        }

        // Connect to Gemini Live
        sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          config: {
            tools: slideTools,
            responseModalities: [Modality.AUDIO],
            // Inject context about the current slide into system instruction
            systemInstruction: SYSTEM_INSTRUCTION, 
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }, 
            },
          },
          callbacks: {
            onopen: () => {
              if (!mounted) return;
              setIsConnected(true);
              setMicActive(true);

              // 1. Process Audio Input
              if (inputAudioContextRef.current && stream) {
                const source = inputAudioContextRef.current.createMediaStreamSource(stream);
                const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                
                scriptProcessor.onaudioprocess = (e) => {
                  if (!isConnected && !mounted) return;
                  const inputData = e.inputBuffer.getChannelData(0);
                  const pcmBlob = createPcmBlob(inputData);
                  
                  sessionPromise?.then(session => {
                    try {
                        session.sendRealtimeInput({ media: pcmBlob });
                    } catch (err) {
                        // Suppress send errors
                    }
                  });
                };

                source.connect(scriptProcessor);
                
                const muteNode = inputAudioContextRef.current.createGain();
                muteNode.gain.value = 0;
                scriptProcessor.connect(muteNode);
                muteNode.connect(inputAudioContextRef.current.destination);
              }

              // 2. Start Video Stream (1 FPS Heartbeat)
              // Sending frames continuously is more reliable than once-per-slide
              if (videoIntervalRef.current) window.clearInterval(videoIntervalRef.current);
              videoIntervalRef.current = window.setInterval(() => {
                  if (mounted && isConnected) {
                      sendFrame();
                  }
              }, 1000); 
              
              // Immediate send
              setTimeout(sendFrame, 500);
            },
            onmessage: async (msg: LiveServerMessage) => {
              if (!mounted) return;

              // Handle Tool Calls (Voice Commands for Slides)
              if (msg.toolCall) {
                const responses = [];
                for (const fc of msg.toolCall.functionCalls) {
                  console.log("Tool Call:", fc.name);
                  let result = "OK";
                  
                  if (fc.name === 'nextSlide') {
                    const currentIndex = slideIndexRef.current;
                    if (currentIndex < slides.length - 1) {
                        stopAudio(); // CRITICAL: Stop previous description
                        setCurrentSlideIndex(prev => prev + 1);
                    } else {
                        onEndSession();
                        result = "Session Ended";
                    }
                  } else if (fc.name === 'previousSlide') {
                    const currentIndex = slideIndexRef.current;
                     if (currentIndex > 0) {
                        stopAudio(); // CRITICAL: Stop previous description
                        setCurrentSlideIndex(prev => prev - 1);
                    } else {
                        result = "Already at first slide";
                    }
                  }

                  responses.push({
                    id: fc.id,
                    name: fc.name,
                    response: { result }
                  });
                }
                
                sessionPromise?.then(session => {
                    try {
                        session.sendToolResponse({ functionResponses: responses });
                    } catch(e) {
                        console.error("Error sending tool response", e);
                    }
                });
              }

              const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioData && outputAudioContextRef.current) {
                setIsSpeaking(true);
                const ctx = outputAudioContextRef.current;
                
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                  base64ToUint8Array(audioData),
                  ctx
                );
                
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                
                source.addEventListener('ended', () => {
                   if (mounted) {
                       sourcesRef.current.delete(source);
                       if (sourcesRef.current.size === 0) setIsSpeaking(false);
                   }
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
              }

              if (msg.serverContent?.interrupted) {
                 stopAudio();
              }
            },
            onclose: (e) => {
              console.log("Session closed", e);
              if (mounted) {
                  setIsConnected(false);
                  setMicActive(false);
              }
            },
            onerror: (e) => {
              console.error("Live API Error:", e);
            }
          }
        });
        
        sessionPromise.then(session => {
            if (mounted) sessionRef.current = session;
        }).catch(err => {
             console.error("Connection failed", err);
        });

      } catch (err: any) {
        if (!mounted) return;
        console.error("Initialization Error:", err);
        const errorMsg = err.message || err.toString();
        
        if (errorMsg.includes("Local_Missing_Key")) {
           setError("本地运行提示: 请在项目根目录创建 .env 文件并配置 API_KEY，或在代码中检查 Key 的获取方式。");
        } else if (errorMsg.includes("Region not supported") || errorMsg.includes("403")) {
           setError("您所在的地区不支持此 AI 服务。请确保使用正确的 API Key 并检查网络设置。");
        } else if (errorMsg.includes("API Key")) {
           setError("API Key 无效或未设置。");
        } else if (errorMsg.includes("Mic_Permission_Denied")) {
           setError("无法访问麦克风。请在浏览器地址栏点击锁图标，允许麦克风权限，然后刷新页面。");
        } else {
           setError(`连接失败: ${errorMsg}。请检查网络是否通畅。`);
        }
      }
    };

    initSession();

    // Cleanup
    return () => {
      mounted = false;
      stopAudio();
      if (videoIntervalRef.current) window.clearInterval(videoIntervalRef.current);
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (inputAudioContextRef.current) inputAudioContextRef.current.close();
      if (outputAudioContextRef.current) outputAudioContextRef.current.close();
      
      sessionPromise?.then(session => {
          try {
              session.close();
          } catch(e) {
              console.warn("Error closing session:", e);
          }
      });
    };
  }, [scenario]);

  const handleNextSlide = () => {
      if (currentSlideIndex < slides.length - 1) {
          stopAudio(); // Stop speaking immediately
          setCurrentSlideIndex(prev => prev + 1);
          // Frame sending is handled by continuous interval + onLoad
      } else {
          onEndSession();
      }
  };

  const handlePrevSlide = () => {
      if (currentSlideIndex > 0) {
          stopAudio(); // Stop speaking immediately
          setCurrentSlideIndex(prev => prev - 1);
      }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#FFFBEB] text-slate-800 font-sans overflow-hidden">
      
      {/* LEFT SIDE: Content Stage (PPT/Image) */}
      <div className="flex-1 relative bg-slate-900 flex flex-col order-1 md:order-1 h-[60vh] md:h-full">
        {/* Header Overlay */}
        <div className="absolute top-4 left-4 z-10 hidden md:block">
           <div className="bg-white/90 backdrop-blur-md text-slate-800 px-5 py-2 rounded-full text-lg font-bold shadow-lg flex items-center gap-3 border border-slate-200">
              <span className={`w-4 h-4 rounded-full ${scenario.color} shadow-sm`}></span>
              {scenario.title}
           </div>
        </div>

        {/* Main Stage */}
        <div className="flex-1 flex items-center justify-center p-4 md:p-12 relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-900/50">
            
            {/* Loading/Error State within Stage */}
            {error && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm">
                    <div className="bg-white text-slate-800 p-8 rounded-3xl max-w-lg text-center shadow-2xl border-4 border-red-100">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="font-bold text-xl mb-2 text-slate-800">需要一点帮助</h3>
                        <p className="text-slate-500 mb-6 text-sm leading-relaxed">{error}</p>
                        <button 
                            onClick={() => window.location.reload()} 
                            className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full text-lg font-bold shadow-lg shadow-red-200 transition-all hover:scale-105 active:scale-95"
                        >
                            重新尝试
                        </button>
                    </div>
                </div>
            )}

            {/* Previous Button */}
            {currentSlideIndex > 0 && (
               <button 
                  onClick={handlePrevSlide}
                  className="absolute left-2 md:left-6 z-20 bg-white/20 hover:bg-white/40 text-white p-4 rounded-full backdrop-blur-md transition-all transform hover:scale-110 border border-white/30"
               >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
               </button>
            )}

            {/* THE IMAGE (PPT) */}
            <div className="relative group max-w-full max-h-full">
                <img 
                  ref={imageRef}
                  src={slides[currentSlideIndex]} 
                  alt="Scenario Slide" 
                  className="max-w-full max-h-full object-contain shadow-2xl rounded-2xl ring-4 ring-white/10"
                  crossOrigin="anonymous" 
                  onLoad={() => {
                     // Force an immediate frame send when image changes/loads
                     if (isConnected) setTimeout(sendFrame, 100);
                  }}
                />
            </div>
            
            {/* Hidden Canvas for extracting image data */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Next Button */}
            <button 
                onClick={handleNextSlide}
                className="absolute right-2 md:right-6 z-20 bg-[#88D64C] hover:bg-[#7BC442] text-white p-5 rounded-full shadow-[0_0_30px_rgba(136,214,76,0.5)] transition-all transform hover:scale-110 flex items-center justify-center group border-4 border-white/20"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-10 h-10 group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
            </button>
        </div>
      </div>

      {/* RIGHT SIDE: Sidebar (Teacher & Controls) */}
      <div className="w-full md:w-[400px] bg-white border-l border-amber-100 flex flex-col shadow-2xl z-30 order-2 md:order-2 h-[40vh] md:h-full relative">
         
         {/* Decoration */}
         <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-100 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 z-0 pointer-events-none"></div>

         {/* Teacher Window */}
         <div className="p-6 bg-amber-50 relative z-10">
            <div className="relative aspect-video bg-white rounded-3xl overflow-hidden shadow-lg border-8 border-white ring-1 ring-slate-100">
                {!isConnected && !error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400">
                        <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-3"></div>
                        <span className="font-bold text-sm">正在呼叫豆豆老师...</span>
                    </div>
                ) : (
                    <img 
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=DouDou&backgroundColor=b6e3f4" 
                        alt="Teacher Avatar"
                        className={`w-full h-full object-cover transition-transform duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}
                    />
                )}
                
                {/* Teacher Label */}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm border border-blue-100 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></span>
                    豆豆老师
                </div>
            </div>
         </div>

         {/* Dashboard */}
         <div className="flex-1 px-6 py-4 flex flex-col gap-6 overflow-y-auto relative z-10">
            
            {/* Student Mic Status */}
            <div className={`p-5 rounded-3xl border-2 transition-all duration-300 flex items-center gap-4 ${micActive ? 'bg-blue-50 border-blue-200 shadow-blue-100' : 'bg-slate-50 border-slate-100'}`}>
               <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md ${micActive ? 'bg-blue-500 text-white scale-110' : 'bg-slate-200 text-slate-400'}`}>
                   {micActive ? (
                       <div className="flex gap-1 items-center h-4">
                           <div className="w-1 bg-white animate-[bounce_0.8s_infinite] h-2"></div>
                           <div className="w-1 bg-white animate-[bounce_0.8s_infinite_0.1s] h-4"></div>
                           <div className="w-1 bg-white animate-[bounce_0.8s_infinite_0.2s] h-2"></div>
                       </div>
                   ) : (
                       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                           <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
                           <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.751 6.751 0 01-6 6.709v2.291h3a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5h3v-2.291a6.751 6.751 0 01-6-6.709v-1.5A.75.75 0 016 10.5z" />
                       </svg>
                   )}
               </div>
               <div className="flex-1">
                   <h3 className={`font-bold text-base ${micActive ? 'text-blue-800' : 'text-slate-500'}`}>
                       {micActive ? '我在听你说...' : '麦克风未连接'}
                   </h3>
                   <p className="text-xs text-slate-500 mt-1">
                      说“下一张”可以自动翻页哦！
                   </p>
               </div>
            </div>

            {/* Progress */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                    <h4 className="text-slate-700 font-bold flex items-center gap-2">
                        <span className="text-xl">🌟</span> 
                        课程进度
                    </h4>
                    <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">
                        {currentSlideIndex + 1} / {slides.length}
                    </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner">
                    <div 
                        className="bg-gradient-to-r from-amber-400 to-orange-500 h-full rounded-full transition-all duration-500 ease-out shadow-sm" 
                        style={{width: `${((currentSlideIndex+1)/slides.length)*100}%`}}
                    ></div>
                </div>
            </div>

            {/* Hints Bubble */}
            <div className="bg-[#E0F2FE] p-5 rounded-3xl border-2 border-white shadow-sm flex-1 relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-200 rounded-full opacity-20"></div>
                <h4 className="text-blue-800 font-bold mb-2 flex items-center gap-2">
                    💡 小提示
                </h4>
                <p className="text-sm text-blue-700 font-medium leading-relaxed">
                  {currentSlideIndex === slides.length - 1 
                      ? "这是最后一张图片啦！聊完记得点击下方按钮“下课”哦！" 
                      : "你可以直接对豆豆老师说：“下一张” 或者 “我想看下一个” ➡️"}
                </p>
            </div>
         </div>

         {/* Footer */}
         <div className="p-6 bg-white border-t border-slate-100">
             <button 
                onClick={onEndSession}
                className="w-full bg-white hover:bg-slate-50 text-slate-500 hover:text-red-500 border-2 border-slate-200 hover:border-red-200 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 group"
             >
                <span className="group-hover:rotate-90 transition-transform duration-300">👋</span>
                下课休息
             </button>
         </div>

      </div>
    </div>
  );
};

export default Classroom;