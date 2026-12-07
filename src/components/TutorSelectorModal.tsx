import React, { useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Check,
  Award,
  Sparkles,
  BookOpen,
  Layers,
  Loader2,
  Terminal,
} from 'lucide-react';
import { TutorProfile } from '../types';

interface TutorSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutors: TutorProfile[];
  currentTutor: TutorProfile;
  onSelectTutor: (tutor: TutorProfile) => void;
}

export const TutorSelectorModal: React.FC<TutorSelectorModalProps> = ({
  isOpen,
  onClose,
  tutors,
  currentTutor,
  onSelectTutor,
}) => {
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  if (!isOpen) return null;

  const playTutorVoice = async (tutor: TutorProfile) => {
    // If currently playing, stop it
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }

    if (playingVoiceId === tutor.id) {
      setPlayingVoiceId(null);
      return;
    }

    try {
      setLoadingAudioId(tutor.id);
      const greeting = `¡Hola! Soy ${tutor.name}, especialista en ${tutor.role}. Mi metodología se basa en proyectos reales y buenas prácticas de producción. ¡Vamos a programar juntos!`;

      const res = await fetch('/api/tutors/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: greeting,
          voice: tutor.voice,
          tutorName: tutor.name,
        }),
      });

      const data = await res.json();
      if (data.success && data.audioData) {
        const audio = new Audio(data.audioData);
        audio.onended = () => {
          setPlayingVoiceId(null);
          setAudioElement(null);
        };
        audio.play();
        setAudioElement(audio);
        setPlayingVoiceId(tutor.id);
      }
    } catch (err) {
      console.error('Error playing voice:', err);
    } finally {
      setLoadingAudioId(null);
    }
  };

  const handleClose = () => {
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }
    setPlayingVoiceId(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">
                Elige a tu Profesor/a Personal
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cada mentor tiene una pedagogía, especialidad técnica y estilo de retroalimentación único en proyectos reales.
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content - Grid of Tutors */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {tutors.map((tutor) => {
            const isSelected = tutor.id === currentTutor.id;
            const isPlayingVoice = playingVoiceId === tutor.id;
            const isLoadingVoice = loadingAudioId === tutor.id;

            return (
              <div
                key={tutor.id}
                className={`flex flex-col justify-between p-4 rounded-xl border transition-all ${
                  isSelected
                    ? `${tutor.color.border} bg-slate-800/80 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/30`
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div>
                  {/* Top info & avatar */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={tutor.avatar}
                          alt={tutor.name}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-700 shadow-md"
                        />
                        {isSelected && (
                          <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                          {tutor.name}
                        </h3>
                        <p className={`text-xs font-semibold ${tutor.color.primary}`}>
                          {tutor.role}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {tutor.title}
                        </p>
                      </div>
                    </div>

                    {/* Audio Preview Button */}
                    <button
                      onClick={() => playTutorVoice(tutor)}
                      disabled={isLoadingVoice}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        isPlayingVoice
                          ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/50 animate-pulse'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                      }`}
                      title="Escuchar saludo del profesor"
                    >
                      {isLoadingVoice ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isPlayingVoice ? (
                        <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>{isPlayingVoice ? 'Pausar' : 'Voz'}</span>
                    </button>
                  </div>

                  {/* Philosophy Quote */}
                  <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300 italic">
                    "{tutor.quote}"
                  </div>

                  {/* Methodology & Bio */}
                  <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                    {tutor.bio}
                  </p>

                  {/* Languages taught */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-medium">Lenguajes:</span>
                    {tutor.languages.map((lang) => (
                      <span
                        key={lang}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-indigo-300 border border-slate-700/60"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>

                  {/* Specialties */}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {tutor.specialties.map((spec) => (
                      <span
                        key={spec}
                        className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-slate-800/40 text-slate-400 border border-slate-800"
                      >
                        • {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Voz: <strong className="text-slate-300 font-mono">{tutor.voice}</strong>
                  </span>
                  <button
                    onClick={() => {
                      onSelectTutor(tutor);
                      handleClose();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    {isSelected ? '✓ Seleccionado' : 'Elegir como mi Tutor'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/60 flex justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
