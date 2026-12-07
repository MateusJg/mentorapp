import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Loader2,
  Bot,
  User,
  HelpCircle,
  Code2,
  Zap,
} from 'lucide-react';
import { TutorProfile, ChatMessage } from '../types';

interface TutorChatProps {
  tutor: TutorProfile;
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
  onPlaySpeech: (messageId: string, text: string) => void;
  playingMessageId: string | null;
  loadingSpeechId: string | null;
  onClose?: () => void;
}

export const TutorChat: React.FC<TutorChatProps> = ({
  tutor,
  messages,
  onSendMessage,
  isLoading,
  onPlaySpeech,
  playingMessageId,
  loadingSpeechId,
  onClose,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const msg = inputText.trim();
    setInputText('');
    onSendMessage(msg);
  };

  const quickPrompts = [
    '¿Cómo puedo arrancar el hito actual?',
    'Explícame este concepto con una analogía',
    '¿Qué casos borde debería considerar?',
    '¿Cómo optimizo la complejidad de mi código?',
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900/60 overflow-hidden">
      
      {/* Professor Profile Card Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img
              src={tutor.avatar}
              alt={tutor.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-700 shadow-sm"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950"></span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-white">{tutor.name}</h2>
              <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${tutor.color.badge}`}>
                Tutor
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-[190px]">
              {tutor.role}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-slate-400 block font-mono">Voz: {tutor.voice}</span>
            <span className="text-[10px] text-emerald-400 font-medium">● Activo</span>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Ocultar panel del tutor"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3.5">
        
        {/* Tutor Bio Introduction Bubble */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1.5">
          <div className="flex items-center gap-1.5 text-indigo-400 font-semibold text-[11px]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tutoría Personalizada con {tutor.name}</span>
          </div>
          <p className="text-[11px] text-slate-400 italic">
            "{tutor.quote}"
          </p>
          <p className="text-[11px] text-slate-400">
            Pregúntame cualquier duda sobre el proyecto, conceptos teóricos, optimizaciones o cómo resolver un bug.
          </p>
        </div>

        {/* Message Thread */}
        {messages.map((msg) => {
          const isTutor = msg.role === 'tutor' || msg.role === 'assistant';
          const isPlayingThis = playingMessageId === msg.id;
          const isLoadingAudio = loadingSpeechId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isTutor ? 'items-start' : 'items-end'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isTutor
                    ? 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-tl-sm'
                    : 'bg-indigo-600 text-white rounded-tr-sm'
                }`}
              >
                {/* Tutor Header with Audio Player */}
                {isTutor && (
                  <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-slate-700/50">
                    <span className="text-[11px] font-bold text-indigo-300 flex items-center gap-1">
                      {tutor.name}
                    </span>
                    <button
                      onClick={() => onPlaySpeech(msg.id, msg.content)}
                      disabled={isLoadingAudio}
                      className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded transition-all cursor-pointer ${
                        isPlayingThis
                          ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50 animate-pulse'
                          : 'bg-slate-900/60 hover:bg-slate-900 text-slate-300 border border-slate-700/50'
                      }`}
                      title="Escuchar audio del profesor con Gemini TTS"
                    >
                      {isLoadingAudio ? (
                        <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                      ) : isPlayingThis ? (
                        <Volume2 className="w-3 h-3 text-indigo-400" />
                      ) : (
                        <Volume2 className="w-3 h-3 text-slate-400" />
                      )}
                      <span>{isPlayingThis ? 'Pausar' : 'Escuchar'}</span>
                    </button>
                  </div>
                )}

                {/* Formatted Message Content */}
                <div className="space-y-2 whitespace-pre-wrap font-sans text-xs">
                  {msg.content}
                </div>

                <div
                  className={`text-[9px] mt-1 text-right ${
                    isTutor ? 'text-slate-400' : 'text-indigo-200'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 max-w-[80%] text-slate-400 text-xs animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>{tutor.name} está analizando tu código y formulando la respuesta...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="p-2 border-t border-slate-800 bg-slate-900/40 overflow-x-auto flex gap-1.5 no-scrollbar">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => onSendMessage(prompt)}
            disabled={isLoading}
            className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700/60 hover:border-indigo-500/40 transition-colors cursor-pointer disabled:opacity-40"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleSubmit} className="p-2.5 border-t border-slate-800 bg-slate-900/90 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Consulta a ${tutor.name}...`}
          disabled={isLoading}
          className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer shadow-sm shadow-indigo-600/30"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>

    </div>
  );
};
