import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ChatMessage, GroundingSource, UserProfile } from '../types';
import { streamGrinResponse } from '../services/geminiService';
import Message from './Message';
import { SendIcon } from './IconComponents';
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
  const chatEndRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = useCallback(async (e?: React.FormEvent, prompt?: string) => {
    if (e) e.preventDefault();
    const currentInput = prompt || input;
    if (!currentInput.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: currentInput.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    setMessages(prev => [...prev, { role: 'model', text: '' }]);

    try {
      const stream = await streamGrinResponse(currentInput.trim(), userProfile);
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
  }, [input, isLoading, userProfile]);

  const handlePromptSelect = (prompt: string) => {
    setInput(prompt);
    // Use a timeout to allow the input state to update before submitting
    setTimeout(() => {
        handleSubmit(undefined, prompt);
    }, 0);
  };


  return (
    <div className="flex flex-col h-full bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-700/60 shadow-2xl">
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
        {!isLoading && messages.length <= 2 && <PromptStarters onSelect={handlePromptSelect} />}
        <form onSubmit={handleSubmit} className="flex items-center space-x-4" ref={formRef}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask GRIN anything, ${userProfile.name}...`}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={isLoading}
            aria-label="Chat input"
          />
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