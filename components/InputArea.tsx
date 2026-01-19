
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X, Mic, Square, Music } from 'lucide-react';
import { Attachment, ThemeSettings } from '../types';

interface InputAreaProps {
  onSendMessage: (text: string, attachments?: Attachment[]) => void;
  theme: ThemeSettings;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, theme }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const isDark = theme.mode === 'dark';

  const handleSend = () => {
    if (text.trim() || attachments.length > 0) {
      onSendMessage(text, attachments.length > 0 ? attachments : undefined);
      setText('');
      setAttachments([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAttachments(prev => [...prev, {
          data: base64,
          mimeType: file.type,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setAttachments(prev => [...prev, {
            data: base64,
            mimeType: 'audio/webm',
            name: 'Voice message'
          }]);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Для записи аудио нужен доступ к микрофону.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3 animate-in slide-in-from-bottom-2 duration-200 px-2">
          {attachments.map((att, i) => (
            <div key={i} className="relative group">
              {att.mimeType.startsWith('image/') ? (
                <img src={att.data} className="w-20 h-20 object-cover rounded-xl border border-slate-700 shadow-lg" alt="preview" />
              ) : (
                <div className="w-20 h-20 flex flex-col items-center justify-center bg-blue-500/20 rounded-xl border border-blue-500/30 text-blue-400">
                  <Mic className="w-8 h-8" />
                  <span className="text-[10px] mt-1 font-bold">AUDIO</span>
                </div>
              )}
              <button 
                onClick={() => removeAttachment(i)}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:scale-110 transition-transform"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className={`relative flex items-end gap-2 p-2 sm:p-3 rounded-[28px] shadow-2xl transition-all border focus-within:ring-2 focus-within:ring-offset-0 ${isDark ? 'bg-slate-800/80 border-slate-700/50 text-white focus-within:ring-blue-500/30' : 'bg-white border-slate-200 text-slate-900 focus-within:ring-slate-200'}`}>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*,audio/*" 
          multiple
          onChange={handleFileChange} 
        />
        
        {!isRecording && (
          <button 
            onClick={() => fileInputRef.current?.click()}
            title="Прикрепить фото или аудио"
            className={`p-2.5 rounded-full transition-all shrink-0 ${isDark ? 'text-slate-400 hover:text-blue-400 hover:bg-slate-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
          >
            <Paperclip className="w-6 h-6" />
          </button>
        )}

        {isRecording ? (
          <div className="flex-1 flex items-center px-4 py-2 gap-4 animate-pulse">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_red]"></div>
            <span className="font-mono font-bold text-red-500">{formatTime(recordingTime)}</span>
            <span className="text-sm font-medium opacity-70">Запись голосового...</span>
          </div>
        ) : (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Напишите сообщение..."
            rows={1}
            className="flex-1 bg-transparent border-none focus:ring-0 placeholder-slate-500 py-2.5 resize-none max-h-48 overflow-y-auto outline-none font-medium"
            style={{ height: 'auto', minHeight: '44px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${target.scrollHeight}px`;
            }}
          />
        )}

        <div className="flex items-center gap-1 shrink-0">
          {!text.trim() && attachments.length === 0 ? (
            <button 
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-2.5 rounded-full transition-all shadow-lg text-white ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'}`}
            >
              {isRecording ? <Square className="w-6 h-6 fill-current" /> : <Mic className="w-6 h-6" />}
            </button>
          ) : (
            <button 
              onClick={handleSend}
              style={{ backgroundColor: theme.accentColor }}
              className="p-2.5 rounded-full transition-all shrink-0 shadow-lg text-white hover:brightness-110 hover:scale-105 active:scale-95"
            >
              <Send className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
