import React, { useState, useEffect } from 'react';
import { AppState, Scenario } from './types';
import { INITIAL_SCENARIOS } from './constants';
import ScenarioCard from './components/ScenarioCard';
import Classroom from './components/Classroom';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  
  // Initialize scenarios from localStorage or fallback to constants
  const [scenarios, setScenarios] = useState<Scenario[]>(() => {
    try {
      const saved = localStorage.getItem('lo_scenarios');
      return saved ? JSON.parse(saved) : INITIAL_SCENARIOS;
    } catch (e) {
      console.error("Failed to load scenarios", e);
      return INITIAL_SCENARIOS;
    }
  });

  // Persist scenarios whenever they change
  useEffect(() => {
    localStorage.setItem('lo_scenarios', JSON.stringify(scenarios));
  }, [scenarios]);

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

  const handleUpdateScenarios = (updatedScenarios: Scenario[]) => {
    setScenarios(updatedScenarios);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background for non-admin pages */}
      {appState !== AppState.ADMIN && (
        <>
          <div className="blob bg-blue-300 w-96 h-96 rounded-full top-0 left-0 -translate-x-1/2 -translate-y-1/2 mix-blend-multiply"></div>
          <div className="blob bg-purple-300 w-96 h-96 rounded-full bottom-0 right-0 translate-x-1/3 translate-y-1/3 mix-blend-multiply animation-delay-2000"></div>
          <div className="blob bg-yellow-200 w-80 h-80 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-multiply animation-delay-4000"></div>
        </>
      )}

      {appState === AppState.HOME && (
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
          {/* Admin Button */}
          <div className="absolute top-4 right-4 md:right-8">
            <button 
              onClick={() => setAppState(AppState.ADMIN)}
              className="flex items-center gap-2 text-slate-400 hover:text-blue-500 transition-colors text-sm font-medium bg-white/50 px-3 py-1.5 rounded-full hover:bg-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              家长后台
            </button>
          </div>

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
            {scenarios.map((scenario) => (
              <ScenarioCard 
                key={scenario.id} 
                scenario={scenario} 
                onClick={startSession} 
              />
            ))}
            
            {/* "Add New" Placeholder for empty states or encouragement */}
            {scenarios.length === 0 && (
               <div className="col-span-full text-center py-20 text-slate-400">
                  <p>暂时没有课程，请点击右上角“家长后台”添加。</p>
               </div>
            )}
          </div>

          <div className="mt-16 text-center">
            <p className="text-sm text-gray-400">Powered by Google Gemini Multimodal Live API</p>
          </div>
        </div>
      )}

      {appState === AppState.ADMIN && (
        <AdminDashboard 
          scenarios={scenarios} 
          onSave={handleUpdateScenarios}
          onExit={goHome}
        />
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