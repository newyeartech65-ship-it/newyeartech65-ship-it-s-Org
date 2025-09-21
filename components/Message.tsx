import React from 'react';
import type { ChatMessage } from '../types';
import { GrinIcon, UserIcon, WebIcon } from './IconComponents';
import PredictionSignal from './PredictionSignal';

interface MessageProps {
  message: ChatMessage;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const formatText = (text: string) => {
    // Split by newlines to process each line
    return text.split('\n').map((line, lineIndex) => (
      <React.Fragment key={lineIndex}>
        {line.split(/(\*\*.*?\*\*|_.*?_)/g).map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('_') && part.endsWith('_')) {
            return <em key={index} className="italic">{part.slice(1, -1)}</em>;
          }
          return part;
        })}
        <br />
      </React.Fragment>
    ));
  };

  const predictionRegex = /\[PREDICTION:(BULLISH|BEARISH|NEUTRAL)\]\n?/;
  const match = message.text.match(predictionRegex);
  const signal = match ? match[1].toLowerCase() as 'bullish' | 'bearish' | 'neutral' : null;
  const cleanedText = message.text.replace(predictionRegex, '');

  return (
    <div className={`flex items-start gap-4 my-4 ${isModel ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isModel ? 'bg-green-500' : 'bg-slate-700'}`}>
        {isModel ? <GrinIcon className="w-5 h-5 text-slate-900" /> : <UserIcon className="w-5 h-5 text-slate-300" />}
      </div>
      <div
        className={`max-w-xl rounded-lg px-4 py-3 ${
          isModel ? 'bg-slate-800 text-slate-200 rounded-tl-none' : 'bg-green-600 text-white rounded-br-none'
        }`}
      >
        {signal && <PredictionSignal signal={signal} />}
        <div className="text-sm leading-relaxed whitespace-pre-wrap">{formatText(cleanedText)}</div>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-700/50">
            <h4 className="text-xs font-semibold text-slate-400 mb-2 flex items-center">
              <WebIcon className="w-4 h-4 mr-2" />
              Sources
            </h4>
            <ul className="space-y-1">
              {message.sources.map((source, index) => (
                <li key={index} className="text-xs truncate">
                  <a
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-400 hover:underline"
                    title={source.title}
                  >
                    {source.title || source.uri}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
