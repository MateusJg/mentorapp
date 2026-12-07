import React from 'react';
import {
  X,
  Award,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Zap,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { CodeReviewResult, TutorProfile } from '../types';

interface CodeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reviewResult: CodeReviewResult | null;
  isLoading: boolean;
  tutor: TutorProfile;
  projectTitle: string;
}

export const CodeReviewModal: React.FC<CodeReviewModalProps> = ({
  isOpen,
  onClose,
  reviewResult,
  isLoading,
  tutor,
  projectTitle,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Revisión Formal de Código
              </h2>
              <p className="text-xs text-slate-400">
                Evaluado por <strong>{tutor.name}</strong> • {projectTitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <img
                  src={tutor.avatar}
                  alt={tutor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-xl"
                />
                <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-slate-900 border border-indigo-500 text-indigo-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {tutor.name} está auditando tu código...
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Analizando arquitectura, legibilidad, casos borde, complejidad computacional y cumplimiento de los requisitos del proyecto.
                </p>
              </div>
            </div>
          ) : reviewResult ? (
            <>
              {reviewResult.isFallback && (
                <div className="px-3 py-2 rounded-xl bg-amber-950/40 border border-amber-900/50 text-amber-300 text-xs flex items-center gap-2">
                  <span className="text-amber-400 font-bold">⚡ Modo Heurístico Local:</span>
                  <span>{reviewResult.fallbackReason || 'Revisión generada localmente sin consumo de API externa.'}</span>
                </div>
              )}

              {/* Score & Verdict Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Circular Score Badge */}
                  <div className="relative w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center shrink-0 shadow-inner">
                    <span
                      className={`text-2xl font-black ${
                        reviewResult.score >= 85
                          ? 'text-emerald-400'
                          : reviewResult.score >= 65
                          ? 'text-indigo-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {reviewResult.score}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                      / 100 PTS
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                      Veredicto del Profesor
                    </span>
                    <h3 className="text-sm font-bold text-white mt-0.5">
                      {reviewResult.verdict}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {reviewResult.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Grid: Strengths & Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Strengths */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Puntos Fuertes & Buenas Prácticas</span>
                  </div>
                  <ul className="space-y-2 pt-1">
                    {reviewResult.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/20 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Oportunidades de Mejora</span>
                  </div>
                  <ul className="space-y-2 pt-1">
                    {reviewResult.improvements.map((imp, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Security & Edge Cases */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-rose-500/20 space-y-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Casos Borde & Resiliencia en Producción</span>
                </div>
                <ul className="space-y-2 pt-1">
                  {reviewResult.securityAndEdgeCases.map((edge, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                      <span className="text-rose-400 font-bold">•</span>
                      <span>{edge}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Next Level Challenge */}
              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
                <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Reto para Subir de Nivel</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {reviewResult.nextLevelChallenge}
                </p>
              </div>

            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Aplica las correcciones en el editor y vuelve a solicitar revisión cuando estés listo.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
          >
            Entendido, volver al código
          </button>
        </div>

      </div>
    </div>
  );
};
