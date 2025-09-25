
import React from 'react';
import { Message as MessageType } from '../types';
import { UserIcon } from './icons/UserIcon';
import { GeminiIcon } from './icons/GeminiIcon';

interface MessageProps {
  message: MessageType;
}

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const renderContent = () => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const code = part.slice(3, -3).trim();
        const language = code.split('\n')[0].toLowerCase();
        const codeContent = code.substring(code.indexOf('\n') + 1);
        return (
          <div key={index} className="bg-gray-900 rounded-md my-2">
            <div className="flex justify-between items-center px-4 py-2 bg-gray-800 rounded-t-md">
              <span className="text-xs text-gray-400">{language}</span>
              <button
                onClick={() => navigator.clipboard.writeText(codeContent)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Copy code
              </button>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className={`language-${language}`}>{codeContent}</code>
            </pre>
          </div>
        );
      }
      
      const lines = part.split('\n').map((line, lineIndex) => {
        let processedLine = line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          // Basic list item support
          .replace(/^\s*[\*\-]\s(.*)/g, '<li class="ml-4 list-disc">$1</li>');

        return <span key={lineIndex} dangerouslySetInnerHTML={{ __html: processedLine + '<br/>' }} />;
      });

      return <div key={index}>{lines}</div>;
    });
  };

  return <div className="prose prose-invert max-w-none text-white">{renderContent()}</div>;
};

export const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isLoading = message.role === 'model' && message.content === '';

  return (
    <div className={`py-6 px-4 md:px-0 ${!isUser && 'bg-gray-700/50'}`}>
      <div className="max-w-3xl mx-auto flex items-start space-x-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gray-600">
          {isUser ? <UserIcon className="w-6 h-6" /> : <GeminiIcon className="w-6 h-6" />}
        </div>
        <div className="flex-1 overflow-x-auto">
          {isLoading ? (
            <div className="animate-pulse flex space-x-2">
              <div className="h-3 w-3 bg-gray-500 rounded-full"></div>
              <div className="h-3 w-3 bg-gray-500 rounded-full"></div>
              <div className="h-3 w-3 bg-gray-500 rounded-full"></div>
            </div>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>
      </div>
    </div>
  );
};
