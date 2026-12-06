import React, { useState, useEffect } from 'react';
import { RuleEditor, DEFAULT_EXAMPLE_RULES } from '../components/RuleEditor';
import { TokenTable } from '../components/TokenTable';
import { SyntaxAnalysis } from '../components/SyntaxAnalysis';
import { SemanticAnalysis } from '../components/SemanticAnalysis';
import { IntermediateCode } from '../components/IntermediateCode';
import { Optimization } from '../components/Optimization';

import { tokenizeInput } from '../utils/lexer';
import { parseSyntax } from '../utils/parser';
import { performSemanticAnalysis } from '../utils/semanticAnalyzer';
import { generateIntermediateCode } from '../utils/intermediateCode';
import { optimizeCode } from '../utils/optimizer';
import { ROLES } from '../utils/auth';
import { AlertCircle, Terminal } from 'lucide-react';

export function Compiler({ currentUser, initialRuleText, onApplyToRoute, targetSection }) {
  const isSafetyManager = currentUser?.role === ROLES.SAFETY_MANAGER;

  // Editor rule state
  const [ruleInput, setRuleInput] = useState(initialRuleText || DEFAULT_EXAMPLE_RULES);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [inputError, setInputError] = useState('');

  // Compiler Pipeline States
  const [tokensData, setTokensData] = useState({ tokens: [], errors: [] });
  const [syntaxResult, setSyntaxResult] = useState(null);
  const [semanticResult, setSemanticResult] = useState(null);
  const [intermediateResult, setIntermediateResult] = useState(null);
  const [optimizationResult, setOptimizationResult] = useState(null);

  // Active module view filter tab
  const [activeTab, setActiveTab] = useState(targetSection || 'all');

  // Synchronize active tab whenever targetSection changes from navigation
  useEffect(() => {
    if (targetSection) {
      if (['module1', 'module2', 'module3', 'all'].includes(targetSection)) {
        setActiveTab(targetSection);
      } else if (targetSection === 'lexical' || targetSection === 'syntax') {
        setActiveTab('module1');
      } else if (targetSection === 'semantic' || targetSection === 'intermediate') {
        setActiveTab('module2');
      } else if (targetSection === 'optimization') {
        setActiveTab('module3');
      }
    }
  }, [targetSection]);

  // Core Compiler Analysis Execution
  const runCompilation = (textToAnalyze) => {
    setInputError('');

    const text = (textToAnalyze !== undefined ? textToAnalyze : ruleInput).trim();
    if (!text) {
      setInputError('Please enter an emergency rule.');
      setHasAnalyzed(false);
      setTokensData({ tokens: [], errors: [] });
      setSyntaxResult(null);
      setSemanticResult(null);
      setIntermediateResult(null);
      setOptimizationResult(null);
      return;
    }

    // 1. Lexical Analysis
    const lexOutput = tokenizeInput(text);
    setTokensData({ tokens: lexOutput.tokens, errors: lexOutput.errors });

    // 2. Syntax Analysis
    const synOutput = parseSyntax(lexOutput.tokens);
    setSyntaxResult(synOutput);

    if (!synOutput.isValid || synOutput.rules.length === 0) {
      setSemanticResult(null);
      setIntermediateResult(null);
      setOptimizationResult(null);
      setHasAnalyzed(true);
      return;
    }

    // 3. Semantic Analysis
    const semOutput = performSemanticAnalysis(synOutput.rules);
    setSemanticResult(semOutput);

    if (!semOutput.isValid) {
      setIntermediateResult(null);
      setOptimizationResult(null);
      setHasAnalyzed(true);
      return;
    }

    // 4. Intermediate Code Generation (3AC)
    const irOutput = generateIntermediateCode(synOutput.rules);
    setIntermediateResult(irOutput);

    // 5. Code Optimization
    const optOutput = optimizeCode(irOutput);
    setOptimizationResult(optOutput);

    setHasAnalyzed(true);
  };

  // Run initial compile on load so user or Safety Manager immediately sees results
  useEffect(() => {
    runCompilation(ruleInput);
  }, []);

  // Handle Reset Analysis
  const handleResetAnalysis = () => {
    if (isSafetyManager) return;
    setRuleInput('');
    setInputError('');
    setHasAnalyzed(false);
    setTokensData({ tokens: [], errors: [] });
    setSyntaxResult(null);
    setSemanticResult(null);
    setIntermediateResult(null);
    setOptimizationResult(null);
  };

  const handleAnalyzeClick = () => {
    if (isSafetyManager) return;
    runCompilation(ruleInput);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Section Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Compiler Workspace
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            End-to-end multi-phase compiler verifying formal emergency directives down to optimized intermediate representation.
          </p>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Modules
          </button>
          <button
            onClick={() => setActiveTab('module1')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'module1'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Module 1: Lex &amp; Syntax
          </button>
          <button
            onClick={() => setActiveTab('module2')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'module2'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Module 2: Semantics &amp; 3AC
          </button>
          <button
            onClick={() => setActiveTab('module3')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'module3'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Module 3: Optimization
          </button>
        </div>
      </div>

      {/* Input Error Message */}
      {inputError && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{inputError}</span>
        </div>
      )}

      {/* Emergency Rule Input Editor */}
      <RuleEditor
        ruleInput={ruleInput}
        setRuleInput={setRuleInput}
        onAnalyze={handleAnalyzeClick}
        onReset={handleResetAnalysis}
        isViewOnly={isSafetyManager}
        hasAnalyzed={hasAnalyzed}
      />

      {/* Compiler Output Phases */}
      {(activeTab === 'all' || activeTab === 'module1') && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 pt-2">
            <span className="w-2 h-2 rounded-full bg-purple-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-900">
              Module 1 — Lexical &amp; Syntax Analysis Phase
            </h2>
          </div>
          <TokenTable tokens={tokensData.tokens} errors={tokensData.errors} />
          <SyntaxAnalysis syntaxResult={syntaxResult} />
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'module2') && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 pt-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-900">
              Module 2 — Semantic Analysis &amp; Intermediate Code Phase
            </h2>
          </div>
          <SemanticAnalysis semanticResult={semanticResult} />
          <IntermediateCode
            intermediateResult={intermediateResult}
            onApplyToRoute={onApplyToRoute}
          />
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'module3') && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 pt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-900">
              Module 3 — Code Optimization Phase
            </h2>
          </div>
          <Optimization optimizationResult={optimizationResult} />
        </div>
      )}
    </div>
  );
}
