
import React from 'react';
import { GeminiIcon } from './icons/GeminiIcon';

export const WelcomeScreen: React.FC = () => {
  const examplePrompts = [
    "Explain quantum computing in simple terms",
    "Got any creative ideas for a 10 year old’s birthday?",
    "How do I make an HTTP request in Javascript?",
    "Write a thank you note to my interviewer",
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full text-white bg-gray-800">
      <div className="text-center max-w-md">
        <div className="inline-block p-3 bg-white rounded-full mb-4">
          <GeminiIcon className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-bold mb-6">How can I help you today?</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          {examplePrompts.map((prompt, index) => (
            <div key={index} className="p-4 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
              <p className="font-semibold">{prompt.split('?')[0] || prompt.split(' in ')[0]}</p>
              <p className="text-gray-400">{prompt.split('?')[1] || prompt.split(' in ')[1]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
