import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Code2,
  Sparkles,
  Award,
  Terminal,
  Layers,
  MessageSquare,
  BookOpen,
  FolderGit2,
  ChevronRight,
  RefreshCw,
  Plus,
  AlertCircle,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ProjectRoadmap } from './components/ProjectRoadmap';
import { CodeEditor } from './components/CodeEditor';
import { TerminalOutput } from './components/TerminalOutput';
import { LiveDiagnosticsPanel } from './components/LiveDiagnosticsPanel';
import { TutorChat } from './components/TutorChat';
import { TutorSelectorModal } from './components/TutorSelectorModal';
import { CodeReviewModal } from './components/CodeReviewModal';
import { CustomProjectModal } from './components/CustomProjectModal';
import { TUTORS } from './data/tutors';
import { DEFAULT_PROJECTS } from './data/defaultProjects';
import { runInstantLocalAnalysis } from './utils/codeAnalysis';
import {
  TutorProfile,
  SkillLevel,
  SupportedLanguage,
  Project,
  ChatMessage,
  ExecutionResult,
  CodeReviewResult,
  ProjectMilestone,
  LiveAnalysisResult,
} from './types';

export default function App() {
  // Tutor & Preferences State
  const initialTutor = TUTORS[0];
  const [currentTutor, setCurrentTutor] = useState<TutorProfile>(initialTutor);
  const [isTutorChatOpen, setIsTutorChatOpen] = useState<boolean>(true);
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('HTML');
  const [currentLevel, setCurrentLevel] = useState<SkillLevel>('Básico');

  // Projects Catalog & Active Project
  const [projectsList, setProjectsList] = useState<Project[]>(DEFAULT_PROJECTS);
  const [currentProject, setCurrentProject] = useState<Project>(DEFAULT_PROJECTS[0]);
  const [activeMilestoneId, setActiveMilestoneId] = useState<number>(1);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  // Files in Code Editor
  const [files, setFiles] = useState(DEFAULT_PROJECTS[0].files);
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);

  // Collapsible Terminal & Diagnostics Modal State
  const [isTerminalOpen, setIsTerminalOpen] = useState<boolean>(false);
  const [isDiagnosticsModalOpen, setIsDiagnosticsModalOpen] = useState<boolean>(false);
  const [diagnosticsFilterTab, setDiagnosticsFilterTab] = useState<'all' | 'errors' | 'missing' | 'explainer'>('all');

  // Terminal & Code Execution
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  // Real-Time Live Analysis (What is wrong, what is missing, line & block explainer)
  const [liveAnalysis, setLiveAnalysis] = useState<LiveAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const analysisDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Formal Code Review
  const [codeReviewResult, setCodeReviewResult] = useState<CodeReviewResult | null>(null);
  const [isReviewLoading, setIsReviewLoading] = useState<boolean>(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);

  // Chat Conversation
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Audio Speech (TTS)
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingSpeechId, setLoadingSpeechId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Modals
  const [isTutorModalOpen, setIsTutorModalOpen] = useState(false);
  const [isCustomProjectModalOpen, setIsCustomProjectModalOpen] = useState(false);

  // Mobile Tab Switcher
  const [mobileTab, setMobileTab] = useState<'editor' | 'roadmap' | 'chat'>('editor');

  // Function to run Real-Time Analysis
  const performLiveAnalysis = useCallback(async (codeToAnalyze: string, fileToAnalyze: string) => {
    try {
      setIsAnalyzing(true);
      const activeMilestone = currentProject.milestones.find((m) => m.id === activeMilestoneId);

      const res = await fetch('/api/tutors/analyze-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: currentTutor.id,
          language: currentProject.language,
          code: codeToAnalyze,
          fileName: fileToAnalyze,
          milestoneTitle: activeMilestone?.title || 'Hito en curso',
          milestoneTasks: activeMilestone?.tasks || [],
        }),
      });

      const data = await res.json();
      if (data.success && data.analysis) {
        setLiveAnalysis(data.analysis);
      }
    } catch (err) {
      console.error('Error during live analysis:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentTutor.id, currentProject.language, currentProject.milestones, activeMilestoneId]);

  // When language or level changes, select or find best matching project
  useEffect(() => {
    const match = projectsList.find(
      (p) => p.language.toLowerCase() === currentLanguage.toLowerCase() && p.level === currentLevel
    );

    if (match) {
      loadProject(match);
    } else {
      const langMatch = projectsList.find(
        (p) => p.language.toLowerCase() === currentLanguage.toLowerCase()
      );
      if (langMatch) {
        loadProject(langMatch);
      }
    }

    // Pick specialist tutor if current tutor does not support this language
    if (!currentTutor.languages.includes(currentLanguage)) {
      const bestTutor = TUTORS.find((t) => t.languages.includes(currentLanguage)) || TUTORS[0];
      setCurrentTutor(bestTutor);
    }
  }, [currentLanguage, currentLevel]);

  // Load a project into workspace
  const loadProject = (project: Project) => {
    setCurrentProject(project);
    setFiles(project.files);
    setActiveFileIndex(0);
    setActiveMilestoneId(project.milestones[0]?.id || 1);
    setExecutionResult(null);

    const tutor = TUTORS.find((t) => t.id === project.tutorId) || currentTutor;
    setCurrentTutor(tutor);

    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'tutor',
        content: `¡Bienvenido al proyecto "${project.title}" (${project.level}) en ${project.language}!\n\nSoy ${tutor.name}, tu mentor personal para este reto. He configurado el Inspector en Tiempo Real para avisarte exactamente qué está mal, qué está faltando y qué función cumple cada bloque de código mientras programas.\n\nComienza revisando el Hito 1. ¡Adelante!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    // Initial analysis on load
    if (project.files[0]) {
      performLiveAnalysis(project.files[0].content, project.files[0].name);
    }
  };

  // Trigger analysis when milestone changes
  useEffect(() => {
    const currentF = files[activeFileIndex] || files[0];
    if (currentF) {
      performLiveAnalysis(currentF.content, currentF.name);
    }
  }, [activeMilestoneId]);

  // Switch Milestone
  const handleSelectMilestone = (milestoneId: number) => {
    setActiveMilestoneId(milestoneId);
  };

  // Toggle task checkbox
  const handleToggleTaskComplete = (milestoneId: number, taskIndex: number) => {
    const key = `${milestoneId}-${taskIndex}`;
    setCompletedTasks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Ask tutor about specific milestone
  const handleAskTutorAboutMilestone = (milestone: ProjectMilestone) => {
    setMobileTab('chat');
    handleSendMessage(
      `Profesor ${currentTutor.name}, ¿cómo puedo estructurar y resolver el hito: "${milestone.title}"? Por favor dime qué está faltando y explícame las funciones clave sin darme la solución hecha.`
    );
  };

  // Code change in active file with debounced real-time analysis
  const handleCodeChange = (newContent: string) => {
    setFiles((prev) => {
      const updated = [...prev];
      if (updated[activeFileIndex]) {
        updated[activeFileIndex] = {
          ...updated[activeFileIndex],
          content: newContent,
        };
      }
      return updated;
    });

    // 1. Immediately run instant client-side deterministic check (< 1ms)
    const activeMilestone = currentProject.milestones.find((m) => m.id === activeMilestoneId);
    const instantCheck = runInstantLocalAnalysis(newContent, currentProject.language, activeMilestone?.tasks || []);

    // Immediately update live analysis so manual corrections are detected and reflected instantly in UI
    setLiveAnalysis((prev) => {
      const prevBlockExplanations = prev?.blockExplanations || [];
      return {
        hasErrors: instantCheck.hasErrors,
        summary: instantCheck.hasErrors
          ? `Se detectaron ${instantCheck.issues.filter((i) => i.type === 'error').length} observaciones de sintaxis.`
          : instantCheck.missingElements.length > 0
          ? `Sintaxis limpia. Quedan ${instantCheck.missingElements.length} requisitos pendientes.`
          : '✓ ¡Código limpio y correcto! Todos los requisitos del hito cumplidos.',
        issues: instantCheck.issues,
        missingElements: instantCheck.missingElements,
        blockExplanations: prevBlockExplanations,
        isFallback: prev?.isFallback ?? false,
      };
    });

    // 2. Clear previous timer and set faster debounce (400ms) for snappy full analysis
    if (analysisDebounceTimer.current) {
      clearTimeout(analysisDebounceTimer.current);
    }

    analysisDebounceTimer.current = setTimeout(() => {
      const activeFile = files[activeFileIndex] || files[0];
      performLiveAnalysis(newContent, activeFile?.name || 'main');
    }, 400);
  };

  // Fast scoped fix verification: verifies ONLY the corrected line/range (< 50ms) instead of re-analyzing the entire code file
  const performFastFixVerification = async (
    newContent: string,
    targetLine: number,
    fixSuggestion: string,
    issueId?: string
  ) => {
    try {
      const activeMilestone = currentProject.milestones.find((m) => m.id === activeMilestoneId);
      const res = await fetch('/api/tutors/verify-fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: currentProject.language,
          code: newContent,
          targetLine,
          fixSuggestion,
          issueId,
          milestoneTasks: activeMilestone?.tasks || [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setLiveAnalysis((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            summary: data.summary || `✓ Línea ${targetLine} corregida y verificada con éxito.`,
          };
        });
      }
    } catch (err) {
      console.warn('Fast fix verification failed, keeping optimistic state:', err);
    }
  };

  // Directly execute/apply proposed fix to the active code file with scoped fast checking
  const handleApplyFix = (
    fixSuggestion: string,
    targetLine?: number,
    actionType?: string,
    issueId?: string
  ) => {
    const activeFile = files[activeFileIndex] || files[0];
    if (!activeFile) return;

    const fileLines = activeFile.content.split('\n');
    const targetIdx = targetLine && targetLine > 0 ? targetLine - 1 : 0;
    const targetLineNum = targetLine && targetLine > 0 ? targetLine : 1;

    // Check if target line had indentation to preserve it cleanly
    const existingLine = fileLines[targetIdx] ?? '';
    const leadingMatch = existingLine.match(/^(\s+)/);
    const existingIndent = leadingMatch ? leadingMatch[1] : '';

    let formattedFix = fixSuggestion;
    if (existingIndent && !/^\s/.test(fixSuggestion)) {
      formattedFix = fixSuggestion
        .split('\n')
        .map((l) => (l.trim().length > 0 ? existingIndent + l : l))
        .join('\n');
    }

    const isInsertion =
      actionType &&
      /insertar|agregar|añadir/i.test(actionType) &&
      !/reemplazar|modificar|cambiar/i.test(actionType);

    if (isInsertion) {
      if (targetIdx >= fileLines.length) {
        fileLines.push(formattedFix);
      } else {
        fileLines.splice(targetIdx, 0, formattedFix);
      }
    } else {
      if (targetIdx < fileLines.length) {
        fileLines[targetIdx] = formattedFix;
      } else {
        fileLines.push(formattedFix);
      }
    }

    const updatedContent = fileLines.join('\n');

    // 1. Immediately apply the update to the active file
    setFiles((prev) => {
      const updated = [...prev];
      if (updated[activeFileIndex]) {
        updated[activeFileIndex] = {
          ...updated[activeFileIndex],
          content: updatedContent,
        };
      }
      return updated;
    });

    // 2. Cancel any pending slow debounce full-file analysis
    if (analysisDebounceTimer.current) {
      clearTimeout(analysisDebounceTimer.current);
    }

    // 3. Instant Optimistic Clearance: immediately remove the resolved issue and matching missing elements from live diagnostics
    setLiveAnalysis((prev) => {
      if (!prev) return prev;
      const filteredIssues = prev.issues.filter((i) => {
        if (issueId && i.id === issueId) return false;
        if (i.targetLine === targetLineNum || i.line === targetLineNum) return false;
        return true;
      });

      const removedIssue = prev.issues.find(
        (i) => (issueId && i.id === issueId) || i.targetLine === targetLineNum || i.line === targetLineNum
      );

      const filteredMissingElements = prev.missingElements.filter((elem) => {
        if (
          removedIssue &&
          (elem.toLowerCase().includes(removedIssue.title.toLowerCase()) ||
            removedIssue.title.toLowerCase().includes(elem.toLowerCase()))
        ) {
          return false;
        }
        return true;
      });

      return {
        ...prev,
        hasErrors: filteredIssues.some((i) => i.type === 'error'),
        issues: filteredIssues,
        missingElements: filteredMissingElements,
        summary: filteredIssues.length > 0
          ? `✓ Aplicado en Línea ${targetLineNum}. Quedan ${filteredIssues.length} observaciones pendientes.`
          : `✓ ¡Línea ${targetLineNum} completada con éxito! Sin errores de sintaxis en esta sección.`,
      };
    });

    if (targetLine) {
      setSelectedLine(targetLine);
    }

    // 4. Fast scoped verification: verify ONLY the modified line/section (< 50ms) without slow whole-file re-analysis
    performFastFixVerification(updatedContent, targetLineNum, formattedFix, issueId);
  };

  const handleOpenDiagnostics = (tab: 'all' | 'errors' | 'missing' | 'explainer' = 'all') => {
    setDiagnosticsFilterTab(tab);
    setIsDiagnosticsModalOpen(true);
    if (tab === 'missing') {
      const firstMissing = liveAnalysis?.issues.find((i) => i.type === 'missing');
      if (firstMissing) {
        setSelectedLine(firstMissing.targetLine || firstMissing.line || 1);
      }
    } else if (tab === 'errors') {
      const firstError = liveAnalysis?.issues.find((i) => i.type === 'error');
      if (firstError) {
        setSelectedLine(firstError.targetLine || firstError.line || 1);
      }
    }
  };

  const handleFindSuggestionForTask = (task: string) => {
    handleOpenDiagnostics('missing');
    const matching = liveAnalysis?.issues.find(
      (i) =>
        i.title.toLowerCase().includes(task.toLowerCase()) ||
        task.toLowerCase().includes(i.title.toLowerCase())
    );
    if (matching) {
      setSelectedLine(matching.targetLine || matching.line || 1);
    }
  };

  // Reset active file to original content from project definition
  const handleResetFile = () => {
    const orig = currentProject.files[activeFileIndex];
    if (orig) {
      handleCodeChange(orig.content);
    }
  };

  // Run Code
  const handleRunCode = async () => {
    try {
      setIsExecuting(true);
      setIsTerminalOpen(true); // Automatically open terminal drawer to show execution output
      const activeFile = files[activeFileIndex] || files[0];

      const res = await fetch('/api/tutors/execute-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: currentProject.language,
          code: activeFile.content,
        }),
      });

      const data = await res.json();
      setExecutionResult({
        success: data.success,
        stdout: data.stdout || '',
        stderr: data.stderr || '',
        executionTimeMs: data.executionTimeMs || 0,
        isSimulated: data.isSimulated,
        engine: data.engine,
        pedagogicalNotice: data.pedagogicalNotice,
        testsPassed: data.testsPassed,
        totalTests: data.totalTests,
      });

      // Also refresh live analysis immediately after run
      performLiveAnalysis(activeFile.content, activeFile.name);
    } catch (err: any) {
      setExecutionResult({
        success: false,
        stdout: '',
        stderr: err.message || 'Error de conexión al ejecutar el código.',
        executionTimeMs: 0,
      });
    } finally {
      setIsExecuting(false);
    }
  };

  // Formal Code Review
  const handleOpenCodeReview = async () => {
    setIsReviewModalOpen(true);
    setIsReviewLoading(true);

    try {
      const activeFile = files[activeFileIndex] || files[0];
      const activeMilestone = currentProject.milestones.find((m) => m.id === activeMilestoneId);

      const res = await fetch('/api/tutors/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: currentTutor.id,
          code: activeFile.content,
          language: currentProject.language,
          level: currentProject.level,
          projectTitle: currentProject.title,
          milestoneDescription: activeMilestone?.description || '',
        }),
      });

      const data = await res.json();
      if (data.success && data.review) {
        setCodeReviewResult(data.review);
      }
    } catch (err) {
      console.error('Error during code review:', err);
    } finally {
      setIsReviewLoading(false);
    }
  };

  // Send message to Tutor in chat
  const handleSendMessage = async (userText: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const activeFile = files[activeFileIndex] || files[0];
      const activeMilestone = currentProject.milestones.find((m) => m.id === activeMilestoneId);

      const res = await fetch('/api/tutors/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: currentTutor.id,
          userMessage: userText,
          chatHistory: chatMessages.slice(-6),
          currentCode: activeFile?.content || '',
          language: currentProject.language,
          userLevel: currentProject.level,
          activeFile: activeFile?.name || 'main.py',
          projectContext: {
            title: currentProject.title,
            milestone: activeMilestone?.title || 'Hito en curso',
          },
        }),
      });

      const data = await res.json();

      if (data.success && data.reply) {
        const tutorReply: ChatMessage = {
          id: `tutor-${Date.now()}`,
          role: 'tutor',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, tutorReply]);
      }
    } catch (err: any) {
      console.error('Error in chat:', err);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Play Speech (TTS via Gemini)
  const handlePlaySpeech = async (messageId: string, text: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (playingMessageId === messageId) {
      setPlayingMessageId(null);
      return;
    }

    try {
      setLoadingSpeechId(messageId);

      const res = await fetch('/api/tutors/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: currentTutor.voice,
          tutorName: currentTutor.name,
        }),
      });

      const data = await res.json();
      if (data.success && data.audioData) {
        const audio = new Audio(data.audioData);
        audio.onended = () => {
          setPlayingMessageId(null);
          audioRef.current = null;
        };
        audio.play();
        audioRef.current = audio;
        setPlayingMessageId(messageId);
      }
    } catch (err) {
      console.error('Speech error:', err);
    } finally {
      setLoadingSpeechId(null);
    }
  };

  // When a new custom project is created
  const handleProjectCreated = (newProject: Project, tutor: TutorProfile) => {
    setProjectsList((prev) => [newProject, ...prev]);
    setCurrentLanguage(newProject.language as SupportedLanguage);
    setCurrentLevel(newProject.level);
    setCurrentTutor(tutor);
    loadProject(newProject);
  };

  const errorsCount = liveAnalysis?.issues.filter((i) => i.type === 'error').length || 0;
  const missingCount =
    (liveAnalysis?.missingElements.length || 0) +
    (liveAnalysis?.issues.filter((i) => i.type === 'missing').length || 0);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      
      {/* Top Navigation */}
      <Navbar
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        currentLevel={currentLevel}
        onLevelChange={setCurrentLevel}
        currentTutor={currentTutor}
        onOpenTutorModal={() => setIsTutorModalOpen(true)}
        onOpenNewProjectModal={() => setIsCustomProjectModalOpen(true)}
        completedMilestonesCount={
          currentProject.milestones.filter((m) =>
            m.tasks.every((_, idx) => completedTasks[`${m.id}-${idx}`])
          ).length
        }
        totalMilestonesCount={currentProject.milestones.length}
        isTutorChatOpen={isTutorChatOpen}
        onToggleTutorChat={() => setIsTutorChatOpen((prev) => !prev)}
      />

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden flex border-b border-slate-800 bg-slate-900/90 text-xs font-semibold">
        <button
          onClick={() => setMobileTab('editor')}
          className={`flex-1 py-2 text-center transition-colors ${
            mobileTab === 'editor'
              ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-950/60'
              : 'text-slate-400'
          }`}
        >
          Editor & Diagnóstico
        </button>
        <button
          onClick={() => setMobileTab('roadmap')}
          className={`flex-1 py-2 text-center transition-colors ${
            mobileTab === 'roadmap'
              ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-950/60'
              : 'text-slate-400'
          }`}
        >
          Hitos ({currentProject.milestones.length})
        </button>
        <button
          onClick={() => {
            setMobileTab('chat');
            setIsTutorChatOpen(true);
          }}
          className={`flex-1 py-2 text-center transition-colors ${
            mobileTab === 'chat'
              ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-950/60'
              : 'text-slate-400'
          }`}
        >
          Tutor (Sensei)
        </button>
      </div>

      {/* Main Workspace Layout */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Column: Project Milestones Roadmap */}
        <aside
          className={`w-full lg:w-80 shrink-0 h-full ${
            mobileTab === 'roadmap' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ProjectRoadmap
            project={currentProject}
            activeMilestoneId={activeMilestoneId}
            onSelectMilestone={handleSelectMilestone}
            onToggleTaskComplete={handleToggleTaskComplete}
            completedTasks={completedTasks}
            onAskTutorAboutMilestone={handleAskTutorAboutMilestone}
            onFindSuggestionForTask={handleFindSuggestionForTask}
          />
        </aside>

        {/* Center Column: Full-Height Code Editor + Collapsible Execution Terminal */}
        <section
          className={`flex-1 flex flex-col h-full overflow-hidden ${
            mobileTab === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              files={files}
              activeFileIndex={activeFileIndex}
              onSelectFile={setActiveFileIndex}
              onCodeChange={handleCodeChange}
              onRunCode={handleRunCode}
              onOpenCodeReview={handleOpenCodeReview}
              onResetFile={handleResetFile}
              isExecuting={isExecuting}
              language={currentProject.language}
              analysis={liveAnalysis}
              isAnalyzing={isAnalyzing}
              onOpenDiagnostics={handleOpenDiagnostics}
              selectedLine={selectedLine}
              onSelectLine={(l) => setSelectedLine(l)}
              onApplyFix={handleApplyFix}
              isTerminalOpen={isTerminalOpen}
              onToggleTerminal={() => setIsTerminalOpen((prev) => !prev)}
              hasTerminalOutput={!!executionResult?.stdout || !!executionResult?.stderr}
              milestoneTasks={
                currentProject.milestones.find((m) => m.id === activeMilestoneId)?.tasks || []
              }
              milestoneTitle={
                currentProject.milestones.find((m) => m.id === activeMilestoneId)?.title || ''
              }
            />
          </div>

          {/* Collapsible Execution Terminal (Opens on execution or via top "Consola" button) */}
          {isTerminalOpen && (
            <div className="shrink-0 animate-in slide-in-from-bottom duration-150">
              <TerminalOutput
                executionResult={executionResult}
                isExecuting={isExecuting}
                onClear={() => setExecutionResult(null)}
                onClose={() => setIsTerminalOpen(false)}
                activeFileName={files[activeFileIndex]?.name || 'main'}
              />
            </div>
          )}
        </section>

        {/* Right Column: Personal Professor Hub & Live Chat */}
        {isTutorChatOpen && (
          <aside
            className={`w-full lg:w-96 shrink-0 h-full border-l border-slate-800 ${
              mobileTab === 'chat' ? 'block' : 'hidden lg:block'
            }`}
          >
            <TutorChat
              tutor={currentTutor}
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              isLoading={isChatLoading}
              onPlaySpeech={handlePlaySpeech}
              playingMessageId={playingMessageId}
              loadingSpeechId={loadingSpeechId}
              onClose={() => setIsTutorChatOpen(false)}
            />
          </aside>
        )}

        {/* Floating Toggle Button when Tutor Chat is hidden on desktop */}
        {!isTutorChatOpen && (
          <button
            onClick={() => setIsTutorChatOpen(true)}
            className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-20 bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-3.5 rounded-l-xl shadow-xl border border-r-0 border-indigo-400/40 flex-col items-center gap-1.5 transition-all cursor-pointer group hover:pl-3"
            title="Abrir chat con Sensei"
          >
            <MessageSquare className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold tracking-wider [writing-mode:vertical-lr] rotate-180">
              Sensei
            </span>
          </button>
        )}

      </main>

      {/* Tutor Profile & Selection Modal */}
      <TutorSelectorModal
        isOpen={isTutorModalOpen}
        onClose={() => setIsTutorModalOpen(false)}
        tutors={TUTORS}
        currentTutor={currentTutor}
        onSelectTutor={(tutor) => {
          setCurrentTutor(tutor);
          setChatMessages((prev) => [
            ...prev,
            {
              id: `switch-${Date.now()}`,
              role: 'tutor',
              content: `¡Hola! A partir de ahora seré tu profesor personal. He revisado tu avance en "${currentProject.title}". Mi enfoque es ${tutor.methodology.toLowerCase()} Cuéntame, ¿en qué punto del código nos enfocamos?`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        }}
      />

      {/* Code Review Modal */}
      <CodeReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        reviewResult={codeReviewResult}
        isLoading={isReviewLoading}
        tutor={currentTutor}
        projectTitle={currentProject.title}
      />

      {/* Custom Project Modal */}
      <CustomProjectModal
        isOpen={isCustomProjectModalOpen}
        onClose={() => setIsCustomProjectModalOpen(false)}
        tutors={TUTORS}
        currentLanguage={currentLanguage}
        currentLevel={currentLevel}
        onProjectCreated={handleProjectCreated}
      />

      {/* Real-time Diagnostics Inspector Modal */}
      {isDiagnosticsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl max-h-[88vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-white text-sm">
                  Inspector y Diagnóstico en Tiempo Real
                </h3>
                <span className="text-xs text-slate-400 hidden sm:inline">
                  — Tutor activo: <strong className="text-slate-300">{currentTutor.name}</strong>
                </span>
              </div>
              <button
                onClick={() => setIsDiagnosticsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer text-sm font-bold"
                title="Cerrar diagnóstico"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden">
              <LiveDiagnosticsPanel
                analysis={liveAnalysis}
                isAnalyzing={isAnalyzing}
                onRefreshAnalysis={() => {
                  const activeF = files[activeFileIndex] || files[0];
                  if (activeF) performLiveAnalysis(activeF.content, activeF.name);
                }}
                onApplyFix={(fix, targetL, actionType, issueId) => {
                  handleApplyFix(fix, targetL, actionType, issueId);
                  setIsDiagnosticsModalOpen(false);
                }}
                selectedLine={selectedLine || undefined}
                onSelectLine={(l) => {
                  setSelectedLine(l);
                  setIsDiagnosticsModalOpen(false);
                }}
                activeTab={diagnosticsFilterTab}
                onTabChange={setDiagnosticsFilterTab}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
