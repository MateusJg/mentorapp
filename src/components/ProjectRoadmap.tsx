import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  Code2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Clock,
  Target,
  MessageSquare,
  Award,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import { Project, ProjectMilestone, SkillLevel } from '../types';

interface ProjectRoadmapProps {
  project: Project;
  activeMilestoneId: number;
  onSelectMilestone: (milestoneId: number) => void;
  onToggleTaskComplete: (milestoneId: number, taskIndex: number) => void;
  completedTasks: Record<string, boolean>; // key: `${milestoneId}-${taskIndex}`
  onAskTutorAboutMilestone: (milestone: ProjectMilestone) => void;
  onFindSuggestionForTask?: (task: string) => void;
}

export const ProjectRoadmap: React.FC<ProjectRoadmapProps> = ({
  project,
  activeMilestoneId,
  onSelectMilestone,
  onToggleTaskComplete,
  completedTasks,
  onAskTutorAboutMilestone,
  onFindSuggestionForTask,
}) => {
  const [openHintId, setOpenHintId] = useState<number | null>(null);
  const [openSolutionId, setOpenSolutionId] = useState<number | null>(null);

  // Calculate progress
  let totalTasks = 0;
  let finishedTasks = 0;

  project.milestones.forEach((m) => {
    m.tasks.forEach((_, idx) => {
      totalTasks++;
      if (completedTasks[`${m.id}-${idx}`]) {
        finishedTasks++;
      }
    });
  });

  const progressPercentage = totalTasks > 0 ? Math.round((finishedTasks / totalTasks) * 100) : 0;

  return (
    <div className="flex flex-col h-full bg-slate-900/60 border-r border-slate-800 overflow-y-auto">
      
      {/* Project Header Info */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/80">
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${
              project.level === 'Básico'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : project.level === 'Intermedio'
                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}
          >
            Nivel {project.level}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-800 text-slate-300 rounded border border-slate-700">
            {project.language}
          </span>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 ml-auto">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>~{project.estimatedHours}h</span>
          </div>
        </div>

        <h1 className="text-sm font-bold text-white leading-snug">
          {project.title}
        </h1>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
          {project.tagline}
        </p>

        {project.realWorldImpact && (
          <div className="mt-2.5 p-2 rounded-lg bg-indigo-950/30 border border-indigo-900/40 text-[11px] text-indigo-200 flex items-start gap-1.5">
            <Target className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>
              <strong>Caso real:</strong> {project.realWorldImpact}
            </span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] mb-1 font-medium">
            <span className="text-slate-400">Progreso del Proyecto</span>
            <span className="text-indigo-400 font-semibold">{progressPercentage}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Milestones List */}
      <div className="p-3 space-y-2.5 flex-1">
        <div className="flex items-center justify-between px-1 text-[11px] text-slate-400 font-semibold tracking-wide uppercase">
          <span>Hitos de Aprendizaje</span>
          <span>{project.milestones.length} Pasos</span>
        </div>

        {project.milestones.map((milestone, mIndex) => {
          const isActive = milestone.id === activeMilestoneId;
          const isHintOpen = openHintId === milestone.id;
          const isSolutionOpen = openSolutionId === milestone.id;

          const milestoneTasksDone = milestone.tasks.every(
            (_, tIdx) => completedTasks[`${milestone.id}-${tIdx}`]
          );

          return (
            <div
              key={milestone.id}
              className={`rounded-xl border transition-all ${
                isActive
                  ? 'border-indigo-500/50 bg-slate-800/80 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/30'
                  : milestoneTasksDone
                  ? 'border-emerald-500/30 bg-emerald-950/10 hover:border-emerald-500/40'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              {/* Milestone Accordion Header */}
              <div
                onClick={() => onSelectMilestone(milestone.id)}
                className="p-3 cursor-pointer flex items-start gap-2.5"
              >
                <div className="mt-0.5 shrink-0">
                  {milestoneTasksDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isActive
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {mIndex + 1}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className={`text-xs font-bold truncate ${isActive ? 'text-indigo-300' : 'text-slate-200'}`}>
                      {milestone.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                    {milestone.description}
                  </p>
                </div>
              </div>

              {/* Expanded details when active */}
              {isActive && (
                <div className="px-3 pb-3 pt-1 border-t border-slate-800/60 space-y-3">
                  
                  {/* Tasks Checklist */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Tareas a implementar:
                    </span>
                    {milestone.tasks.map((task, tIdx) => {
                      const taskKey = `${milestone.id}-${tIdx}`;
                      const isChecked = !!completedTasks[taskKey];
                      return (
                        <div
                          key={tIdx}
                          className="flex items-center justify-between gap-1 p-1 rounded hover:bg-slate-800/40 transition-colors"
                        >
                          <label
                            className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer group hover:text-white flex-1 min-w-0"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => onToggleTaskComplete(milestone.id, tIdx)}
                              className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-0 focus:ring-offset-0 bg-slate-900 cursor-pointer"
                            />
                            <span className={`text-[11px] leading-snug truncate ${isChecked ? 'line-through text-slate-500' : ''}`}>
                              {task}
                            </span>
                          </label>

                          {!isChecked && onFindSuggestionForTask && (
                            <button
                              onClick={() => onFindSuggestionForTask(task)}
                              title="Ver sugerencia de este requisito pendiente en el código"
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 flex items-center gap-1 cursor-pointer shrink-0 transition-all"
                            >
                              <Lightbulb className="w-2.5 h-2.5 text-amber-400" />
                              <span>En código</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Actions: Ask Tutor, Hint, Solution */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      onClick={() => onAskTutorAboutMilestone(milestone)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Consultar con el Profesor</span>
                    </button>

                    <button
                      onClick={() => setOpenHintId(isHintOpen ? null : milestone.id)}
                      className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                        isHintOpen
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
                      }`}
                    >
                      <HelpCircle className="w-3 h-3 text-amber-400" />
                      <span>{isHintOpen ? 'Ocultar Pista' : 'Pista'}</span>
                    </button>

                    {milestone.solutionSample && (
                      <button
                        onClick={() => setOpenSolutionId(isSolutionOpen ? null : milestone.id)}
                        className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                          isSolutionOpen
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                            : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
                        }`}
                      >
                        <Code2 className="w-3 h-3 text-purple-400" />
                        <span>{isSolutionOpen ? 'Cerrar Código' : 'Solución'}</span>
                      </button>
                    )}
                  </div>

                  {/* Hint Reveal Box */}
                  {isHintOpen && (
                    <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-800/30 text-[11px] text-amber-200/90 leading-relaxed animate-in fade-in duration-150">
                      <strong className="text-amber-300 block mb-1">💡 Pista del Mentor:</strong>
                      {milestone.hint}
                    </div>
                  )}

                  {/* Reference Solution Code Reveal */}
                  {isSolutionOpen && milestone.solutionSample && (
                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs animate-in fade-in duration-150">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 font-semibold">
                        <span>Código de Referencia:</span>
                      </div>
                      <pre className="font-mono text-[11px] text-slate-300 overflow-x-auto p-2 bg-slate-900 rounded border border-slate-800 max-h-48">
                        {milestone.solutionSample}
                      </pre>
                    </div>
                  )}

                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
