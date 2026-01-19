
import React, { useRef, useEffect } from 'react';
import { Chat, Message, Attachment, ThemeSettings } from '../types';
import { MessageBubble } from './MessageBubble';
import { InputArea } from './InputArea';
import { Menu } from 'lucide-react';

interface ChatWindowProps {
  chat: Chat;
  onSendMessage: (text: string, attachments?: Attachment[]) => void;
  onToggleSidebar: () => void;
  theme: ThemeSettings;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onSendMessage, onToggleSidebar, theme }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDark = theme.mode === 'dark';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.messages]);

  return (
    <div className={`flex flex-col h-full relative transition-colors duration-300 ${isDark ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
      {/* Background Pattern */}
      <div className={`absolute inset-0 opacity-[0.03] pointer-events-none ${isDark ? 'invert-0' : 'invert'}`} 
           style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* Header */}
      <header className={`h-16 flex items-center justify-between px-4 sm:px-6 border-b z-10 shrink-0 backdrop-blur-md transition-colors duration-300 ${isDark ? 'bg-[#0f172a]/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={onToggleSidebar}
            className={`md:hidden p-2 rounded-lg transition-all ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-3">
            <div 
              style={{ background: `linear-gradient(to top right, ${theme.accentColor}, #4ade80)` }}
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-lg ring-2 ring-blue-500/10"
            >
              {chat.title[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className={`font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{chat.title}</h2>
              <p className="text-xs text-green-500 flex items-center gap-1 font-medium">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                онлайн
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center">
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        {chat.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-700">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-800/50' : 'bg-white shadow-md'}`}>
              <span className="text-4xl">👋</span>
            </div>
            <div className="text-center max-w-xs">
              <h3 className={`text-lg font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Сообщений пока нет</h3>
              <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Напишите что-нибудь, чтобы начать диалог с Гришкой.</p>
            </div>
          </div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble key={message.id} message={message} theme={theme} />
          ))
        )}
      </div>

      {/* Input */}
      <div className={`p-4 sm:p-6 bg-gradient-to-t via-transparent to-transparent ${isDark ? 'from-[#0f172a]' : 'from-slate-50'}`}>
        <InputArea onSendMessage={onSendMessage} theme={theme} />
      </div>
    </div>
  );
};
