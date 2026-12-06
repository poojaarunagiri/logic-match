import React from 'react';
import { Play, RotateCcw, FileText, Trash2, Lock, Sparkles } from 'lucide-react';

export const DEFAULT_EXAMPLE_RULES = `IF fire_detected == true THEN close_station = Central
IF station_blocked == true THEN reroute_passengers = North
IF platform_crowded > 80 THEN route_passengers = Exit`;

export function RuleEditor({
  ruleInput,
  setRuleInput,
  onAnalyze,
  onReset,
  isViewOnly = false,
  hasAnalyzed = false
}) {
  const handleLoadExample = () => {
    if (isViewOnly) return;
    setRuleInput(DEFAULT_EXAMPLE_RULES);
  };

  const handleClear = () => {
    if (isViewOnly) return;
    setRuleInput('');
  };

  const lineCount = (ruleInput || '').split('\n').length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Emergency Rule Input
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Specify formal condition-action rules using the syntax: <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700">IF condition THEN action</code>
          </p>
        </div>

        {/* View-Only Badge */}
        {isViewOnly && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>View Only Mode (Safety Manager)</span>
          </div>
        )}
      </div>

      {/* Editor Area */}
      <div className="p-5">
        {isViewOnly && (
          <div className="mb-3 p-3 bg-amber-50/80 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
            <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Audit Access Only:</strong> Safety Managers can inspect tokenization, syntax, semantic symbols, intermediate code, and optimization statistics, but cannot alter compiler input rules or trigger resets.
            </div>
          </div>
        )}

        <div className="relative font-mono text-xs sm:text-sm border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white">
          <textarea
            id="emergency-rule-editor"
            value={ruleInput}
            onChange={e => !isViewOnly && setRuleInput(e.target.value)}
            readOnly={isViewOnly}
            placeholder="Type your emergency rules here...
Example:
IF fire_detected == true THEN close_station = Central"
            rows={6}
            className={`w-full p-4 font-mono leading-relaxed resize-y focus:outline-hidden ${
              isViewOnly ? 'bg-slate-50 text-slate-600 cursor-not-allowed' : 'bg-white text-slate-900'
            }`}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>{lineCount} rule line{lineCount !== 1 ? 's' : ''}</span>
          <span className="text-[11px] text-slate-400">Supported keywords: IF, THEN • Operators: ==, !=, &gt;, &lt;, &gt;=, &lt;=</span>
        </div>

        {/* Buttons Toolbar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="load-example-btn"
              onClick={handleLoadExample}
              disabled={isViewOnly}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition shadow-xs ${
                isViewOnly
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300 hover:text-slate-900'
              }`}
              title="Load standard emergency test suite"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Load Example</span>
            </button>

            <button
              id="clear-rule-btn"
              onClick={handleClear}
              disabled={isViewOnly || !ruleInput}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition shadow-xs ${
                isViewOnly || !ruleInput
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 hover:bg-red-50 hover:text-red-700 border-slate-300'
              }`}
              title="Clear editor contents"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="reset-analysis-btn"
              onClick={onReset}
              disabled={isViewOnly || (!ruleInput && !hasAnalyzed)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition shadow-xs ${
                isViewOnly || (!ruleInput && !hasAnalyzed)
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-300'
              }`}
              title="Reset all inputs and compilation results"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Analysis</span>
            </button>

            <button
              id="analyze-rule-btn"
              onClick={onAnalyze}
              disabled={isViewOnly || !ruleInput.trim()}
              className={`flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-lg text-white transition shadow-sm ${
                isViewOnly || !ruleInput.trim()
                  ? 'bg-slate-300 cursor-not-allowed text-slate-500'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
              }`}
              title="Run lexical, syntax, semantic analysis, intermediate code, and optimization"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Analyze</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
