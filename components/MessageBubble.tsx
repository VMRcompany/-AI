
import React, { useState } from 'react';
import { Message, MessageRole, ThemeSettings } from '../types';
import { Copy, Check, Mic, Share2, RotateCcw } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  theme: ThemeSettings;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, theme }) => {
  const isModel = message.role === MessageRole.MODEL;
  const isDark = theme.mode === 'dark';
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
        const lang = match ? match[1] || 'code' : 'code';
        const code = match ? match[2] : part.slice(3, -3);
        
        return (
          <div key={index} className="my-3 rounded-xl overflow-hidden border border-slate-700/50 bg-[#0d1117] shadow-xl">
            <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-slate-700/50">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">{lang}</span>
              <button 
                onClick={() => copyToClipboard(code)}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'ОК' : 'Копировать'}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-[13px] font-mono leading-relaxed text-slate-300 scrollbar-thin scrollbar-thumb-slate-700">
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className={`flex ${isModel ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-2 duration-300 group ${theme.isCompact ? 'px-0' : 'px-2'}`}>
      <div 
        style={!isModel ? { backgroundColor: theme.accentColor } : {}}
        className={`
          relative max-w-[95%] sm:max-w-[85%] shadow-sm transition-all
          ${theme.isCompact ? 'px-3 py-2 rounded-xl' : 'px-4 py-3 rounded-2xl'}
          ${isModel 
            ? (isDark 
                ? 'bg-[#1e293b] text-slate-200 border border-slate-700/50 rounded-tl-none' 
                : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-md')
            : 'text-white rounded-tr-none'}
        `}
      >
        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mb-2 space-y-2 overflow-hidden rounded-lg">
            {message.attachments.map((att, idx) => {
              if (att.mimeType.startsWith('image/')) {
                return (
                  <div key={idx} className="relative group cursor-pointer">
                    <img 
                      src={att.data} 
                      alt="Вложение" 
                      className="max-w-full rounded-lg border border-black/5 hover:brightness-105 transition-all duration-300 shadow-sm"
                      loading="lazy"
                    />
                  </div>
                );
              } else if (att.mimeType.startsWith('audio/')) {
                return (
                  <div key={idx} className={`p-3 rounded-xl flex items-center gap-3 ${isModel ? 'bg-slate-800' : 'bg-white/20'}`}>
                    <div className="p-2 rounded-full bg-blue-500/20 text-blue-400">
                      <Mic className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate opacity-80">Голосовое</p>
                      <audio src={att.data} controls className="h-8 w-full mt-1 filter brightness-110" />
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        )}

        {/* Text content */}
        <div className={`leading-relaxed whitespace-pre-wrap break-words font-medium ${theme.largeFont ? 'text-[17px]' : 'text-[15px]'}`}>
          {renderContent(message.text)}
          {message.isStreaming && (
            <span className={`inline-block w-1.5 h-4 ml-1 animate-pulse align-middle ${isModel ? 'bg-blue-400' : 'bg-white'}`} />
          )}
        </div>

        {/* Bottom Actions Row - ChatGPT Style */}
        <div className={`
          flex items-center justify-between mt-3 pt-2 border-t border-white/5
          ${isModel ? 'text-slate-500' : 'text-white/50'}
        `}>
           <div className="text-[10px] font-bold opacity-60">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          
          {isModel && !message.isStreaming && (
            <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => copyToClipboard(message.text)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${isDark ? 'hover:bg-slate-700 hover:text-white' : 'hover:bg-slate-100 hover:text-slate-900'}`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'ГОТОВО' : 'КОПИРОВАТЬ'}
              </button>
              <button className={`p-1.5 rounded-lg transition-all ${isDark ? 'hover:bg-slate-700 hover:text-white' : 'hover:bg-slate-100 hover:text-slate-900'}`} title="Поделиться">
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Tail Decorations */}
        <div className={`
          absolute top-0 w-4 h-4
          ${isModel 
            ? `-left-2 rounded-tr-full ${isDark ? 'bg-[#1e293b] border-l border-t border-slate-700/50' : 'bg-white border-l border-t border-slate-200'}` 
            : '-right-2 rounded-tl-full'}
        `} 
        style={!isModel ? { backgroundColor: theme.accentColor, zIndex: -1 } : { zIndex: -1 }} 
        />
      </div>
    </div>
  );
};
