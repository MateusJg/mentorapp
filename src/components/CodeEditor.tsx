import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Play,
  Award,
  RotateCcw,
  Copy,
  Check,
  FileCode,
  Sparkles,
  Loader2,
  Eye,
  Code,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Info,
  Wand2,
  Wrench,
  ArrowRight,
  MapPin,
  Zap,
  Lightbulb,
  Terminal,
} from 'lucide-react';
import { ProjectFile, LiveAnalysisResult, CodeDiagnosticIssue, CodeBlockExplanation } from '../types';
import { getLineExplanation, generateSnippetForTaskClient } from '../utils/codeAnalysis';
import {
  getCursorCoordinates,
  getInstantPredictiveSuggestion,
  PredictiveSuggestion,
} from '../utils/predictiveCode';

interface CodeEditorProps {
  files: ProjectFile[];
  activeFileIndex: number;
  onSelectFile: (index: number) => void;
  onCodeChange: (newContent: string) => void;
  onRunCode: () => void;
  onOpenCodeReview: () => void;
  onResetFile: () => void;
  isExecuting: boolean;
  language: string;
  analysis: LiveAnalysisResult | null;
  isAnalyzing: boolean;
  onOpenDiagnostics: (tab?: 'all' | 'errors' | 'missing' | 'explainer') => void;
  selectedLine?: number | null;
  onSelectLine?: (line: number) => void;
  onApplyFix?: (fix: string, targetLine?: number, actionType?: string, issueId?: string) => void;
  isTerminalOpen?: boolean;
  onToggleTerminal?: () => void;
  hasTerminalOutput?: boolean;
  milestoneTasks?: string[];
  milestoneTitle?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  files,
  activeFileIndex,
  onSelectFile,
  onCodeChange,
  onRunCode,
  onOpenCodeReview,
  onResetFile,
  isExecuting,
  language,
  analysis,
  isAnalyzing,
  onOpenDiagnostics,
  selectedLine,
  onSelectLine,
  onApplyFix,
  isTerminalOpen,
  onToggleTerminal,
  hasTerminalOutput,
  milestoneTasks = [],
  milestoneTitle = '',
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedFix, setCopiedFix] = useState(false);
  const [appliedFixId, setAppliedFixId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'code' | 'preview'>('code');
  const [scrollTop, setScrollTop] = useState(0);
  const [hoveredLine, setHoveredLine] = useState<number | null>(null);

  // Predictive Code State (Sensei Copilot)
  const [isPredictiveEnabled, setIsPredictiveEnabled] = useState<boolean>(true);
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [isPredictiveDismissed, setIsPredictiveDismissed] = useState<boolean>(false);
  const [aiPrediction, setAiPrediction] = useState<PredictiveSuggestion | null>(null);
  const [justAcceptedPrediction, setJustAcceptedPrediction] = useState<boolean>(false);
  const aiPredictTimer = useRef<NodeJS.Timeout | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const handleCopyFix = (snippet: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedFix(true);
    setTimeout(() => setCopiedFix(false), 2000);
  };

  // Directly execute and apply the proposed fix to the code
  const handleExecuteFix = (issueToFix: CodeDiagnosticIssue) => {
    if (!issueToFix.fixSuggestion) return;
    const targetLineNum = issueToFix.targetLine || issueToFix.line || 1;

    if (onApplyFix) {
      onApplyFix(issueToFix.fixSuggestion, targetLineNum, issueToFix.targetLineAction, issueToFix.id);
    } else {
      const fileLines = currentFile.content.split('\n');
      const idx = Math.max(0, targetLineNum - 1);
      const existingLine = fileLines[idx] ?? '';
      const indentMatch = existingLine.match(/^(\s+)/);
      const indent = indentMatch ? indentMatch[1] : '';
      let formatted = issueToFix.fixSuggestion;
      if (indent && !/^\s/.test(formatted)) {
        formatted = formatted
          .split('\n')
          .map((l) => (l.trim().length > 0 ? indent + l : l))
          .join('\n');
      }
      const isIns =
        issueToFix.targetLineAction &&
        /insertar|agregar|añadir/i.test(issueToFix.targetLineAction) &&
        !/reemplazar|modificar|cambiar/i.test(issueToFix.targetLineAction);
      if (isIns) {
        if (idx >= fileLines.length) fileLines.push(formatted);
        else fileLines.splice(idx, 0, formatted);
      } else {
        if (idx < fileLines.length) fileLines[idx] = formatted;
        else fileLines.push(formatted);
      }
      onCodeChange(fileLines.join('\n'));
    }

    setAppliedFixId(issueToFix.id);
    setTimeout(() => {
      setAppliedFixId(null);
    }, 2500);

    // Scroll textarea to the affected line
    if (textareaRef.current) {
      const lineTarget = Math.max(0, targetLineNum - 1);
      textareaRef.current.scrollTop = Math.max(0, lineTarget * 24 - 48);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const top = e.currentTarget.scrollTop;
    setScrollTop(top);
    if (gutterRef.current) {
      gutterRef.current.scrollTop = top;
    }
  };

  // Close active line highlight when pressing Escape
  useEffect(() => {
    const handleKeyDownGlobal = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onSelectLine) onSelectLine(0);
      }
    };
    window.addEventListener('keydown', handleKeyDownGlobal);
    return () => {
      window.removeEventListener('keydown', handleKeyDownGlobal);
    };
  }, [onSelectLine]);

  // Scroll textarea and gutter smoothly to selectedLine when selectedLine changes
  useEffect(() => {
    if (selectedLine && selectedLine > 0 && textareaRef.current) {
      const lineTarget = Math.max(0, selectedLine - 1);
      const targetScroll = Math.max(0, lineTarget * 24 - 48);
      textareaRef.current.scrollTop = targetScroll;
      setScrollTop(targetScroll);
      if (gutterRef.current) {
        gutterRef.current.scrollTop = targetScroll;
      }
    }
  }, [selectedLine]);

  const currentFile = files[activeFileIndex] || files[0] || { name: 'index.html', content: '' };

  const isWebLanguage =
    language.toLowerCase() === 'html' ||
    language.toLowerCase() === 'css' ||
    currentFile.name.endsWith('.html') ||
    currentFile.name.endsWith('.css');

  // Calculate line numbers
  const lines = currentFile.content.split('\n');

  // Computed list of all missing tasks (combining direct issues + missingElements fallback with smart line targeting)
  const missingIssues = useMemo(() => {
    const direct = analysis?.issues?.filter((i) => i.type === 'missing') || [];
    if (direct.length > 0) return direct;

    return (analysis?.missingElements || []).map((elem, idx) => {
      const cleanTitle = elem.replace(/^Falta implementar:\s*/i, '').replace(/^Pendiente.*:\s*/i, '');
      const snippet = generateSnippetForTaskClient(cleanTitle, language, lines);
      const targetL = Math.min(lines.length, Math.max(1, snippet.targetLine));
      return {
        id: `missing-fallback-${idx}`,
        line: targetL,
        targetLine: targetL,
        targetLineAction: snippet.targetLineAction,
        type: 'missing' as const,
        title: `Requisito pendiente: ${cleanTitle}`,
        explanation: `Requisito pendiente del proyecto: "${elem}".`,
        howToFix: `Ubícate en la línea ${targetL} de tu archivo e inserta la estructura requerida.`,
        fixSuggestion: snippet.suggestion,
      };
    });
  }, [analysis, lines, language]);

  // Map issues and explanations to lines for instant visual markers in the gutter
  const { lineIssuesMap, targetCorrectionMap } = useMemo(() => {
    const issuesMap = new Map<number, CodeDiagnosticIssue>();
    const targetMap = new Map<number, CodeDiagnosticIssue>();

    analysis?.issues?.forEach((issue) => {
      const rawLine = Number(issue.line);
      const rawTarget = Number(issue.targetLine);
      const lineNum = !isNaN(rawLine) && rawLine > 0 ? Math.min(rawLine, lines.length) : null;
      const targetNum = !isNaN(rawTarget) && rawTarget > 0 ? Math.min(rawTarget, lines.length) : null;

      if (lineNum) {
        issuesMap.set(lineNum, issue);
      }
      if (targetNum) {
        targetMap.set(targetNum, issue);
        if (!issuesMap.has(targetNum)) {
          issuesMap.set(targetNum, issue);
        }
      }
    });

    // Guarantee every missing requirement is explicitly mapped to its target line in the gutter
    missingIssues.forEach((mIssue) => {
      const targetNum = Math.min(mIssue.targetLine || mIssue.line || 1, lines.length);
      issuesMap.set(targetNum, mIssue);
      targetMap.set(targetNum, mIssue);
    });

    return { lineIssuesMap: issuesMap, targetCorrectionMap: targetMap };
  }, [analysis, lines.length, missingIssues]);

  const lineBlockMap = useMemo(() => {
    const map = new Map<number, CodeBlockExplanation>();
    analysis?.blockExplanations?.forEach((block) => {
      const start = Number(block.lineStart);
      const end = Number(block.lineEnd);
      if (!isNaN(start) && !isNaN(end)) {
        for (let l = start; l <= end; l++) {
          map.set(l, block);
        }
      }
    });
    return map;
  }, [analysis]);

  // Compute cursor line and column coordinates
  const cursorCoords = useMemo(() => {
    return getCursorCoordinates(currentFile.content, cursorIndex);
  }, [currentFile.content, cursorIndex]);

  // Instant local predictive suggestion (0ms latency)
  const instantSuggestion = useMemo(() => {
    if (!isPredictiveEnabled || isPredictiveDismissed) return null;
    return getInstantPredictiveSuggestion({
      code: currentFile.content,
      cursorIndex,
      language,
      milestoneTasks,
      pendingRequirements: analysis?.missingElements || [],
    });
  }, [
    isPredictiveEnabled,
    isPredictiveDismissed,
    currentFile.content,
    cursorIndex,
    language,
    milestoneTasks,
    analysis?.missingElements,
  ]);

  const activePrediction = instantSuggestion || aiPrediction;

  // Debounced backend AI predictive code suggestions for complex statements
  useEffect(() => {
    if (!isPredictiveEnabled || isPredictiveDismissed || instantSuggestion) {
      setAiPrediction(null);
      return;
    }

    if (cursorCoords.linePrefix.trim().length < 2) {
      setAiPrediction(null);
      return;
    }

    if (aiPredictTimer.current) {
      clearTimeout(aiPredictTimer.current);
    }

    aiPredictTimer.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/tutors/predict-inline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language,
            code: currentFile.content,
            currentLine: cursorCoords.lineNumber,
            linePrefix: cursorCoords.linePrefix,
            milestoneTitle,
            milestoneTasks,
          }),
        });
        const data = await res.json();
        if (data.success && data.prediction && data.prediction.completion) {
          setAiPrediction({
            line: cursorCoords.lineNumber,
            col: cursorCoords.colIndex,
            prefix: cursorCoords.linePrefix,
            completion: data.prediction.completion,
            fullSuggestion: cursorCoords.linePrefix + data.prediction.completion,
            label: data.prediction.label || 'Sugerencia Sensei',
            description: data.prediction.description || 'Autocompletado predictivo para el hito.',
            source: 'ai',
            multiLine: data.prediction.completion.includes('\n'),
          });
        }
      } catch {
        // Fallback to local instant engine on network or model timeout
      }
    }, 380);

    return () => {
      if (aiPredictTimer.current) clearTimeout(aiPredictTimer.current);
    };
  }, [
    isPredictiveEnabled,
    isPredictiveDismissed,
    instantSuggestion,
    cursorCoords.lineNumber,
    cursorCoords.colIndex,
    cursorCoords.linePrefix,
    currentFile.content,
    language,
    milestoneTitle,
    milestoneTasks,
  ]);

  // Accept and insert predictive suggestion into the editor
  const handleAcceptPrediction = (suggToAccept?: PredictiveSuggestion | null) => {
    const sugg = suggToAccept || activePrediction;
    if (!sugg) return;

    const currentContent = currentFile.content;
    const safeCursor = Math.max(0, Math.min(currentContent.length, cursorIndex));
    const before = currentContent.slice(0, safeCursor);
    const after = currentContent.slice(safeCursor);

    const completion = sugg.completion;
    const newContent = before + completion + after;
    const newPos = safeCursor + completion.length;

    onCodeChange(newContent);
    setCursorIndex(newPos);
    setIsPredictiveDismissed(true);
    setAiPrediction(null);
    setJustAcceptedPrediction(true);
    setTimeout(() => setJustAcceptedPrediction(false), 2000);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = newPos;
        textareaRef.current.selectionEnd = newPos;
        textareaRef.current.focus();
      }
    }, 10);
  };

  // Handle Tab key in editor: prioritizes accepting predictive suggestion, else standard indent
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      if (isPredictiveEnabled && activePrediction && !isPredictiveDismissed) {
        e.preventDefault();
        handleAcceptPrediction(activePrediction);
        return;
      }
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      const newContent =
        currentFile.content.substring(0, start) + '  ' + currentFile.content.substring(end);
      onCodeChange(newContent);
      setCursorIndex(start + 2);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    } else if (e.key === 'Escape') {
      if (activePrediction && !isPredictiveDismissed) {
        e.preventDefault();
        setIsPredictiveDismissed(true);
      } else if (onSelectLine) {
        onSelectLine(0);
      }
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunCode();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Build live preview document for HTML/CSS
  const livePreviewHtml = useMemo(() => {
    if (language.toLowerCase() === 'html' || currentFile.name.endsWith('.html')) {
      const cssFile = files.find((f) => f.name.endsWith('.css'));
      let doc = currentFile.content;
      if (cssFile && !doc.includes('<style>')) {
        doc = doc.replace('</head>', `<style>\n${cssFile.content}\n</style></head>`);
      }
      return doc;
    } else if (language.toLowerCase() === 'css' || currentFile.name.endsWith('.css')) {
      return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    ${currentFile.content}
  </style>
</head>
<body>
  <div class="cards-grid cards-container layout magazine-layout" style="padding: 20px;">
    <div class="card featured-article" style="padding: 20px; border: 1px solid #334155; border-radius: 12px; margin-bottom: 16px;">
      <h2 class="hero-title headline">Título de Prueba con tus Estilos CSS</h2>
      <p style="margin-top: 8px;">Este contenedor visualiza tus clases CSS (.card, .card-footer, .btn-buy, .headline, flexbox y grid) en tiempo real.</p>
      <div class="card-footer" style="margin-top: 16px; display: flex; justify-content: space-between; align-items: center;">
        <span class="price">$29.99</span>
        <button class="btn-buy" style="padding: 8px 16px; border-radius: 6px; cursor: pointer;">Comprar</button>
      </div>
    </div>
  </div>
</body>
</html>`;
    }
    return '';
  }, [files, currentFile, language]);

  const errorsCount = analysis?.issues.filter((i) => i.type === 'error').length || 0;
  const missingCount = missingIssues.length;

  // Rich detailed explanation for the currently selected line
  const inspectedDetails = useMemo(() => {
    if (!selectedLine || selectedLine <= 0) return null;
    const lineIdx = selectedLine - 1;
    const lineText = lines[lineIdx] ?? '';

    const issue = lineIssuesMap.get(selectedLine) || targetCorrectionMap.get(selectedLine);
    const block = lineBlockMap.get(selectedLine);
    const lineExpl = getLineExplanation(lineText, selectedLine, language, lines);

    return {
      line: selectedLine,
      lineText,
      issue,
      block,
      title: issue?.title || block?.title || lineExpl.title,
      purpose: issue?.explanation || block?.purpose || lineExpl.purpose,
      detailedExplanation: issue?.howToFix || block?.detailedExplanation || lineExpl.detailedExplanation,
      fixSuggestion: issue?.fixSuggestion,
      type: issue ? issue.type : (block ? 'block' : 'info'),
      targetLineAction: issue?.targetLineAction,
    };
  }, [selectedLine, lines, lineIssuesMap, targetCorrectionMap, lineBlockMap, language]);

  // Rich detailed explanation for the currently hovered line
  const inspectedHoverDetails = useMemo(() => {
    if (!hoveredLine || hoveredLine <= 0) return null;
    const lineIdx = hoveredLine - 1;
    const lineText = lines[lineIdx] ?? '';

    const issue = lineIssuesMap.get(hoveredLine) || targetCorrectionMap.get(hoveredLine);
    const block = lineBlockMap.get(hoveredLine);
    const lineExpl = getLineExplanation(lineText, hoveredLine, language, lines);

    return {
      line: hoveredLine,
      lineText,
      issue,
      block,
      title: issue?.title || block?.title || lineExpl.title,
      purpose: issue?.explanation || block?.purpose || lineExpl.purpose,
      detailedExplanation: issue?.howToFix || block?.detailedExplanation || lineExpl.detailedExplanation,
      fixSuggestion: issue?.fixSuggestion,
      type: issue ? issue.type : (block ? 'block' : 'info'),
      targetLineAction: issue?.targetLineAction,
    };
  }, [hoveredLine, lines, lineIssuesMap, targetCorrectionMap, lineBlockMap, language]);

  return (
    <div className="flex flex-col h-full bg-slate-950 border-r border-slate-800">
      
      {/* Editor Top Bar with Status, Consola, Preview & Action Buttons */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-1.5 gap-2 overflow-x-auto">
        
        {/* Left Side: Real-time Diagnostic Status Pill & Terminal Toggle */}
        <div className="flex items-center gap-2">
          {/* Real-time Diagnostic Status Pill (Clickable) */}
          <button
            onClick={() => {
              if (errorsCount > 0) {
                onOpenDiagnostics('errors');
                const firstErr = analysis?.issues.find((i) => i.type === 'error');
                if (firstErr && onSelectLine) {
                  onSelectLine(Math.min(firstErr.targetLine || firstErr.line || 1, lines.length));
                }
              } else if (missingCount > 0) {
                onOpenDiagnostics('missing');
                const firstMissing = analysis?.issues.find((i) => i.type === 'missing');
                if (firstMissing && onSelectLine) {
                  onSelectLine(Math.min(firstMissing.targetLine || firstMissing.line || 1, lines.length));
                }
              } else {
                onOpenDiagnostics('all');
              }
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
              isAnalyzing
                ? 'bg-indigo-950/40 text-indigo-300 border-indigo-800/50 animate-pulse'
                : errorsCount > 0
                ? 'bg-rose-950/50 text-rose-300 border-rose-800/60 hover:bg-rose-900/40'
                : missingCount > 0
                ? 'bg-amber-950/40 text-amber-300 border-amber-800/50 hover:bg-amber-900/40 ring-1 ring-amber-500/30'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50 hover:bg-emerald-900/40'
            }`}
            title="Ver diagnóstico detallado en ventana flotante"
          >
            {isAnalyzing ? (
              <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
            ) : errorsCount > 0 ? (
              <AlertCircle className="w-3 h-3 text-rose-400" />
            ) : missingCount > 0 ? (
              <Lightbulb className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            ) : (
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            )}

            <span className="hidden md:inline">
              {isAnalyzing
                ? 'Analizando...'
                : errorsCount > 0
                ? `${errorsCount} ${errorsCount === 1 ? 'Error' : 'Errores'} detectados`
                : missingCount > 0
                ? `${missingCount} Requisitos pendientes (Ver sugerencias)`
                : 'Código verificado'}
            </span>
            <span className="md:hidden">
              {errorsCount > 0 ? `${errorsCount} Error` : missingCount > 0 ? `${missingCount} Sugerencias` : 'En vivo'}
            </span>
          </button>

          {/* Terminal / Consola Button */}
          {onToggleTerminal && (
            <button
              onClick={onToggleTerminal}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                isTerminalOpen
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Abrir u ocultar consola de ejecución"
            >
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Consola</span>
              {hasTerminalOutput && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
              )}
            </button>
          )}

          {/* Predictive Code Suggestions Mode Toggle Button */}
          <button
            onClick={() => setIsPredictiveEnabled((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
              isPredictiveEnabled
                ? 'bg-indigo-600/20 text-indigo-200 border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title={
              isPredictiveEnabled
                ? 'Sugerencias predictivas activas en cada línea. Presiona Tab ⇥ para autocompletar. Clic para pausar.'
                : 'Activar autocompletado y sugerencias predictivas en cada línea'
            }
          >
            <Sparkles className={`w-3.5 h-3.5 ${isPredictiveEnabled ? 'text-indigo-400' : 'text-slate-600'}`} />
            <span className="hidden sm:inline">
              {isPredictiveEnabled ? 'Predictivo Sensei (Tab ⇥)' : 'Predictivo: Inactivo'}
            </span>
            <span className="sm:hidden">
              {isPredictiveEnabled ? 'Predictivo' : 'Off'}
            </span>
          </button>
        </div>

        {/* View Switcher for HTML/CSS: Code vs Live Preview */}
        {isWebLanguage && (
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => setActiveView('code')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                activeView === 'code'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>Código</span>
            </button>
            <button
              onClick={() => setActiveView('preview')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                activeView === 'preview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Vista Previa</span>
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          
          {/* Reset Code */}
          <button
            onClick={onResetFile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Restablecer plantilla original"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Copy Code */}
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Copiar código al portapapeles"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Request Formal Code Review */}
          <button
            onClick={onOpenCodeReview}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-all cursor-pointer shadow-sm"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Revisión Formal</span>
            <span className="sm:hidden">Auditar</span>
          </button>

          {/* Run Code Button */}
          <button
            onClick={onRunCode}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/30 transition-all cursor-pointer disabled:opacity-50"
            title="Ejecutar y validar (Ctrl + Enter o Cmd + Enter)"
          >
            {isExecuting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isWebLanguage ? 'Validar' : 'Ejecutar'}</span>
          </button>
        </div>

      </div>

      {/* Quick Interactive Suggestions Strip for Pending Tasks */}
      {missingIssues.length > 0 && !isAnalyzing && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-950/40 border-b border-amber-900/50 text-[11px] overflow-x-auto shrink-0 select-none">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold shrink-0">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Sugerencias ({missingIssues.length}):</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto py-0.5">
            {missingIssues.map((mIssue) => {
              const targetL = Math.min(mIssue.targetLine || mIssue.line || 1, lines.length);
              const isSelected = selectedLine === targetL;
              return (
                <div
                  key={mIssue.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border transition-all shrink-0 ${
                    isSelected
                      ? 'bg-amber-500/25 text-amber-100 border-amber-400 shadow-sm ring-1 ring-amber-400/50'
                      : 'bg-slate-900/90 text-amber-300 border-amber-800/50 hover:bg-amber-900/40'
                  }`}
                >
                  <button
                    onClick={() => {
                      if (onSelectLine) onSelectLine(targetL);
                      if (textareaRef.current) {
                        textareaRef.current.scrollTop = Math.max(0, (targetL - 3) * 24);
                      }
                    }}
                    className="flex items-center gap-1 font-semibold cursor-pointer hover:underline text-left"
                    title="Ir a la línea sugerida en el código"
                  >
                    <span className="font-mono text-amber-400 font-bold">Línea {targetL}:</span>
                    <span className="max-w-[190px] truncate">
                      {mIssue.title.replace(/^Requisito pendiente:\s*/i, '').replace(/^Sugerencia pendiente:\s*/i, '')}
                    </span>
                  </button>
                  {mIssue.fixSuggestion && (
                    <button
                      onClick={() => handleExecuteFix(mIssue)}
                      className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 shadow cursor-pointer transition-transform active:scale-95"
                      title={`Insertar directamente en la Línea ${targetL} del código`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>Insertar</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Docked Active Line Suggestion / Issue / Explainer Banner */}
      {selectedLine && selectedLine > 0 && inspectedDetails && (
        <div className={`px-4 py-2.5 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shrink-0 transition-all ${
          inspectedDetails.type === 'error'
            ? 'bg-rose-950/50 border-rose-800/70 text-rose-200'
            : inspectedDetails.type === 'missing'
            ? 'bg-amber-950/50 border-amber-800/70 text-amber-200'
            : 'bg-indigo-950/40 border-indigo-900/60 text-slate-200'
        }`}>
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border shrink-0 mt-0.5 ${
              inspectedDetails.type === 'error'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : inspectedDetails.type === 'missing'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
            }`}>
              Línea {selectedLine}
            </span>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white text-xs">
                  {inspectedDetails.title}
                </span>
                <span className="text-[11px] text-slate-300">
                  {inspectedDetails.purpose}
                </span>
              </div>
              <p className="text-[11px] text-slate-300/90 leading-relaxed font-sans">
                {inspectedDetails.detailedExplanation}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {inspectedDetails.fixSuggestion && (
              <>
                <button
                  onClick={() => handleExecuteFix(inspectedDetails.issue || {
                    id: `fix-${selectedLine}`,
                    title: inspectedDetails.title,
                    type: inspectedDetails.type === 'error' ? 'error' : 'missing',
                    explanation: inspectedDetails.purpose,
                    howToFix: inspectedDetails.detailedExplanation,
                    targetLine: selectedLine,
                    fixSuggestion: inspectedDetails.fixSuggestion,
                  })}
                  className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 shadow transition-all cursor-pointer ${
                    appliedFixId === (inspectedDetails.issue?.id || `fix-${selectedLine}`)
                      ? 'bg-emerald-400 text-slate-950'
                      : inspectedDetails.type === 'missing'
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-600/30'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-600/30'
                  }`}
                  title="Insertar o aplicar esta sugerencia directamente en las líneas del código"
                >
                  {appliedFixId === (inspectedDetails.issue?.id || `fix-${selectedLine}`) ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>¡Insertado!</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>
                        {inspectedDetails.type === 'missing' ? 'Insertar sugerencia en código' : 'Aplicar corrección'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleCopyFix(inspectedDetails.fixSuggestion!)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-semibold cursor-pointer flex items-center gap-1"
                  title="Copiar código de la sugerencia"
                >
                  {copiedFix ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedFix ? 'Copiado' : 'Copiar'}</span>
                </button>
              </>
            )}

            <button
              onClick={() => onSelectLine && onSelectLine(0)}
              className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer text-xs font-bold leading-none"
              title="Ocultar aviso"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Editor Body: Either Text Editor or Live Web Preview */}
      {activeView === 'preview' && isWebLanguage ? (
        <div className="flex-1 min-h-0 bg-white flex flex-col overflow-hidden relative">
          <div className="bg-slate-100 border-b border-slate-300 px-3 py-1 text-[11px] text-slate-600 flex items-center justify-between font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              Vista Previa en Vivo (Sandbox)
            </span>
            <span>index.html</span>
          </div>
          <iframe
            srcDoc={livePreviewHtml}
            title="Vista previa HTML/CSS"
            className="w-full flex-1 border-0 bg-white"
            sandbox="allow-scripts"
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex overflow-hidden relative font-mono text-xs">
          
          {/* Floating Line Hover & Inspector Card (Positioned alongside the hovered line, fully interactive and clear) */}
          {hoveredLine && hoveredLine > 0 && inspectedHoverDetails && (
            <div
              style={{
                top: Math.max(8, (hoveredLine - 1) * 24 - scrollTop + 8),
                left: 60,
              }}
              onMouseEnter={() => setHoveredLine(hoveredLine)}
              onMouseLeave={() => setHoveredLine(null)}
              className="absolute z-30 max-w-sm sm:max-w-md p-3.5 rounded-xl bg-slate-900/98 border border-slate-700 shadow-2xl backdrop-blur-md text-xs pointer-events-auto transition-all"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${
                    inspectedHoverDetails.type === 'error'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : inspectedHoverDetails.type === 'missing'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  }`}>
                    Línea {hoveredLine}
                  </span>
                  <span className="font-bold text-white text-xs truncate max-w-[220px]">
                    {inspectedHoverDetails.title}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      if (onSelectLine) onSelectLine(hoveredLine);
                      setHoveredLine(null);
                    }}
                    className="text-[10px] text-indigo-300 hover:text-white px-1.5 py-0.5 rounded bg-indigo-950/40 border border-indigo-800/40 cursor-pointer font-sans"
                    title="Fijar panel de explicación"
                  >
                    Fijar
                  </button>
                  <button
                    onClick={() => setHoveredLine(null)}
                    className="text-slate-400 hover:text-white p-0.5 rounded text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-1.5 font-sans">
                <p className="text-[11px] text-slate-200 font-medium">
                  {inspectedHoverDetails.purpose}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {inspectedHoverDetails.detailedExplanation}
                </p>

                {inspectedHoverDetails.fixSuggestion && (
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-800/80 mt-2">
                    <span className="text-[10px] text-amber-300 font-semibold font-mono flex items-center gap-1">
                      <Lightbulb className="w-3 h-3 text-amber-400" />
                      Sugerencia lista
                    </span>
                    <button
                      onClick={() => {
                        handleExecuteFix(inspectedHoverDetails.issue || {
                          id: `fix-${hoveredLine}`,
                          title: inspectedHoverDetails.title,
                          type: inspectedHoverDetails.type === 'error' ? 'error' : 'missing',
                          explanation: inspectedHoverDetails.purpose,
                          howToFix: inspectedHoverDetails.detailedExplanation,
                          targetLine: hoveredLine,
                          fixSuggestion: inspectedHoverDetails.fixSuggestion,
                        });
                        setHoveredLine(null);
                      }}
                      className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 shadow cursor-pointer transition-transform active:scale-95"
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>Insertar en Línea {hoveredLine}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Line Numbers Gutter with Real-Time Issue Dots, Pulsing Lightbulbs for Suggestions, and Block Bookmarks */}
          <div
            ref={gutterRef}
            onWheel={(e) => {
              if (textareaRef.current) {
                textareaRef.current.scrollTop += e.deltaY;
              }
            }}
            className="w-14 py-3 bg-slate-950 select-none text-slate-500 text-right pr-2 font-mono text-xs border-r border-slate-900 shrink-0 overflow-hidden"
          >
            {lines.map((_, i) => {
              const lineNum = i + 1;
              const issue = lineIssuesMap.get(lineNum);
              const targetIssue = targetCorrectionMap.get(lineNum);
              const block = lineBlockMap.get(lineNum);
              const isSelected = selectedLine === lineNum;
              const isHovered = hoveredLine === lineNum;
              const isCursorLine = cursorCoords.lineNumber === lineNum;
              const hasPredictiveHere = isCursorLine && isPredictiveEnabled && activePrediction && !isPredictiveDismissed;
              const isTargetCorrectionLine = targetIssue && targetIssue.targetLine === lineNum && targetIssue.line !== lineNum;
              const isMissingSuggestion = issue?.type === 'missing' || targetIssue?.type === 'missing';

              return (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredLine(lineNum)}
                  onMouseLeave={() => setHoveredLine(null)}
                  onClick={() => onSelectLine && onSelectLine(isSelected ? 0 : lineNum)}
                  className={`leading-6 flex items-center justify-end gap-1 px-1 cursor-pointer transition-colors relative ${
                    isSelected
                      ? 'bg-indigo-500/25 text-indigo-300 font-bold border-r-2 border-indigo-400'
                      : isHovered
                      ? 'bg-slate-800 text-white font-bold'
                      : hasPredictiveHere
                      ? 'bg-indigo-600/25 text-indigo-200 font-bold border-r-2 border-indigo-400'
                      : isMissingSuggestion
                      ? 'bg-amber-500/20 text-amber-300 font-bold border-r-2 border-amber-400 hover:bg-amber-500/30'
                      : issue?.type === 'error'
                      ? 'bg-rose-500/20 text-rose-300 font-bold border-r-2 border-rose-400'
                      : 'hover:text-slate-200'
                  }`}
                >
                  {/* Predictive Sparkle, Issue, or Correction Marker */}
                  {hasPredictiveHere ? (
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 animate-pulse" />
                  ) : isMissingSuggestion ? (
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
                  ) : isTargetCorrectionLine ? (
                    <Wrench className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                  ) : issue ? (
                    issue.type === 'error' ? (
                      <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 shadow-sm shadow-rose-500/50"></span>
                    ) : issue.type === 'warning' ? (
                      <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0"></span>
                    )
                  ) : block && block.lineStart === lineNum ? (
                    <BookOpen className="w-2.5 h-2.5 text-indigo-400/80 shrink-0" />
                  ) : null}
                  <span className="font-mono">{lineNum}</span>
                </div>
              );
            })}
          </div>

          {/* Code Textarea with synchronized onScroll, Ghost Text overlay and Sensei Copilot interactive bar */}
          <div className="flex-1 min-h-0 h-full relative overflow-hidden flex flex-col">
            {/* Active Line Soft Background Glow / Cursor Highlight */}
            {isPredictiveEnabled && (
              <div
                className="absolute left-0 right-0 pointer-events-none bg-indigo-500/[0.04] border-l-2 border-indigo-400/40 transition-all duration-75 z-0"
                style={{
                  top: Math.max(0, (cursorCoords.lineNumber - 1) * 24 - scrollTop + 12),
                  height: 24,
                }}
              />
            )}

            {/* Ghost Text Cursor Follower (Inline predictive hint behind/beside cursor) */}
            {isPredictiveEnabled && activePrediction && !isPredictiveDismissed && (
              <div
                className="pointer-events-none select-none absolute font-mono text-xs leading-6 whitespace-pre z-20 flex items-center gap-1.5 transition-all duration-75"
                style={{
                  top: Math.max(0, (cursorCoords.lineNumber - 1) * 24 - scrollTop + 12),
                  left: Math.max(12, 12 + cursorCoords.colIndex * 7.22),
                }}
              >
                <span className="text-indigo-400/85 italic bg-indigo-950/70 border border-indigo-500/30 px-1 py-0.2 rounded shadow-sm">
                  {activePrediction.completion.split('\n')[0]}
                </span>
                {activePrediction.multiLine && (
                  <span className="text-[10px] text-indigo-300 font-sans px-1 py-0.2 rounded bg-indigo-950/80 border border-indigo-700/50">
                    +{activePrediction.completion.split('\n').length - 1} líneas
                  </span>
                )}
                <span className="text-[10px] text-amber-300 font-sans font-semibold opacity-90 hidden sm:inline">
                  [Tab ⇥]
                </span>
              </div>
            )}

            {/* Floating Predictive Pill (Interactive Tab Button with Sensei branding) */}
            {isPredictiveEnabled && activePrediction && !isPredictiveDismissed && (
              <div
                style={{
                  top: Math.max(8, (cursorCoords.lineNumber - 1) * 24 - scrollTop + 38),
                  left: Math.min(Math.max(12, cursorCoords.colIndex * 7.22 + 12), 360),
                }}
                className="absolute z-30 flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/98 border border-indigo-500/60 shadow-2xl backdrop-blur-md text-xs animate-in fade-in duration-100"
              >
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                    {activePrediction.label}
                  </span>
                </div>

                <div className="h-3 w-px bg-slate-700 mx-0.5"></div>

                <code className="text-slate-200 font-mono text-[11px] max-w-[200px] truncate bg-slate-950/90 px-1.5 py-0.5 rounded border border-slate-800">
                  {activePrediction.completion.split('\n')[0]}
                </code>

                <button
                  onClick={() => handleAcceptPrediction(activePrediction)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] shadow-md shadow-indigo-600/30 cursor-pointer transition-transform active:scale-95"
                  title="Insertar sugerencia en esta línea (o pulsa la tecla Tab ⇥)"
                >
                  <span>Tab ⇥</span>
                  <span className="hidden sm:inline">Insertar</span>
                </button>

                <button
                  onClick={() => setIsPredictiveDismissed(true)}
                  className="text-slate-500 hover:text-slate-300 p-0.5 text-xs cursor-pointer font-bold"
                  title="Ocultar (Esc)"
                >
                  ✕
                </button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              onScroll={handleScroll}
              value={currentFile.content}
              onChange={(e) => {
                onCodeChange(e.target.value);
                setCursorIndex(e.target.selectionStart);
                setIsPredictiveDismissed(false);
              }}
              onSelect={(e) => {
                setCursorIndex(e.currentTarget.selectionStart);
                setIsPredictiveDismissed(false);
              }}
              onClick={(e) => {
                setCursorIndex(e.currentTarget.selectionStart);
                setIsPredictiveDismissed(false);
              }}
              onKeyUp={(e) => {
                setCursorIndex(e.currentTarget.selectionStart);
                setIsPredictiveDismissed(false);
              }}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              wrap="off"
              className="flex-1 min-h-0 h-full w-full p-3 bg-transparent text-slate-100 resize-none focus:outline-none font-mono text-xs leading-6 overflow-auto whitespace-pre selection:bg-indigo-500/30 relative z-10"
              placeholder="// Escribe aquí tu código..."
            />
          </div>
        </div>
      )}

      {/* Editor Footer Status Bar with Predictive Hint / Confirmation */}
      <div className="px-3 py-1 bg-slate-900/80 border-t border-slate-900 text-[11px] text-slate-400 flex items-center justify-between font-mono">
        <div className="flex items-center gap-3">
          <span>{language}</span>
          <span>{lines.length} líneas</span>
          {errorsCount > 0 ? (
            <span className="text-rose-400 font-semibold flex items-center gap-1">
              ● {errorsCount} {errorsCount === 1 ? 'error por corregir' : 'errores por corregir'}
            </span>
          ) : (
            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
              ✓ Sintaxis limpia
            </span>
          )}
        </div>
        <div>
          {justAcceptedPrediction ? (
            <span className="text-emerald-400 font-semibold flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              ¡Sugerencia predictiva insertada con éxito!
            </span>
          ) : isPredictiveEnabled && activePrediction && !isPredictiveDismissed ? (
            <span className="text-indigo-300 font-semibold flex items-center gap-1.5 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Línea {cursorCoords.lineNumber}: pulsa <kbd className="px-1.5 py-0.2 bg-indigo-950 border border-indigo-700/60 rounded text-[10px] text-white">Tab ⇥</kbd> para autocompletar
            </span>
          ) : (
            <div className="text-[10px] text-slate-400">
              Sugerencias predictivas en cada línea activas (Pulsa Tab ⇥ para autocompletar)
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
