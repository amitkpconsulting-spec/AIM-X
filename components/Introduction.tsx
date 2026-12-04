
import React from 'react';

interface IntroductionProps {
  onStart: () => void;
}

const Introduction: React.FC<IntroductionProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 animate-fade-in">
      <div className="max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-4">
          AI Security Maturity Assessment
        </h1>
        <p className="text-lg md:text-xl text-text-secondary mb-8">
          Based on the NIST Cybersecurity Framework, this assessment helps you evaluate your organization's readiness for securely adopting Artificial Intelligence. Answer 15 questions to generate a visual report of your AI security posture.
        </p>
        <button
          onClick={onStart}
          className="bg-primary text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-indigo-500/50 hover:bg-primary-hover transition-all duration-300 transform hover:scale-105"
        >
          Start Assessment
        </button>
      </div>
    </div>
  );
};

export default Introduction;
