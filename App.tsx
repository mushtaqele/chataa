
import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
// FIX: Import Message type to resolve type errors.
import { ChatSession, Message } from './types';
import { sendMessageStream, generateTitle } from './services/geminiService';

const App: React.FC = () => {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      const storedChats = localStorage.getItem('chatSessions');
      if (storedChats) {
        const parsedChats: ChatSession[] = JSON.parse(storedChats);
        setChatSessions(parsedChats);
      }
    } catch (error) {
      console.error("Failed to load chats from local storage", error);
    }
  }, []);

  useEffect(() => {
    try {
      if (chatSessions.length > 0) {
        localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
      }
    } catch (error) {
      console.error("Failed to save chats to local storage", error);
    }
  }, [chatSessions]);

  const createNewChat = () => {
    const newChat: ChatSession = {
      id: `chat-${Date.now()}`,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now()
    };
    setChatSessions(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = (chatId: string) => {
    setChatSessions(prev => prev.filter(chat => chat.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(chatSessions.length > 1 ? chatSessions[0].id : null);
    }
  };

  const renameChat = (chatId: string, newTitle: string) => {
    setChatSessions(prev =>
      prev.map(chat =>
        chat.id === chatId ? { ...chat, title: newTitle } : chat
      )
    );
  };

  const handleSendMessage = async (message: string) => {
    if (!activeChatId) return;

    const activeChat = chatSessions.find(c => c.id === activeChatId);
    if (!activeChat) return;

    // FIX: Explicitly type userMessage to ensure correct type for role property.
    const userMessage: Message = { role: 'user', content: message };
    const updatedMessages = [...activeChat.messages, userMessage];

    setChatSessions(prev =>
      prev.map(chat =>
        chat.id === activeChatId ? { ...chat, messages: updatedMessages } : chat
      )
    );

    // Add empty model message placeholder
    setChatSessions(prev =>
      prev.map(chat =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [...chat.messages, { role: 'model', content: '' }]
            }
          : chat
      )
    );

    try {
      const stream = sendMessageStream(updatedMessages);
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setChatSessions(prev =>
          prev.map(chat => {
            if (chat.id === activeChatId) {
              const newMessages = [...chat.messages];
              newMessages[newMessages.length - 1] = {
                role: 'model',
                content: fullResponse
              };
              return { ...chat, messages: newMessages };
            }
            return chat;
          })
        );
      }
      
      // Auto-generate title if it's the first message
      if (activeChat.messages.length === 0) {
        const title = await generateTitle(message, fullResponse);
        renameChat(activeChatId, title);
      }

    } catch (error) {
      console.error('Error streaming response:', error);
      setChatSessions(prev =>
        prev.map(chat => {
          if (chat.id === activeChatId) {
            const newMessages = [...chat.messages];
            newMessages[newMessages.length - 1] = {
              role: 'model',
              content: 'Sorry, I encountered an error. Please try again.'
            };
            return { ...chat, messages: newMessages };
          }
          return chat;
        })
      );
    }
  };

  const activeChat = chatSessions.find(chat => chat.id === activeChatId);

  return (
    <div className="flex h-screen w-screen text-gray-200 bg-gray-800">
      <Sidebar
        chatSessions={chatSessions}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        createNewChat={createNewChat}
        deleteChat={deleteChat}
        renameChat={renameChat}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <div className="flex-1 flex flex-col relative">
         <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="absolute top-2 left-2 z-20 p-2 rounded-md bg-gray-700 hover:bg-gray-600 lg:hidden"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        <ChatWindow
          chatSession={activeChat}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
};

export default App;
