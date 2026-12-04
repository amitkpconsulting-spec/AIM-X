import React from 'react';
import { MATURITY_LEVELS } from '../constants';
import { MaturityLevel } from '../types';

interface WelcomeProps {
  onContinue: () => void;
  onBack: () => void;
}

const MaturityLevelCard: React.FC<{ level: MaturityLevel }> = ({ level }) => (
  <div className="bg-surface p-6 rounded-lg border border-gray-700 transform transition-transform duration-300 hover:scale-105 hover:border-indigo-500">
    <div className="flex items-center mb-3">
      <span className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-white font-bold text-lg mr-4">
        {level.level}
      </span>
      <h3 className="text-2xl font-bold text-text-primary">{level.title}</h3>
    </div>
    <p className="text-text-secondary">{level.description}</p>
  </div>
);

const Welcome: React.FC<WelcomeProps> = ({ onContinue, onBack }) => {
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 animate-fade-in">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
          Understanding the Maturity Levels
        </h1>
        <p className="text-lg text-text-secondary mt-2">
          Before you begin, please familiarize yourself with the scoring criteria for each level.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {MATURITY_LEVELS.map((level) => (
          <MaturityLevelCard key={level.level} level={level} />
        ))}
         {/* Adding a placeholder for grid layout on odd numbers */}
        <div className="md:col-span-2 lg:col-auto">
             <div className="bg-surface p-6 rounded-lg border border-gray-700 transform transition-transform duration-300 hover:scale-105 hover:border-indigo-500 h-full">
                <div className="flex items-center mb-3">
                <span className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-white font-bold text-lg mr-4">
                    5
                </span>
                <h3 className="text-2xl font-bold text-text-primary">Optimizing</h3>
                </div>
                <p className="text-text-secondary">Focus is on continuous process improvement.</p>
            </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-8">
        <button
          onClick={onBack}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300"
        >
          Back
        </button>
        <button
          onClick={onContinue}
          className="bg-primary text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-indigo-500/50 hover:bg-primary-hover transition-all duration-300 transform hover:scale-105"
        >
          Continue to Assessment
        </button>
      </div>
    </div>
  );
};

export default Welcome;
