import React, { useState } from 'react';
import { Copy, Check, Terminal, ExternalLink } from 'lucide-react';

export function IntermediateCode({ intermediateResult, onApplyToRoute }) {
  const [copied, setCopied] = useState(false);

  if (!intermediateResult || !intermediateResult.codeText) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 text-center text-slate-400 text-sm">
        <Terminal className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p>Intermediate Code Generation (ICG) pending.</p>
        <p className="text-xs text-slate-400 mt-1">Generates linear Three-Address Code (3AC) quadruples upon semantic validation.</p>
      </div>
    );
  }

  const { codeText, instructions = [], ruleIRs = [] } = intermediateResult;

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(codeText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      // Fallback for sandboxed or insecure environments
      try {
        const ta = document.createElement('textarea');
        ta.value = codeText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch (err) {
        // Ignore fallback failure
      }
    }
  };

  // Check if any rule targets a station action for routing integration
  const routingRule = ruleIRs.find(ir =>
    ['close_station', 'reroute_passengers', 'route_passengers'].includes(ir.action.variable)
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-blue-600" />
          <h3 className="text-base font-bold text-slate-900">
            Module 2 — Intermediate Code Generation (3AC)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {copied && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md animate-fade-in flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Code copied successfully.
            </span>
          )}

          <button
            id="copy-intermediate-code-btn"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition shadow-xs"
            title="Copy intermediate code to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Code Display Panel */}
        <div className="relative rounded-lg bg-slate-900 text-slate-100 p-4 font-mono text-xs sm:text-sm overflow-x-auto shadow-inner">
          <div className="text-[11px] text-slate-400 mb-2 border-b border-slate-800 pb-1.5 flex items-center justify-between">
            <span>Three-Address Code (3AC) Quadruples Representation</span>
            <span>{instructions.length} instructions</span>
          </div>
          <pre className="text-emerald-400 whitespace-pre leading-relaxed">{codeText}</pre>
        </div>

        {/* Integration Callout */}
        {routingRule && onApplyToRoute && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-blue-900">
              <strong>Compiler &rarr; Routing Link:</strong> Detected action target station <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-blue-700 font-bold">{routingRule.action.value}</code>.
            </div>
            <button
              onClick={() => onApplyToRoute(routingRule.action.value, routingRule.condition.variable)}
              className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-xs shadow-xs transition"
            >
              <span>Transfer to Emergency Route</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
