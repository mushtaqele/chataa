
import React, { useRef, useEffect } from 'react';
import { ChatSession } from '../types';
import { Message } from './Message';
import { ChatInput } from './ChatInput';
import { WelcomeScreen } from './WelcomeScreen';

interface ChatWindowProps {
  chatSession: ChatSession | undefined;
  onSendMessage: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ chatSession, onSendMessage }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatSession?.messages]);

  if (!chatSession) {
    return <WelcomeScreen />;
  }

  const isLastMessageModelLoading = chatSession.messages.length > 0 && 
                                     chatSession.messages[chatSession.messages.length-1].role === 'model' &&
                                     chatSession.messages[chatSession.messages.length-1].content === '';

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          {chatSession.messages.map((msg, index) => (
            <Message key={index} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="w-full p-4 md:p-6 border-t border-gray-700 bg-gray-800">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSendMessage={onSendMessage} isLoading={isLastMessageModelLoading} />
          <p className="text-xs text-center text-gray-500 mt-2">
            This is a ChatGPT clone using Gemini. Responses may be inaccurate.
          </p>
        </div>
      </div>
    </div>
  );
};
