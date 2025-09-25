
import React, { useState, useRef, useEffect } from 'react';
import { ChatSession } from '../types';
import { MessageSquareIcon } from './icons/MessageSquareIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ChatHistoryProps {
  chatSessions: ChatSession[];
  activeChatId: string | null;
  setActiveChatId: (id: string) => void;
  deleteChat: (id: string) => void;
  renameChat: (id: string, newTitle: string) => void;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({
  chatSessions,
  activeChatId,
  setActiveChatId,
  deleteChat,
  renameChat,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const handleRenameStart = (chat: ChatSession) => {
    setEditingId(chat.id);
    setTempTitle(chat.title);
  };

  const handleRenameConfirm = (e: React.FormEvent, chatId: string) => {
    e.preventDefault();
    if (tempTitle.trim()) {
      renameChat(chatId, tempTitle.trim());
    }
    setEditingId(null);
  };

  const sortedSessions = [...chatSessions].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <nav className="flex flex-col space-y-1">
      {sortedSessions.map((chat) => (
        <div
          key={chat.id}
          className={`group flex items-center justify-between p-2 rounded-md cursor-pointer text-sm ${
            activeChatId === chat.id ? 'bg-gray-700' : 'hover:bg-gray-800'
          }`}
          onClick={() => editingId !== chat.id && setActiveChatId(chat.id)}
        >
          {editingId === chat.id ? (
            <form
              className="flex-1"
              onSubmit={(e) => handleRenameConfirm(e, chat.id)}
            >
              <input
                ref={inputRef}
                type="text"
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                onBlur={(e) => handleRenameConfirm(e, chat.id)}
                className="w-full bg-transparent border-b border-gray-500 focus:outline-none focus:border-blue-400"
              />
            </form>
          ) : (
            <>
              <MessageSquareIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="truncate flex-1">{chat.title}</span>
              <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRenameStart(chat);
                  }}
                  className="p-1 hover:text-white"
                >
                  <EditIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(chat.id);
                  }}
                  className="p-1 hover:text-white"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </nav>
  );
};
