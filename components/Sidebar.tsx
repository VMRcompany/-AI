
import React from 'react';
import { Chat, ThemeSettings } from '../types';
import { Plus, MessageSquare, Trash2, X, Settings } from 'lucide-react';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onCloseSidebar: () => void;
  onOpenSettings: () => void;
  theme: ThemeSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onNewChat, 
  onDeleteChat,
  onCloseSidebar,
  onOpenSettings,
  theme
}) => {
  const isDark = theme.mode === 'dark';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className={`p-4 flex items-center justify-between border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span className="text-accent">Гришка</span> AI
        </h1>
        <button 
          onClick={onCloseSidebar}
          className={`md:hidden p-1 rounded ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4">
        <button 
          onClick={onNewChat}
          style={{ backgroundColor: theme.accentColor }}
          className="w-full flex items-center justify-center gap-2 text-white py-2.5 px-4 rounded-xl transition-all font-medium shadow-lg hover:brightness-110 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Новый чат
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1 pb-4">
        {chats.map(chat => {
          const isActive = chat.id === activeChatId;
          const lastMsg = chat.messages[chat.messages.length - 1];
          
          return (
            <div 
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`
                group relative p-3 rounded-xl cursor-pointer transition-all duration-200 flex items-start gap-3
                ${isActive 
                  ? (isDark ? 'bg-slate-800 ring-1 ring-slate-700' : 'bg-slate-100 ring-1 ring-slate-200') 
                  : (isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50')}
              `}
            >
              <div className={`
                p-2.5 rounded-xl flex-shrink-0 transition-colors
                ${isActive ? 'text-white' : (isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-500')}
              `}
              style={isActive ? { backgroundColor: theme.accentColor } : {}}
              >
                <MessageSquare className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className={`font-semibold truncate ${isActive ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-slate-300' : 'text-slate-700')}`}>
                    {chat.title}
                  </h3>
                  <span className={`text-[10px] whitespace-nowrap ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className={`text-sm truncate ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {lastMsg ? lastMsg.text : 'Нет сообщений'}
                </p>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(chat.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      <div className={`p-4 border-t flex flex-col gap-2 ${isDark ? 'border-slate-800 bg-[#0f172a]/80' : 'border-slate-100 bg-white'}`}>
        <button 
          onClick={onOpenSettings}
          className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Настройки</span>
        </button>
        
        <div className="flex items-center gap-3 p-2">
          <div 
            style={{ background: `linear-gradient(135deg, ${theme.accentColor}, #a855f7)` }}
            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-lg shadow-md"
          >
            Г
          </div>
          <div>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Гришка AI</p>
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>v3.0 Flash Preview</p>
          </div>
        </div>
      </div>
    </div>
  );
};
