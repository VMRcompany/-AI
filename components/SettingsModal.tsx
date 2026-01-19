
import React, { useState } from 'react';
import { X, Moon, Sun, Check, Trash2, Zap, Sliders, Type, Eye, AlertTriangle } from 'lucide-react';
import { ThemeSettings } from '../types';

interface SettingsModalProps {
  settings: ThemeSettings;
  onUpdate: (settings: ThemeSettings) => void;
  onClose: () => void;
  onClearAll: () => void;
}

const ACCENT_PRESETS = [
  '#0284c7', // Blue
  '#10b981', // Green
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#f97316', // Orange
  '#ef4444', // Red
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onUpdate, onClose, onClearAll }) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const isDark = settings.mode === 'dark';

  const handleToggleCompact = () => {
    onUpdate({ ...settings, isCompact: !settings.isCompact });
  };

  const handleToggleLargeFont = () => {
    onUpdate({ ...settings, largeFont: !settings.largeFont });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <div className={`relative w-full max-w-lg p-6 sm:p-8 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh] ${isDark ? 'bg-slate-900 border border-slate-800 text-white' : 'bg-white text-slate-900'}`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <Sliders className="w-6 h-6 text-accent" />
             <h2 className="text-2xl font-bold tracking-tight">Настройки Гришки</h2>
          </div>
          <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8">
          {/* Theme Selection */}
          <section>
            <h3 className={`text-xs font-bold mb-4 uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Интерфейс</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button 
                onClick={() => onUpdate({ ...settings, mode: 'light' })}
                className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${settings.mode === 'light' ? 'border-accent bg-accent/5 text-accent shadow-inner' : 'border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                <Sun className="w-5 h-5" />
                <span className="font-bold">Светлая</span>
              </button>
              <button 
                onClick={() => onUpdate({ ...settings, mode: 'dark' })}
                className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${settings.mode === 'dark' ? 'border-accent bg-accent/5 text-accent shadow-inner' : 'border-transparent bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
              >
                <Moon className="w-5 h-5" />
                <span className="font-bold">Тёмная</span>
              </button>
            </div>
            
            <div className="flex flex-wrap gap-3 mb-6">
              {ACCENT_PRESETS.map((color) => (
                <button
                  key={color}
                  onClick={() => onUpdate({ ...settings, accentColor: color })}
                  className="relative w-10 h-10 rounded-full transition-all hover:scale-110 active:scale-95 shadow-lg flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: color }}
                >
                  {settings.accentColor === color && (
                    <Check className="w-6 h-6 text-white drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Useful Functions */}
          <section className="space-y-4">
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Дополнительно</h3>
            
            <div 
              onClick={handleToggleCompact}
              className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-slate-50 hover:bg-slate-100'}`}
            >
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm font-bold">Компактный вид</p>
                  <p className="text-[10px] opacity-60">Уменьшает отступы сообщений</p>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${settings.isCompact ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.isCompact ? 'left-6' : 'left-1'}`} />
              </div>
            </div>

            <div 
              onClick={handleToggleLargeFont}
              className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-slate-50 hover:bg-slate-100'}`}
            >
              <div className="flex items-center gap-3">
                <Type className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="text-sm font-bold">Укрупнить шрифт</p>
                  <p className="text-[10px] opacity-60">Для лучшей читаемости</p>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${settings.largeFont ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.largeFont ? 'left-6' : 'left-1'}`} />
              </div>
            </div>
          </section>

          {/* AI Settings */}
          <section className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 space-y-6">
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Интеллект</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-bold">Креативность: {Math.round(settings.temperature * 100)}%</span>
                </div>
                <span className="text-[10px] opacity-50 font-mono">{(settings.temperature).toFixed(1)}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="2" 
                step="0.1" 
                value={settings.temperature} 
                onChange={(e) => onUpdate({ ...settings, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500 dark:bg-slate-700"
              />
            </div>
          </section>

          {/* Danger Zone - Improved Confirm Logic */}
          <section className="space-y-3">
             <h3 className="text-xs font-bold uppercase tracking-widest text-red-500/80">Опасная зона</h3>
             {!confirmClear ? (
               <button 
                  onClick={() => setConfirmClear(true)}
                  className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-red-500/20 text-red-500 font-bold hover:bg-red-500/10 transition-all active:scale-95"
                >
                  <Trash2 className="w-5 h-5" />
                  Очистить всю историю
               </button>
             ) : (
               <div className="animate-in slide-in-from-top-2 duration-200">
                 <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl mb-2 text-center">
                    <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-sm font-bold text-red-500 mb-4">Вы точно хотите очистить все чаты и историю?</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          onClearAll();
                          onClose();
                        }}
                        className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-500/20 active:scale-95"
                      >
                        Да, удалить
                      </button>
                      <button 
                        onClick={() => setConfirmClear(false)}
                        className={`flex-1 py-2.5 rounded-xl font-bold border transition-all active:scale-95 ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                      >
                        Отмена
                      </button>
                    </div>
                 </div>
               </div>
             )}
          </section>
        </div>

        <div className="mt-8">
          <button 
            onClick={onClose}
            style={{ backgroundColor: settings.accentColor }}
            className="w-full py-4 rounded-2xl text-white font-black text-lg shadow-xl hover:brightness-110 transition-all active:scale-95"
          >
            ГОТОВО
          </button>
        </div>
      </div>
    </div>
  );
};
