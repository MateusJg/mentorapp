import React, { useState } from 'react';
import {
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  Maximize2,
  Minimize2,
  Activity,
} from 'lucide-react';
import { ExecutionResult } from '../types';

interface TerminalOutputProps {
  executionResult: ExecutionResult | null;
  isExecuting: boolean;
  onClear: () => void;
  activeFileName: string;
  onClose?: () => void;
}

export const TerminalOutput: React.FC<TerminalOutputProps> = ({
  executionResult,
  isExecuting,
  onClear,
  activeFileName,
  onClose,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={`border-t border-slate-800 bg-slate-950 flex flex-col font-mono text-xs transition-all duration-200 ${
        isExpanded ? 'h-72' : 'h-48'
      }`}
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-slate-300 text-xs">
            Terminal / Consola de Ejecución
          </span>
          {executionResult && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                  executionResult.success
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}
              >
                {executionResult.success ? 'EXIT: 0 (OK)' : 'EXIT: 1 (ERROR)'}
              </span>

              {executionResult.engine && (
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-indigo-950/60 text-indigo-300 border border-indigo-800/50">
                  {executionResult.engine}
                </span>
              )}

              {executionResult.totalTests !== undefined && executionResult.totalTests > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                    executionResult.testsPassed === executionResult.totalTests
                      ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                      : 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
                  }`}
                >
                  Tests: {executionResult.testsPassed}/{executionResult.totalTests}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {executionResult?.executionTimeMs !== undefined && (
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mr-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{executionResult.executionTimeMs} ms</span>
            </div>
          )}

          <button
            onClick={onClear}
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors cursor-pointer"
            title="Limpiar consola"
          >
            <Trash2 className="w-3 h-3" />
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors cursor-pointer"
            title={isExpanded ? 'Minimizar' : 'Maximizar'}
          >
            {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer text-xs font-bold"
              title="Cerrar consola"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 p-3 overflow-y-auto space-y-1.5 leading-relaxed text-slate-300 select-text">
        {/* Simulated command header */}
        <div className="text-slate-500 flex items-center gap-1.5">
          <span className="text-indigo-400">➜</span>
          <span>devmentor run {activeFileName}</span>
        </div>

        {isExecuting && (
          <div className="text-amber-400 flex items-center gap-2 animate-pulse py-2">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            <span>Compilando y ejecutando en sandbox seguro...</span>
          </div>
        )}

        {!isExecuting && !executionResult && (
          <div className="text-slate-400 italic py-2">
            Presiona "Ejecutar" o Ctrl+Enter para compilar y correr tu solución.
          </div>
        )}

        {!isExecuting && executionResult && (
          <>
            {executionResult.pedagogicalNotice && (
              <div className="text-[11px] text-amber-300/80 bg-amber-950/30 border border-amber-900/40 rounded p-1.5 flex items-center gap-1.5 mb-1.5">
                <span className="text-amber-400">ℹ</span>
                <span>{executionResult.pedagogicalNotice}</span>
              </div>
            )}

            {executionResult.stdout && (
              <pre className="text-emerald-300/90 whitespace-pre-wrap font-mono">
                {executionResult.stdout}
              </pre>
            )}

            {executionResult.stderr && (
              <pre className="text-rose-400 whitespace-pre-wrap font-mono p-2 bg-rose-950/20 border border-rose-900/40 rounded mt-1">
                {executionResult.stderr}
              </pre>
            )}
          </>
        )}
      </div>

    </div>
  );
};
