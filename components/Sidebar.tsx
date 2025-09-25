
import React from 'react';
import { ChatSession } from '../types';
import { ChatHistory } from './ChatHistory';
import { PlusIcon } from './icons/PlusIcon';
import { UserIcon } from './icons/UserIcon';
import { MoreHorizontalIcon } from './icons/MoreHorizontalIcon';

interface SidebarProps {
  chatSessions: ChatSession[];
  activeChatId: string | null;
  setActiveChatId: (id: string) => void;
  createNewChat: () => void;
  deleteChat: (id: string) => void;
  renameChat: (id: string, newTitle: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chatSessions,
  activeChatId,
  setActiveChatId,
  createNewChat,
  deleteChat,
  renameChat,
  isOpen,
  setIsOpen,
}) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <div
        className={`bg-gray-900 w-64 flex flex-col p-2 transition-transform transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:relative h-full z-40`}
      >
        <button
          onClick={createNewChat}
          className="flex items-center w-full p-2 mb-4 rounded-md text-sm hover:bg-gray-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          New Chat
        </button>
        <div className="flex-1 overflow-y-auto">
          <ChatHistory
            chatSessions={chatSessions}
            activeChatId={activeChatId}
            setActiveChatId={setActiveChatId}
            deleteChat={deleteChat}
            renameChat={renameChat}
          />
        </div>
        <div className="border-t border-gray-700 mt-2 pt-2">
          <div className="flex items-center justify-between p-2 rounded-md hover:bg-gray-700 cursor-pointer">
            <div className="flex items-center">
              <UserIcon className="w-6 h-6 mr-2 bg-blue-500 rounded-full p-0.5" />
              <span className="text-sm font-medium">User</span>
            </div>
            <MoreHorizontalIcon className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>
    </>
  );
};
