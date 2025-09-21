import React, { useState } from 'react';
import { GrinIcon, StockChartIcon, LightbulbIcon, SearchWorldIcon } from './IconComponents';

interface OnboardingGuideProps {
  onComplete: () => void;
}

const guideSteps = [
  {
    icon: StockChartIcon,
    title: "Ask About Any Indian Stock",
    description: "Get live prices, news, and analysis for any company on the NSE or BSE. Just type a company name to start.",
  },
  {
    icon: LightbulbIcon,
    title: "Learn as You Go",
    description: "Confused by financial terms? Ask GRIN to explain concepts like 'P/E Ratio' or 'IPO' in simple, easy-to-understand language.",
  },
  {
    icon: SearchWorldIcon,
    title: "Always Up-to-Date",
    description: "GRIN uses real-time Google Search to give you the most current information, complete with sources for you to explore.",
  },
];

const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const isLastStep = step === guideSteps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setStep(prev => prev + 1);
    }
  };
  
  const currentStep = guideSteps[step];

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-md text-center p-8 transform transition-all animate-in fade-in-0 zoom-in-95">
        <div className="mb-6">
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl w-16 h-16 mx-auto flex items-center justify-center">
            <currentStep.icon className="w-8 h-8 text-green-400" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">{currentStep.title}</h2>
        <p className="text-slate-400 mb-8">{currentStep.description}</p>
        
        <div className="flex items-center justify-between">
            <div className="flex gap-2">
                {guideSteps.map((_, index) => (
                    <div key={index} className={`w-2 h-2 rounded-full transition-colors ${step === index ? 'bg-green-500' : 'bg-slate-600'}`}></div>
                ))}
            </div>
            <button
              onClick={handleNext}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              {isLastStep ? "Start Chatting" : "Next"}
            </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingGuide;
