// FIX: Add types for Web Speech API to fix SpeechRecognition errors.
// These are not standard in all browsers and TypeScript needs these definitions.
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ChatMessage, GroundingSource, UserProfile } from '../types';
import { streamGrinResponse } from '../services/geminiService';
import Message from './Message';
import { SendIcon, MicrophoneIcon } from './IconComponents';
import PromptStarters from './PromptStarters';

interface ChatWindowProps {
  userProfile: UserProfile;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ userProfile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: 'model',
      text: `Hello ${userProfile.name}! I'm GRIN, your AI assistant for the Indian stock market. How can I help you today? 😊`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef('');

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: messageText.trim() };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    setMessages(prev => [...prev, { role: 'model', text: '' }]);

    try {
      const stream = await streamGrinResponse(messageText.trim(), userProfile);
      let currentResponse = "";
      const sources: GroundingSource[] = [];

      for await (const chunk of stream) {
        currentResponse += chunk.text;
        
        const groundingMetadata = chunk.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata?.groundingChunks) {
            groundingMetadata.groundingChunks.forEach((chunk: any) => {
                if (chunk.web && !sources.some(s => s.uri === chunk.web.uri)) {
                    sources.push({ uri: chunk.web.uri, title: chunk.web.title || chunk.web.uri });
                }
            });
        }

        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { role: 'model', text: currentResponse, sources: [] };
          return newMessages;
        });
      }
       // Set sources at the end
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length-1].sources = sources;
        return newMessages;
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { role: 'model', text: `Sorry, I ran into an error: ${errorMessage}` };
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, userProfile]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported by this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      const finalTranscript = finalTranscriptRef.current.trim();
      if (finalTranscript) {
        sendMessage(finalTranscript);
      }
      finalTranscriptRef.current = '';
      setInput('');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setError(`Voice error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      finalTranscriptRef.current = finalTranscript;
      setInput(interimTranscript);
    };
    
    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [sendMessage]);

  const handleToggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInput('');
      finalTranscriptRef.current = '';
      recognitionRef.current.start();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(input.trim()){
      sendMessage(input);
      setInput('');
    }
  };

  const handlePromptSelect = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-700/60 shadow-2xl">
      <div className="flex-shrink-0 p-4 border-b border-slate-800 flex items-center justify-center">
            <h1 className="text-xl font-bold text-white">GRIN <span className="text-green-400">AI Assistant</span></h1>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {messages.map((msg, index) => (
          <Message key={index} message={msg} />
        ))}
        {isLoading && messages[messages.length-1]?.role === 'model' && messages[messages.length-1]?.text === '' && (
             <div className="flex items-start gap-4 my-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center animate-pulse"></div>
                <div className="max-w-xl rounded-lg px-4 py-3 bg-slate-800">
                    <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="px-6 pb-4 border-t border-slate-800">
        {!isLoading && messages.length <= 1 && <PromptStarters onSelect={handlePromptSelect} />}
        <form onSubmit={handleFormSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : `Ask GRIN anything, ${userProfile.name}...`}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={isLoading}
            aria-label="Chat input"
          />
          <button
            type="button"
            onClick={handleToggleListening}
            disabled={isLoading}
            className={`p-2 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              isListening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
            aria-label={isListening ? "Stop listening" : "Start listening with voice"}
          >
            <MicrophoneIcon className="w-6 h-6" />
          </button>
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg p-2 transition-colors duration-200"
            aria-label="Send message"
          >
            <SendIcon className="w-6 h-6" />
          </button>
        </form>
         <p className="text-xs text-slate-500 text-center mt-2 px-4">
            GRIN is an AI assistant and may produce inaccurate information. This is not financial advice.
        </p>
      </div>
    </div>
  );
};

export default ChatWindow;