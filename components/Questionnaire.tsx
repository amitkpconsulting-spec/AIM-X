import React, { useState } from 'react';
import { ASSESSMENT_QUESTIONS, MATURITY_LEVELS, NIST_PILLARS } from '../constants';
import { Question } from '../types';

interface QuestionnaireProps {
  answers: Map<string, number>;
  onAnswer: (questionId: string, level: number) => void;
  onSubmit: () => void;
}

const QuestionItem: React.FC<{
  question: Question;
  answer: number | undefined;
  onAnswer: (questionId: string, level: number) => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  indexInPillar: number;
}> = ({ question, answer, onAnswer, isExpanded, onToggleExpand, indexInPillar }) => {
  const isAnswered = answer !== undefined;

  return (
    <div 
      id={`question-card-${question.id}`}
      className={`p-6 rounded-xl mb-6 shadow-md transition-all duration-300 overflow-hidden border ${
        isAnswered 
          ? 'bg-surface border-indigo-500/40 shadow-indigo-950/20' 
          : 'bg-surface border-gray-700/80 hover:border-gray-600'
      }`}
    >
      <div 
        id={`question-header-${question.id}`}
        className="flex justify-between items-start cursor-pointer gap-3" 
        onClick={onToggleExpand}
      >
        <div className="flex items-start gap-3 flex-1">
          <span 
            id={`question-badge-${question.id}`}
            className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 mt-0.5 transition-colors ${
              isAnswered 
                ? 'bg-indigo-500 text-white' 
                : 'bg-gray-700 text-gray-300 border border-gray-600'
            }`}
          >
            {isAnswered ? '✓' : indexInPillar + 1}
          </span>
          <p className="text-lg font-medium text-text-primary leading-relaxed">{question.text}</p>
        </div>
        <button
          id={`learn-more-btn-${question.id}`}
          type="button"
          className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-indigo-950/40 transition-colors"
          aria-expanded={isExpanded}
          aria-controls={`details-${question.id}`}
        >
          <span>{isExpanded ? 'Hide info' : 'Learn more'}</span>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
            viewBox="0 0 20 20" 
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div 
        id={`details-${question.id}`} 
        className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0 overflow-hidden'}`}
      >
        <div className="p-4 bg-background/90 rounded-lg border border-gray-700/80 space-y-3 text-sm">
          <div>
            <h4 className="font-semibold text-indigo-300 uppercase tracking-wider text-xs">Explanation</h4>
            <p className="text-text-secondary mt-1 leading-relaxed">{question.explanation}</p>
          </div>
          <div className="pt-2 border-t border-gray-700/50">
            <h4 className="font-semibold text-indigo-300 uppercase tracking-wider text-xs">Practical Example</h4>
            <p className="text-text-secondary mt-1 leading-relaxed">{question.example}</p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mt-5" id={`options-grid-${question.id}`}>
        {MATURITY_LEVELS.map((level) => {
          const isSelected = answer === level.level;
          return (
            <label key={level.level} id={`label-${question.id}-${level.level}`} className="cursor-pointer">
              <input
                type="radio"
                name={question.id}
                value={level.level}
                checked={isSelected}
                onChange={() => onAnswer(question.id, level.level)}
                className="sr-only"
                id={`radio-${question.id}-${level.level}`}
              />
              <div
                className={`p-3 text-center rounded-lg border-2 transition-all duration-200 h-full flex flex-col justify-center select-none ${
                  isSelected
                    ? 'bg-primary border-indigo-400 text-white shadow-md shadow-indigo-500/20 scale-[1.02]'
                    : 'bg-gray-800/60 border-gray-700/80 text-gray-300 hover:border-gray-500 hover:bg-gray-700/40'
                }`}
              >
                <span className="font-bold text-base block mb-0.5">Level {level.level}</span>
                <span className="text-xs font-medium opacity-90">{level.title}</span>
              </div>
            </label>
          );
        })}
      </div>
      {answer && (
        <div className="mt-3.5 pt-3 border-t border-gray-700/40 flex items-start gap-2 text-sm text-indigo-200/90 bg-indigo-950/20 p-2.5 rounded-md">
          <span className="font-semibold text-indigo-300 flex-shrink-0">Level {answer} Definition:</span>
          <span className="text-gray-300 italic">{MATURITY_LEVELS.find(l => l.level === answer)?.description}</span>
        </div>
      )}
    </div>
  );
};

const Questionnaire: React.FC<QuestionnaireProps> = ({ answers, onAnswer, onSubmit }) => {
  const [currentPillarIndex, setCurrentPillarIndex] = useState(0);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  const totalQuestions = ASSESSMENT_QUESTIONS.length;
  const answeredQuestions = answers.size;
  const progressPercentage = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;

  const currentPillar = NIST_PILLARS[currentPillarIndex];
  const questionsForPillar = ASSESSMENT_QUESTIONS.filter(q => q.category === currentPillar);
  const pillarAnsweredCount = questionsForPillar.filter(q => answers.has(q.id)).length;
  const allPillarQuestionsAnswered = questionsForPillar.every(q => answers.has(q.id));

  const handleNext = () => {
    if (currentPillarIndex < NIST_PILLARS.length - 1) {
      setCurrentPillarIndex(currentPillarIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    if (currentPillarIndex > 0) {
      setCurrentPillarIndex(currentPillarIndex - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpToPillar = (index: number) => {
    setCurrentPillarIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleExpand = (questionId: string) => {
    setExpandedQuestionId(prevId => (prevId === questionId ? null : questionId));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 animate-fade-in" id="questionnaire-container">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-text-primary" id="assessment-heading">
          Security Maturity Assessment
        </h1>
        <p className="text-text-secondary text-base max-w-xl mx-auto">
          Evaluate your organization's AI security controls across the 5 core NIST Cybersecurity Framework pillars.
        </p>
      </div>

      {/* Progress Section */}
      <div 
        id="assessment-progress-panel"
        className="bg-surface/90 border border-gray-700/80 rounded-2xl p-5 sm:p-6 mb-8 shadow-xl backdrop-blur-sm"
      >
        {/* Progress Bar Top Label & Stats */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
          <div>
            <span className="text-xs font-bold tracking-wider text-indigo-400 uppercase block mb-1">
              Assessment Completion
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-text-primary" id="progress-percentage-label">
                {progressPercentage}%
              </span>
              <span className="text-sm text-text-secondary font-medium" id="progress-count-label">
                ({answeredQuestions} of {totalQuestions} questions completed)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-background/80 px-3.5 py-1.5 rounded-full border border-gray-700/70">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-semibold text-gray-200">
              Pillar {currentPillarIndex + 1} of {NIST_PILLARS.length}: <span className="text-indigo-300 font-bold">{currentPillar}</span> ({pillarAnsweredCount}/{questionsForPillar.length})
            </span>
          </div>
        </div>

        {/* The Animated Progress Bar */}
        <div 
          className="w-full bg-gray-900/90 rounded-full h-3.5 p-0.5 overflow-hidden border border-gray-700/70 shadow-inner relative"
          role="progressbar"
          aria-valuenow={progressPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Assessment completion progress"
          id="assessment-progress-bar"
        >
          <div
            id="progress-bar-fill"
            className="bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-500 h-full rounded-full transition-all duration-500 ease-out shadow-sm"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Interactive Pillar Step Indicators */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mt-4 pt-3 border-t border-gray-700/50" id="pillar-steps-nav">
          {NIST_PILLARS.map((pillarName, idx) => {
            const pillarQs = ASSESSMENT_QUESTIONS.filter(q => q.category === pillarName);
            const answeredInPillar = pillarQs.filter(q => answers.has(q.id)).length;
            const isPillarComplete = answeredInPillar === pillarQs.length;
            const isCurrent = idx === currentPillarIndex;

            return (
              <button
                key={pillarName}
                id={`pillar-step-btn-${pillarName.toLowerCase()}`}
                type="button"
                onClick={() => handleJumpToPillar(idx)}
                className={`flex flex-col items-center py-2 px-1 sm:px-2 rounded-lg text-xs transition-all text-center ${
                  isCurrent
                    ? 'bg-indigo-600/30 border border-indigo-400/80 text-white font-bold'
                    : isPillarComplete
                    ? 'bg-emerald-950/30 border border-emerald-700/50 text-emerald-300 hover:bg-emerald-900/30'
                    : 'bg-background/40 border border-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
                }`}
                title={`Jump to ${pillarName} (${answeredInPillar}/${pillarQs.length} completed)`}
              >
                <div className="flex items-center gap-1 mb-0.5">
                  {isPillarComplete ? (
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  ) : (
                    <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[10px] ${isCurrent ? 'bg-indigo-500 text-white' : 'bg-gray-700 text-gray-300'}`}>
                      {idx + 1}
                    </span>
                  )}
                  <span className="hidden sm:inline truncate font-medium">{pillarName}</span>
                </div>
                <span className="text-[10px] opacity-75">{answeredInPillar}/{pillarQs.length}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Pillar Questions */}
      <div className="mb-10" id="current-pillar-questions">
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
              <span>{currentPillar} Controls</span>
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Answer all {questionsForPillar.length} questions in this pillar to advance to the next step.
            </p>
          </div>
          <span 
            id="pillar-status-badge"
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
              allPillarQuestionsAnswered 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' 
                : 'bg-amber-500/10 border-amber-500/40 text-amber-300'
            }`}
          >
            {allPillarQuestionsAnswered ? 'Pillar Complete' : `${questionsForPillar.length - pillarAnsweredCount} remaining`}
          </span>
        </div>

        {questionsForPillar.map((q, indexInPillar) => (
          <QuestionItem
            key={q.id}
            question={q}
            answer={answers.get(q.id)}
            onAnswer={onAnswer}
            isExpanded={expandedQuestionId === q.id}
            onToggleExpand={() => handleToggleExpand(q.id)}
            indexInPillar={indexInPillar}
          />
        ))}
      </div>
      
      {/* Navigation Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t border-gray-800" id="questionnaire-nav-controls">
        <button
          id="prev-pillar-btn"
          type="button"
          onClick={handlePrevious}
          disabled={currentPillarIndex === 0}
          className="w-full sm:w-auto bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-full transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed border border-gray-700 flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Previous Pillar
        </button>

        <div className="text-xs text-text-secondary text-center order-last sm:order-none">
          {!allPillarQuestionsAnswered && (
            <span className="text-amber-400/90 font-medium">
              Please answer all questions in {currentPillar} to proceed
            </span>
          )}
        </div>

        {currentPillarIndex < NIST_PILLARS.length - 1 ? (
          <button
            id="next-pillar-btn"
            type="button"
            onClick={handleNext}
            disabled={!allPillarQuestionsAnswered}
            className={`w-full sm:w-auto text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              allPillarQuestionsAnswered
                ? 'bg-primary hover:bg-primary-hover shadow-indigo-500/30 hover:scale-[1.02]'
                : 'bg-gray-700/60 text-gray-400 border border-gray-600/40 cursor-not-allowed opacity-60'
            }`}
          >
            Next: {NIST_PILLARS[currentPillarIndex + 1]}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        ) : (
          <button
            id="submit-assessment-btn"
            type="button"
            onClick={onSubmit}
            disabled={!allPillarQuestionsAnswered}
            className={`w-full sm:w-auto text-white font-bold py-3.5 px-9 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              allPillarQuestionsAnswered
                ? 'bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-indigo-500/40 hover:scale-[1.02]'
                : 'bg-gray-700/60 text-gray-400 border border-gray-600/40 cursor-not-allowed opacity-60'
            }`}
          >
            <span>{answeredQuestions === totalQuestions ? 'View Assessment Results' : 'Complete Assessment'}</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default Questionnaire;
