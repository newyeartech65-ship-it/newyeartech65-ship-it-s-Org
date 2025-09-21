import React from 'react';
import { TrendUpIcon, TrendDownIcon, NeutralIcon, BrainCircuitIcon } from './IconComponents';

interface PredictionSignalProps {
  signal: 'bullish' | 'bearish' | 'neutral';
}

const signalConfig = {
  bullish: {
    text: 'Bullish Momentum',
    icon: TrendUpIcon,
    iconClass: 'text-green-400',
    bgClass: 'bg-green-500/10 border-green-500/20',
    textClass: 'text-green-300',
  },
  bearish: {
    text: 'Bearish Momentum',
    icon: TrendDownIcon,
    iconClass: 'text-red-400',
    bgClass: 'bg-red-500/10 border-red-500/20',
    textClass: 'text-red-300',
  },
  neutral: {
    text: 'Neutral Momentum',
    icon: NeutralIcon,
    iconClass: 'text-slate-400',
    bgClass: 'bg-slate-600/10 border-slate-500/20',
    textClass: 'text-slate-300',
  },
};

const PredictionSignal: React.FC<PredictionSignalProps> = ({ signal }) => {
  const config = signalConfig[signal];
  const Icon = config.icon;

  return (
    <div className={`border rounded-lg p-3 flex items-center gap-4 mb-3 ${config.bgClass}`}>
       <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${config.iconClass}`}>
         <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-slate-400">AI Momentum Signal</p>
        <p className={`font-bold text-sm ${config.textClass}`}>{config.text}</p>
      </div>
    </div>
  );
};

export default PredictionSignal;
