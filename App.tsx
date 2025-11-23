import React, { useState } from 'react';
import { AppState, Scenario } from './types';
import { SCENARIOS } from './constants';
import ScenarioCard from './components/ScenarioCard';
import Classroom from './components/Classroom';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);

  const startSession = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setAppState(AppState.CLASSROOM);
  };

  const endSession = () => {
    setAppState(AppState.SUMMARY);
  };

  const goHome = () => {
    setAppState(AppState.HOME);
    setSelectedScenario(null);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="blob bg-blue-300 w-96 h-96 rounded-full top-0 left-0 -translate-x-1/2 -translate-y-1/2 mix-blend-multiply"></div>
      <div className="blob bg-purple-300 w-96 h-96 rounded-full bottom-0 right-0 translate-x-1/3 translate-y-1/3 mix-blend-multiply animation-delay-2000"></div>
      <div className="blob bg-yellow-200 w-80 h-80 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-multiply animation-delay-4000"></div>

      {appState === AppState.HOME && (
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
          <header className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-black text-blue-900 mb-4 tracking-tight drop-shadow-sm">
              小小演说家 <span className="text-3xl block md:inline text-blue-500 font-medium mt-2">Little Orator AI</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              选择一个场景，和 <span className="font-bold text-blue-600">豆豆老师</span> 一起练习说话吧！
              AI 互动，告别枯燥网课。
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {SCENARIOS.map((scenario) => (
              <ScenarioCard 
                key={scenario.id} 
                scenario={scenario} 
                onClick={startSession} 
              />
            ))}
          </div>

          <div className="mt-16 text-center">
            <p className="text-sm text-gray-400">Powered by Google Gemini Multimodal Live API</p>
          </div>
        </div>
      )}

      {appState === AppState.CLASSROOM && selectedScenario && (
        <Classroom 
          scenario={selectedScenario} 
          onEndSession={endSession} 
        />
      )}

      {appState === AppState.SUMMARY && (
        <div className="flex flex-col items-center justify-center min-h-screen relative z-10 p-6">
          <div className="bg-white rounded-[3rem] shadow-2xl p-10 max-w-lg w-full text-center border-8 border-yellow-200">
            <h2 className="text-4xl font-bold text-yellow-500 mb-6">太棒了! 🎉</h2>
            <div className="flex justify-center gap-2 mb-8">
               {[1,2,3,4,5].map(i => (
                 <svg key={i} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-yellow-400 animate-bounce" style={{animationDelay: `${i*100}ms`}}>
                    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                 </svg>
               ))}
            </div>
            <p className="text-xl text-gray-700 mb-8 font-medium">
              你今天练习了 <span className="text-blue-500 font-bold">{selectedScenario?.title}</span>。<br/>
              豆豆老师为你感到骄傲！
            </p>
            <button 
              onClick={goHome}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xl font-bold py-4 px-12 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              返回首页
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
