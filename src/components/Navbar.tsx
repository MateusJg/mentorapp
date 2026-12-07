import React from 'react';
import {
  Code2,
  Sparkles,
  Award,
  Layers,
  Brain,
  Plus,
  Users,
  MessageSquare,
} from 'lucide-react';
import { TutorProfile, SkillLevel, SupportedLanguage } from '../types';

interface NavbarProps {
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  currentLevel: SkillLevel;
  onLevelChange: (level: SkillLevel) => void;
  currentTutor: TutorProfile;
  onOpenTutorModal: () => void;
  onOpenNewProjectModal: () => void;
  completedMilestonesCount: number;
  totalMilestonesCount: number;
  isTutorChatOpen?: boolean;
  onToggleTutorChat?: () => void;
}

const LANGUAGES: SupportedLanguage[] = [
  'HTML',
  'CSS',
  'JavaScript',
  'TypeScript',
  'Python',
  'SQL',
];

const LEVELS: SkillLevel[] = ['Básico', 'Intermedio', 'Avanzado'];

export const Navbar: React.FC<NavbarProps> = ({
  currentLanguage,
  onLanguageChange,
  currentLevel,
  onLevelChange,
  currentTutor,
  onOpenTutorModal,
  onOpenNewProjectModal,
  completedMilestonesCount,
  totalMilestonesCount,
  isTutorChatOpen,
  onToggleTutorChat,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Code2 className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  DevMentor
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
                  STUDIO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Profesores Personales • Proyectos Reales
              </p>
            </div>
          </div>

          {/* Quick Controls: Language & Level Selector */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Dropdown */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
              <span className="text-xs text-slate-400 pl-2 pr-1 font-medium hidden md:inline">Lenguaje:</span>
              <select
                aria-label="Seleccionar lenguaje de programación"
                value={currentLanguage}
                onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
                className="bg-transparent text-xs font-semibold text-indigo-300 py-1 px-2 rounded focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang} className="bg-slate-900 text-slate-200">
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Pill Switcher */}
            <div className="flex items-center bg-slate-900/90 border border-slate-800 p-0.5 rounded-lg">
              {LEVELS.map((level) => {
                const isActive = currentLevel === level;
                return (
                  <button
                    key={level}
                    onClick={() => onLevelChange(level)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                      isActive
                        ? level === 'Básico'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                          : level === 'Intermedio'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Action Area: Current Tutor Button & Custom Project */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Active Tutor Badge Button / Toggle Chat */}
            <button
              onClick={onToggleTutorChat || onOpenTutorModal}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer group text-left ${
                isTutorChatOpen
                  ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200 shadow-sm shadow-indigo-500/10'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
              title={isTutorChatOpen ? 'Ocultar chat con Sensei' : 'Mostrar chat con Sensei'}
            >
              <div className="relative">
                <img
                  src={currentTutor.avatar}
                  alt={currentTutor.name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-700 group-hover:border-indigo-400 transition-colors"
                />
                <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${isTutorChatOpen ? 'bg-emerald-400' : 'bg-slate-500'} ring-2 ring-slate-950`}></span>
              </div>
              <div className="hidden lg:block text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-200 group-hover:text-white">
                    {currentTutor.name}
                  </span>
                  <span className="text-[10px] text-indigo-400 font-medium">Mentor</span>
                </div>
                <p className="text-[10px] text-slate-400 truncate max-w-[130px]">
                  {isTutorChatOpen ? 'Ocultar chat' : 'Mostrar chat'}
                </p>
              </div>
              <MessageSquare className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 hidden sm:block ml-1" />
            </button>

            {/* Custom Project Generator */}
            <button
              onClick={onOpenNewProjectModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden md:inline">Crear Proyecto a Medida</span>
              <span className="md:hidden">Nuevo</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
