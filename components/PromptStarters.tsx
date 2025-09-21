import React from 'react';

interface PromptStartersProps {
  onSelect: (prompt: string) => void;
}

const prompts = [
  "What's the fundamental view on HDFC Bank?",
  "Give me a technical analysis of Tata Motors",
  "Analyze momentum for Reliance",
  "Compare Infosys and TCS",
];

const PromptStarters: React.FC<PromptStartersProps> = ({ onSelect }) => {
  return (
    <div className="py-4 flex flex-wrap justify-center gap-2">
      {prompts.map(prompt => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          className="bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors duration-200"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

export default PromptStarters;