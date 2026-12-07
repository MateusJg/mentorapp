import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  BookOpen,
  Code2,
  Wand2,
  Layers,
  ChevronDown,
  ChevronRight,
  Info,
  ArrowRight,
  RefreshCw,
  Loader2,
  Wrench,
  MapPin,
  Copy,
  Check,
  Zap,
  Lightbulb,
} from 'lucide-react';
import { LiveAnalysisResult, CodeDiagnosticIssue, CodeBlockExplanation } from '../types';

interface LiveDiagnosticsPanelProps {
  analysis: LiveAnalysisResult | null;
  isAnalyzing: boolean;
  onRefreshAnalysis: () => void;
  onApplyFix?: (fix: string, line?: number, actionType?: string, issueId?: string) => void;
  selectedLine?: number;
  onSelectLine?: (line: number) => void;
  activeTab?: 'all' | 'errors' | 'missing' | 'explainer';
  onTabChange?: (tab: 'all' | 'errors' | 'missing' | 'explainer') => void;
}

export const LiveDiagnosticsPanel: React.FC<LiveDiagnosticsPanelProps> = ({
  analysis,
  isAnalyzing,
  onRefreshAnalysis,
  onApplyFix,
  selectedLine,
  onSelectLine,
  activeTab: externalTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<'all' | 'errors' | 'missing' | 'explainer'>('all');
  const activeTab = externalTab !== undefined ? externalTab : internalTab;

  const setActiveTab = (tab: 'all' | 'errors' | 'missing' | 'explainer') => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
    if (tab === 'missing') {
      const firstMissing = analysis?.issues.find((i) => i.type === 'missing');
      if (firstMissing && onSelectLine) {
        onSelectLine(firstMissing.targetLine || firstMissing.line || 1);
      }
    } else if (tab === 'errors') {
      const firstError = analysis?.issues.find((i) => i.type === 'error');
      if (firstError && onSelectLine) {
        onSelectLine(firstError.targetLine || firstError.line || 1);
      }
    }
  };
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [appliedFixId, setAppliedFixId] = useState<string | null>(null);
  const [copiedFixId, setCopiedFixId] = useState<string | null>(null);

  const errors = analysis?.issues.filter((i) => i.type === 'error') || [];
  const warnings = analysis?.issues.filter((i) => i.type === 'warning') || [];
  const missingIssues = analysis?.issues.filter((i) => i.type === 'missing') || [];
  const missingElements = analysis?.missingElements || [];
  const blockExplanations = analysis?.blockExplanations || [];

  return (
    <div className="flex flex-col h-full bg-slate-950 border-t border-slate-800 text-xs font-sans overflow-hidden">
      
      {/* Header Tabs & Status Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 gap-2 shrink-0">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Diagnóstico en Vivo</span>
            {errors.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                {errors.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('errors')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'errors'
                ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>¿Qué está mal?</span>
            <span className="text-[10px] text-slate-500 font-mono">({errors.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('missing')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'missing'
                ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>¿Qué está faltando?</span>
            <span className="text-[10px] text-slate-500 font-mono">
              ({missingElements.length + missingIssues.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab('explainer')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              activeTab === 'explainer'
                ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Explicación de Bloques & Líneas</span>
            <span className="text-[10px] text-slate-500 font-mono">({blockExplanations.length})</span>
          </button>
        </div>

        {/* Live Analysis Status Indicator & Refresh */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium">
            {isAnalyzing ? (
              <span className="flex items-center gap-1 text-indigo-400 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="hidden sm:inline">Analizando código...</span>
              </span>
            ) : analysis?.hasErrors ? (
              <span className="flex items-center gap-1 text-rose-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <span>Errores detectados</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sin errores de sintaxis</span>
              </span>
            )}

            {analysis?.isFallback ? (
              <span className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-950/40 text-amber-300 border border-amber-800/40" title="Motor determinístico local activo">
                ⚡ Modo Local
              </span>
            ) : analysis ? (
              <span className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] font-mono bg-indigo-950/40 text-indigo-300 border border-indigo-800/40" title="Análisis en vivo mediante Gemini">
                ✦ IA Gemini
              </span>
            ) : null}
          </div>

          <button
            onClick={onRefreshAnalysis}
            disabled={isAnalyzing}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-40"
            title="Actualizar análisis en tiempo real"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          </button>
        </div>

      </div>

      {/* Main Body */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3 leading-relaxed">
        
        {/* FOCUSED SELECTED LINE CARD */}
        {selectedLine && selectedLine > 0 && (() => {
          const matchedIssue = analysis?.issues?.find((i) => i.line === selectedLine || i.targetLine === selectedLine);
          const matchedBlock = analysis?.blockExplanations?.find((b) => selectedLine >= b.lineStart && selectedLine <= b.lineEnd);

          return (
            <div className={`p-3 rounded-xl border flex flex-col gap-2 transition-all ${
              matchedIssue?.type === 'error'
                ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                : matchedIssue?.type === 'missing'
                ? 'bg-amber-950/40 border-amber-800/60 text-amber-200'
                : 'bg-indigo-950/40 border-indigo-800/50 text-indigo-200'
            }`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${
                    matchedIssue?.type === 'error'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : matchedIssue?.type === 'missing'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  }`}>
                    Inspeccionando Línea {selectedLine}
                  </span>
                  <span className="font-bold text-white text-xs">
                    {matchedIssue?.title || matchedBlock?.title || 'Detalle de la línea'}
                  </span>
                </div>
                <button
                  onClick={() => onSelectLine && onSelectLine(0)}
                  className="text-slate-400 hover:text-white text-xs font-bold px-1.5 py-0.5 rounded cursor-pointer"
                  title="Cerrar foco de línea"
                >
                  ✕
                </button>
              </div>

              <p className="text-slate-300 text-[11px] leading-relaxed">
                {matchedIssue?.explanation || matchedBlock?.purpose || 'Línea de código activa en el editor.'}
              </p>

              {matchedIssue?.howToFix && (
                <p className="text-slate-400 text-[10px] bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <strong className="text-white block mb-0.5">Cómo corregir o completar:</strong>
                  {matchedIssue.howToFix}
                </p>
              )}

              {matchedIssue?.fixSuggestion && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] text-amber-300 font-mono">Código sugerido disponible</span>
                  {onApplyFix && (
                    <button
                      onClick={() => onApplyFix(matchedIssue.fixSuggestion!, matchedIssue.targetLine || selectedLine, matchedIssue.targetLineAction, matchedIssue.id)}
                      className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-transform active:scale-95 shadow"
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>Insertar en Línea {matchedIssue.targetLine || selectedLine}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* SUMMARY BANNER */}
        {analysis?.summary && activeTab === 'all' && (
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 flex items-start gap-2 text-xs">
            <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block text-[11px] uppercase tracking-wider mb-0.5">
                Estado Actual del Código:
              </span>
              <p className="text-slate-300">{analysis.summary}</p>
            </div>
          </div>
        )}

        {/* SECTION: QUÉ ESTÁ MAL (ERRORES Y BUGS) */}
        {/* SECTION: QUÉ ESTÁ MAL (ERRORES Y BUGS) */}
        {(activeTab === 'all' || activeTab === 'errors') && errors.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <AlertCircle className="w-4 h-4" />
              <span>¿Qué está mal o tiene errores? ({errors.length})</span>
            </div>

            <div className="space-y-2">
              {errors.map((err) => {
                const targetLine = err.targetLine || err.line || 1;
                return (
                  <div
                    key={err.id}
                    className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/40 text-slate-200 space-y-2.5 shadow-sm"
                  >
                    {/* Top Row: Detection line & Target Correction line */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {err.line && (
                          <button
                            onClick={() => onSelectLine && onSelectLine(err.line!)}
                            className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded font-mono text-[10px] font-bold hover:bg-rose-500/30 cursor-pointer"
                            title="Ir a la línea donde se detectó el problema"
                          >
                            Origen: Línea {err.line}
                          </button>
                        )}
                        <h4 className="font-bold text-rose-300 text-xs">{err.title}</h4>
                      </div>

                      {/* Prominent badge for the line where the fix goes */}
                      <button
                        onClick={() => onSelectLine && onSelectLine(targetLine)}
                        className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full font-mono text-[10px] font-bold hover:bg-emerald-500/30 cursor-pointer flex items-center gap-1 transition-colors"
                        title="Ir a la línea exacta donde debes aplicar la corrección"
                      >
                        <MapPin className="w-3 h-3 text-emerald-400" />
                        <span>Corrección en Línea {targetLine}</span>
                      </button>
                    </div>

                    {/* Problem Explanation */}
                    <div className="text-xs text-rose-200/90 leading-relaxed">
                      <span className="font-semibold text-rose-300 block text-[11px] mb-0.5">
                        Problema detectado:
                      </span>
                      <p>{err.explanation}</p>
                    </div>

                    {/* DEDICATED CALLOUT: ¿QUÉ HAY QUE HACER PARA CORREGIRLO? Y ¿EN QUÉ LÍNEA VA? */}
                    <div className="p-3 rounded-lg bg-slate-900/95 border border-emerald-800/50 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                          ¿Qué hay que hacer para corregirlo?
                        </span>
                        <button
                          onClick={() => onSelectLine && onSelectLine(targetLine)}
                          className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30 hover:bg-emerald-500/25 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>{err.targetLineAction || `Línea ${targetLine}`}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-100 font-sans leading-relaxed">
                        {err.howToFix || `Ubícate en la línea ${targetLine} y aplica la estructura indicada en la corrección.`}
                      </p>

                      {err.fixSuggestion && (
                        <div className="mt-2 pt-2 border-t border-slate-800 space-y-2">
                          <div className="flex items-center justify-between text-[10px] text-slate-300">
                            <span className="text-emerald-400 font-semibold flex items-center gap-1 font-sans">
                              <Wand2 className="w-3 h-3 text-emerald-400" /> Solución para la línea {targetLine}:
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">L{targetLine}</span>
                          </div>

                          <pre className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap select-all">
                            {err.fixSuggestion}
                          </pre>

                          {/* ACTION BUTTONS: Direct Execution & Copy */}
                          <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                            {onApplyFix && (
                              <button
                                onClick={() => {
                                  onApplyFix(err.fixSuggestion!, targetLine, err.targetLineAction, err.id);
                                  setAppliedFixId(err.id);
                                  setTimeout(() => setAppliedFixId(null), 2500);
                                }}
                                className={`flex-1 min-w-[170px] py-1.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all ${
                                  appliedFixId === err.id
                                    ? 'bg-emerald-400 text-slate-950 shadow-emerald-400/40'
                                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-600/30 hover:scale-[1.01] active:scale-[0.99]'
                                }`}
                                title={`Aplica y reemplaza automáticamente el código en la línea ${targetLine}`}
                              >
                                {appliedFixId === err.id ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                                    <span>¡Corrección ejecutada!</span>
                                  </>
                                ) : (
                                  <>
                                    <Zap className="w-3.5 h-3.5 fill-current" />
                                    <span>Ejecutar corrección (Línea {targetLine})</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(err.fixSuggestion!);
                                setCopiedFixId(err.id);
                                setTimeout(() => setCopiedFixId(null), 2000);
                              }}
                              className={`px-3 py-1.5 rounded-lg font-semibold text-[11px] cursor-pointer transition-colors flex items-center gap-1 border shadow-sm ${
                                copiedFixId === err.id
                                  ? 'bg-slate-800 text-emerald-300 border-emerald-500/40'
                                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              }`}
                              title="Copiar código al portapapeles"
                            >
                              {copiedFixId === err.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copiar</span>
                                </>
                              )}
                            </button>
                          </div>

                          {appliedFixId === err.id && (
                            <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 text-xs font-semibold flex items-center gap-1.5 animate-in fade-in duration-200">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>¡Corrección aplicada con éxito en la Línea {targetLine}! El código ha sido actualizado.</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION: QUÉ ESTÁ FALTANDO (REQUISITOS PENDIENTES) */}
        {(activeTab === 'all' || activeTab === 'missing') &&
          (missingElements.length > 0 || missingIssues.length > 0) && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>¿Qué está faltando por escribir o implementar?</span>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-900/40 space-y-2.5">
                <p className="text-[11px] text-amber-300/80">
                  Para dar por completado este hito, tu código aún necesita los siguientes elementos:
                </p>

                {missingIssues.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {missingIssues.map((mIssue) => {
                      const targetLine = mIssue.targetLine || mIssue.line || 1;
                      return (
                        <div
                          key={mIssue.id}
                          className="p-3 rounded-lg bg-slate-900/90 border border-amber-800/40 space-y-2 text-xs text-slate-200"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-bold text-amber-300 flex items-center gap-1.5">
                              <span className="text-amber-400 font-bold">•</span>
                              {mIssue.title}
                            </span>
                            <button
                              onClick={() => onSelectLine && onSelectLine(targetLine)}
                              className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono text-[10px] font-bold hover:bg-amber-500/30 flex items-center gap-1 cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>Escribir en Línea {targetLine}</span>
                            </button>
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            {mIssue.explanation}
                          </p>
                          {mIssue.howToFix && (
                            <div className="p-2 rounded bg-amber-950/30 border border-amber-900/30 text-amber-200 text-[11px]">
                              <strong>¿Qué hay que hacer?:</strong> {mIssue.howToFix}
                            </div>
                          )}
                          {mIssue.fixSuggestion && (
                            <div className="space-y-2 pt-1 border-t border-slate-800">
                              <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap select-all">
                                {mIssue.fixSuggestion}
                              </pre>
                              <div className="flex items-center gap-2 flex-wrap">
                                {onApplyFix && (
                                  <button
                                    onClick={() => {
                                      onApplyFix(mIssue.fixSuggestion!, targetLine, mIssue.targetLineAction || 'insertar', mIssue.id);
                                      setAppliedFixId(mIssue.id);
                                      setTimeout(() => setAppliedFixId(null), 2500);
                                    }}
                                    className={`flex-1 min-w-[160px] py-1.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all ${
                                      appliedFixId === mIssue.id
                                        ? 'bg-emerald-400 text-slate-950 shadow-emerald-400/40'
                                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-600/30 hover:scale-[1.01]'
                                    }`}
                                    title={`Aplica o inserta el código en la línea ${targetLine}`}
                                  >
                                    {appliedFixId === mIssue.id ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                                        <span>¡Implementado con éxito!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Zap className="w-3.5 h-3.5 fill-current" />
                                        <span>Insertar / Aplicar en Línea {targetLine}</span>
                                      </>
                                    )}
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(mIssue.fixSuggestion!);
                                    setCopiedFixId(mIssue.id);
                                    setTimeout(() => setCopiedFixId(null), 2000);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-[10px] font-semibold border border-slate-700 cursor-pointer flex items-center gap-1"
                                >
                                  {copiedFixId === mIssue.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  <span>{copiedFixId === mIssue.id ? 'Copiado' : 'Copiar'}</span>
                                </button>
                              </div>
                              {appliedFixId === mIssue.id && (
                                <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 text-xs font-semibold flex items-center gap-1.5">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <span>¡Código insertado en la Línea {targetLine}!</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Render any standalone missing requirements with direct actionable buttons */}
                {(() => {
                  const standalone = missingElements.filter(
                    (elem) => !missingIssues.some((m) => m.title.includes(elem) || elem.includes(m.title))
                  );
                  if (standalone.length === 0) return null;

                  return (
                    <div className="space-y-2 pt-2 border-t border-amber-900/40">
                      <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
                        Otros Requisitos Detectados:
                      </span>
                      {standalone.map((elem, idx) => {
                        const targetLine = 1;
                        return (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-slate-900/80 border border-amber-800/40 flex items-center justify-between gap-2 flex-wrap"
                          >
                            <div className="flex items-center gap-1.5 text-xs text-amber-200 flex-1 min-w-[200px]">
                              <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>{elem}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => onSelectLine && onSelectLine(targetLine)}
                                className="px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold hover:bg-amber-500/30 flex items-center gap-1 cursor-pointer"
                              >
                                <MapPin className="w-3 h-3" />
                                <span>Ver en código</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

        {/* SECTION: EXPLICACIÓN LÍNEA POR LÍNEA Y POR BLOQUES */}
        {(activeTab === 'all' || activeTab === 'explainer') && blockExplanations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>Explicación de Líneas y Bloques (Función que cumplen)</span>
              </div>
              <span className="text-[10px] text-slate-500">
                Haz clic en un bloque para desplegar el análisis
              </span>
            </div>

            <div className="space-y-2">
              {blockExplanations.map((block) => {
                const isExpanded = expandedBlockId === block.id || activeTab === 'explainer';

                return (
                  <div
                    key={block.id}
                    className={`rounded-xl border transition-all ${
                      isExpanded
                        ? 'bg-slate-900 border-indigo-500/40 shadow-sm'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div
                      onClick={() => setExpandedBlockId(isExpanded ? null : block.id)}
                      className="p-3 cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono text-[10px] font-bold">
                          Líneas {block.lineStart} - {block.lineEnd}
                        </span>
                        <h4 className="font-bold text-xs text-white">{block.title}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 hidden sm:inline truncate max-w-[200px]">
                          {block.purpose}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-indigo-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1 border-t border-slate-800/60 space-y-2 animate-in fade-in duration-150">
                        {/* Purpose */}
                        <div className="p-2 rounded-lg bg-indigo-950/30 border border-indigo-900/40 text-xs">
                          <strong className="text-indigo-300 block text-[10px] uppercase font-semibold tracking-wider mb-0.5">
                            ¿Qué función cumple este bloque?
                          </strong>
                          <p className="text-slate-200">{block.purpose}</p>
                        </div>

                        {/* Detailed explanation */}
                        <div>
                          <strong className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider mb-1">
                            Explicación paso a paso de las líneas:
                          </strong>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {block.detailedExplanation}
                          </p>
                        </div>

                        {block.snippet && (
                          <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto">
                            {block.snippet}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* If completely clean */}
        {!isAnalyzing &&
          errors.length === 0 &&
          missingElements.length === 0 &&
          blockExplanations.length === 0 && (
            <div className="py-6 text-center space-y-2 text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-300">
                ¡Tu código está en excelente forma!
              </p>
              <p className="text-[11px] text-slate-500">
                No se detectaron errores de sintaxis y los requisitos están bien encaminados.
              </p>
            </div>
          )}

      </div>

    </div>
  );
};
