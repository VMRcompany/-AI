
import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { SettingsModal } from './components/SettingsModal';
import { Chat, Message, MessageRole, Attachment, ThemeSettings } from './types';
import { streamChat, generateChatTitle } from './geminiService';
import { Menu } from 'lucide-react';

const STORAGE_KEY = 'grishka_ai_chats_v3';
const THEME_KEY = 'grishka_ai_theme_v3';

const App: React.FC = () => {
  // Загрузка темы с дефолтными значениями
  const [theme, setTheme] = useState<ThemeSettings>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) {
        return {
          mode: 'light',
          accentColor: '#0284c7',
          temperature: 1,
          useTts: false,
          isCompact: false,
          largeFont: false,
          ...JSON.parse(saved)
        };
      }
    } catch (e) {
      console.error("Failed to load theme", e);
    }
    return { mode: 'light', accentColor: '#0284c7', temperature: 1, useTts: false, isCompact: false, largeFont: false };
  });

  // Загрузка чатов
  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load chats", e);
    }
    return [{
      id: 'default',
      title: 'Гришка AI',
      updatedAt: Date.now(),
      messages: [
        {
          id: 'welcome',
          role: MessageRole.MODEL,
          text: 'Привет! Я твой помощник Гришка. Я умею программировать, анализировать фото и слушать твои голосовые. Как я могу помочь?',
          timestamp: Date.now()
        }
      ]
    }];
  });

  const [activeChatId, setActiveChatId] = useState<string>(chats[0]?.id || 'default');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Синхронизация чатов с хранилищем
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  // Применение темы и синхронизация
  useEffect(() => {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    document.documentElement.style.setProperty('--accent-color', theme.accentColor);
    
    if (theme.mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const updateSettings = (newSettings: ThemeSettings) => {
    setTheme(newSettings);
  };

  const handleClearAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const newId = Date.now().toString();
    const defaultChat: Chat = {
      id: newId,
      title: 'Гришка AI',
      updatedAt: Date.now(),
      messages: [
        {
          id: 'msg-' + Date.now(),
          role: MessageRole.MODEL,
          text: 'История успешно очищена! Начнем с чистого листа.',
          timestamp: Date.now()
        }
      ]
    };
    setChats([defaultChat]);
    setActiveChatId(newId);
  }, []);

  const handleSendMessage = async (text: string, attachments?: Attachment[]) => {
    const activeChat = chats.find(c => c.id === activeChatId) || chats[0];
    const userMessage: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text,
      timestamp: Date.now(),
      attachments
    };

    const isFirstMessage = activeChat.messages.length === 0 || (activeChat.messages.length === 1 && activeChat.messages[0].id.startsWith('welcome'));

    setChats(prev => prev.map(chat => {
      if (chat.id === activeChatId) {
        return {
          ...chat,
          messages: [...chat.messages, userMessage],
          lastMessage: text || (attachments?.length ? "Вложение" : ""),
          updatedAt: Date.now()
        };
      }
      return chat;
    }));

    const botMessageId = (Date.now() + 1).toString();
    const botPlaceholder: Message = {
      id: botMessageId,
      role: MessageRole.MODEL,
      text: '',
      timestamp: Date.now(),
      isStreaming: true
    };

    setChats(prev => prev.map(chat => {
      if (chat.id === activeChatId) {
        return { ...chat, messages: [...chat.messages, botPlaceholder] };
      }
      return chat;
    }));

    try {
      let fullResponse = '';
      const stream = streamChat([...activeChat.messages, userMessage], theme.temperature);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setChats(prev => prev.map(chat => {
          if (chat.id === activeChatId) {
            return {
              ...chat,
              messages: chat.messages.map(m => 
                m.id === botMessageId ? { ...m, text: fullResponse } : m
              )
            };
          }
          return chat;
        }));
      }

      setChats(prev => prev.map(chat => {
        if (chat.id === activeChatId) {
          return {
            ...chat,
            messages: chat.messages.map(m => 
              m.id === botMessageId ? { ...m, isStreaming: false } : m
            )
          };
        }
        return chat;
      }));

      if (isFirstMessage) {
        const newTitle = await generateChatTitle(text || "Новое вложение");
        setChats(prev => prev.map(chat => {
          if (chat.id === activeChatId) return { ...chat, title: newTitle };
          return chat;
        }));
      }

    } catch (error) {
      console.error("Chat Error:", error);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];

  return (
    <div className={`flex h-screen w-full overflow-hidden transition-all duration-300 ${theme.mode === 'dark' ? 'bg-[#0f172a] text-[#f8fafc]' : 'bg-slate-50 text-slate-900'}`}>
      {!isSidebarOpen && (
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className={`md:hidden absolute top-4 left-4 z-50 p-2 rounded-full shadow-lg ${theme.mode === 'dark' ? 'bg-[#1e293b]' : 'bg-white border border-slate-200 text-slate-600'}`}
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative z-40 transition-transform duration-300 w-80 h-full border-r ${theme.mode === 'dark' ? 'border-slate-800 bg-[#0f172a]' : 'border-slate-200 bg-white'}`}>
        <Sidebar 
          chats={chats} 
          activeChatId={activeChatId} 
          onSelectChat={setActiveChatId}
          onNewChat={() => {
            const newChat: Chat = { id: Date.now().toString(), title: 'Новый чат', updatedAt: Date.now(), messages: [] };
            setChats([newChat, ...chats]);
            setActiveChatId(newChat.id);
          }}
          onDeleteChat={(id) => {
            const filtered = chats.filter(c => c.id !== id);
            if (filtered.length === 0) {
              handleClearAll();
            } else {
              setChats(filtered);
              if (activeChatId === id) setActiveChatId(filtered[0].id);
            }
          }}
          onCloseSidebar={() => setIsSidebarOpen(false)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          theme={theme}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow 
          chat={activeChat} 
          onSendMessage={handleSendMessage} 
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          theme={theme}
        />
      </div>

      {isSettingsOpen && (
        <SettingsModal 
          settings={theme} 
          onUpdate={updateSettings} 
          onClose={() => setIsSettingsOpen(false)} 
          onClearAll={handleClearAll}
        />
      )}

      <style>{`
        :root { --accent-color: ${theme.accentColor}; }
        .bg-accent { background-color: var(--accent-color); }
        .text-accent { color: var(--accent-color); }
      `}</style>
    </div>
  );
};

export default App;
