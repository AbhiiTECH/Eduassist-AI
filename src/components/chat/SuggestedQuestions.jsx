import React from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';

export const SuggestedQuestions = ({ questions, onSelectQuestion }) => {
  return (
    <div className="mx-auto max-w-2xl py-8 px-4 text-center space-y-6">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
        <Sparkles className="h-6 w-6" />
      </div>
      
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-slate-900">How can I assist your studies today?</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          EduAssist AI will search official uploaded documents and provide precise, grounded answers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left pt-2">
        {questions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onSelectQuestion(q)}
            className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 transition-all shadow-2xs group"
          >
            <HelpCircle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
            <span>"{q}"</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
