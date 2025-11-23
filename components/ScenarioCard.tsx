import React from 'react';
import { Scenario } from '../types';

interface ScenarioCardProps {
  scenario: Scenario;
  onClick: (scenario: Scenario) => void;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({ scenario, onClick }) => {
  return (
    <div 
      onClick={() => onClick(scenario)}
      className="group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer overflow-hidden border-4 border-white hover:border-blue-300"
    >
      <div className="relative h-48 w-full overflow-hidden">
        <img 
          src={scenario.imageUrl} 
          alt={scenario.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className={`absolute top-4 right-4 ${scenario.color} text-white text-xs font-bold px-3 py-1 rounded-full shadow-md`}>
          Level: {scenario.difficulty}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{scenario.title}</h3>
        <p className="text-gray-500 text-sm leading-relaxed">{scenario.description}</p>
        
        <div className="mt-6 flex justify-between items-center">
          <span className="text-sm font-semibold text-blue-500">开始上课</span>
          <div className={`w-10 h-10 rounded-full ${scenario.color} flex items-center justify-center text-white shadow-md`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioCard;
