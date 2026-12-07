import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  Target,
  Code2,
  Layers,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { TutorProfile, SkillLevel, SupportedLanguage, Project } from '../types';

interface CustomProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutors: TutorProfile[];
  currentLanguage: SupportedLanguage;
  currentLevel: SkillLevel;
  onProjectCreated: (project: Project, tutor: TutorProfile) => void;
}

export const CustomProjectModal: React.FC<CustomProjectModalProps> = ({
  isOpen,
  onClose,
  tutors,
  currentLanguage,
  currentLevel,
  onProjectCreated,
}) => {
  const [goal, setGoal] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(currentLanguage);
  const [selectedLevel, setSelectedLevel] = useState<SkillLevel>(currentLevel);
  const [selectedTutorId, setSelectedTutorId] = useState<string>(tutors[0]?.id || 'elena-vega');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const quickGoals = [
    'Crear una Landing Page Semántica con HTML5, accesibilidad WCAG y SEO',
    'Diseñar un Layout de Revista Responsive con CSS Grid y Dark Mode',
    'Desarrollar una App de Tareas Interactiva con JavaScript y LocalStorage',
    'Construir un Carrito E-Commerce con TypeScript Estricto y Cupones',
    'Crear una API REST con Python y validaciones estructuradas',
    'Diseñar consultas SQL analíticas con agregaciones y múltiples JOINs',
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim() || isGenerating) return;

    try {
      setIsGenerating(true);
      setErrorMessage(null);

      const res = await fetch('/api/tutors/generate-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          level: selectedLevel,
          userGoal: goal.trim(),
          tutorId: selectedTutorId,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.project) {
        throw new Error(data.error || 'No se pudo generar el proyecto.');
      }

      const generatedProject: Project = {
        ...data.project,
        tutorId: selectedTutorId,
        language: selectedLanguage,
        level: selectedLevel,
        files: data.project.files?.length
          ? data.project.files
          : [
              {
                name:
                  selectedLanguage === 'HTML'
                    ? 'index.html'
                    : selectedLanguage === 'CSS'
                    ? 'styles.css'
                    : selectedLanguage === 'Python'
                    ? 'main.py'
                    : selectedLanguage === 'SQL'
                    ? 'queries.sql'
                    : selectedLanguage === 'JavaScript'
                    ? 'app.js'
                    : 'index.ts',
                content: `// Proyecto: ${data.project.title}\n// Comienza a codificar aquí...`,
              },
            ],
      };

      const tutor = tutors.find((t) => t.id === selectedTutorId) || tutors[0];
      onProjectCreated(generatedProject, tutor);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error al generar el proyecto.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Diseñar Proyecto Real a Medida
              </h2>
              <p className="text-xs text-slate-400">
                Tu profesor formulará un proyecto de software adaptado a tus metas profesionales actuales.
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

        {/* Form Body */}
        <form onSubmit={handleGenerate} className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
          
          {/* Target Goal Input */}
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-indigo-400" />
              ¿Cuál es tu objetivo o qué quieres aprender a construir?
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ejemplo: Quiero aprender a crear un servicio de streaming de datos con WebSockets y persistencia de mensajes para un chat empresarial..."
              rows={3}
              required
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* Quick Inspirations */}
          <div>
            <span className="text-[11px] text-slate-400 font-semibold mb-1.5 block">
              💡 O elige una meta de la industria:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickGoals.map((qGoal, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setGoal(qGoal)}
                  className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-750 text-slate-300 border border-slate-700/60 hover:border-indigo-500/40 text-left transition-colors cursor-pointer"
                >
                  {qGoal}
                </button>
              ))}
            </div>
          </div>

          {/* Select Language & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Lenguaje de Programación
              </label>
              <select
                aria-label="Seleccionar lenguaje de programación para el proyecto personalizado"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as SupportedLanguage)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'SQL'].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Nivel de Dificultad
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Básico', 'Intermedio', 'Avanzado'] as SkillLevel[]).map((lvl) => {
                  const isActive = selectedLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Select Designing Professor */}
          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-200 mb-2">
              Profesor/a a cargo del diseño didáctico:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {tutors.map((t) => {
                const isSelected = t.id === selectedTutorId;
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTutorId(t.id)}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-950/20 shadow-sm'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-9 h-9 rounded-lg object-cover border border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{t.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{t.role}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-900/50 text-xs text-rose-300">
              {errorMessage}
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={!goal.trim() || isGenerating}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Tu profesor está estructurando los 4 hitos y archivos iniciales...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generar e Iniciar Proyecto Práctico</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
