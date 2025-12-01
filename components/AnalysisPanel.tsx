
import React from 'react';
import { CodeAnalysis, DictionaryTerm, LineExplanation, VerificationResult, AppMode } from '../types';
import { BookOpen, Terminal, Info, Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import DataVisualizer from './DataVisualizer';

interface AnalysisPanelProps {
  analysis: CodeAnalysis | null;
  verification: VerificationResult | null;
  isLoading: boolean;
  mode: string;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, verification, isLoading, mode }) => {
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-lg font-medium">Myślę...</p>
        <p className="text-sm">Analizuję kod i przygotowuję odpowiedź.</p>
      </div>
    );
  }

  // Verification View (For Exercises)
  if (mode === 'COURSE' && verification) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-6">
        {verification.correct ? (
          <div className="bg-green-500/10 border border-green-500/50 p-6 rounded-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="bg-green-500 text-white p-4 rounded-full mb-4 shadow-lg shadow-green-900/50">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">Świetna robota!</h3>
            <p className="text-green-100 text-lg">{verification.feedback}</p>
          </div>
        ) : (
          <div className="bg-orange-500/10 border border-orange-500/50 p-6 rounded-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="bg-orange-500 text-white p-4 rounded-full mb-4 shadow-lg shadow-orange-900/50">
              <XCircle size={48} />
            </div>
            <h3 className="text-2xl font-bold text-orange-400 mb-2">Jeszcze nie całkiem...</h3>
            <p className="text-orange-100 text-lg">{verification.feedback}</p>
          </div>
        )}
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
        <Terminal size={64} className="mb-4 opacity-50" />
        <h3 className="text-xl font-semibold mb-2">Gotowy do nauki?</h3>
        <p>
          {mode === 'DEBUG' 
            ? 'Wpisz kod i treść błędu, aby otrzymać pomoc w naprawie.' 
            : mode === 'CREATIVE'
              ? 'Napisz własny kod i zadaj pytanie AI.'
              : 'Wpisz kod i uruchom go, aby zobaczyć wyjaśnienia.'}
        </p>
      </div>
    );
  }

  let explanationTitle = 'Co robi ten kod?';
  if (mode === 'DEBUG') explanationTitle = 'Diagnoza Problemu';
  if (mode === 'CREATIVE') explanationTitle = 'Odpowiedź na Twoje pytanie';

  return (
    <div className="h-full overflow-y-auto pr-2 space-y-6 text-slate-200 pb-20">
      
      {/* Visualization Chart (if available) */}
      {analysis.visualization && (
        <DataVisualizer data={analysis.visualization} />
      )}

      {/* Simulation Output */}
      <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
        <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center gap-2">
          <Terminal size={16} className="text-green-400" />
          <h3 className="font-semibold text-sm text-slate-200">Terminal (Symulacja)</h3>
        </div>
        <pre className={`p-4 font-mono text-sm whitespace-pre-wrap ${analysis.error ? 'text-red-400' : 'text-green-300'}`}>
          {analysis.error ? `Błąd: ${analysis.error}` : analysis.simulatedOutput || "(Brak wyjścia programu)"}
        </pre>
      </div>

      {/* General Explanation */}
      <div className="bg-blue-900/20 rounded-lg border border-blue-800/50 p-4">
        <div className="flex items-center gap-2 mb-2 text-blue-300">
          <Info size={18} />
          <h3 className="font-semibold">{explanationTitle}</h3>
        </div>
        <p className="text-sm leading-relaxed text-slate-300">
          {analysis.generalExplanation}
        </p>
      </div>

      {/* Line by Line */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-white flex items-center gap-2">
          <BookOpen size={18} className="text-purple-400" />
          Analiza Krok po Kroku
        </h3>
        <div className="space-y-2">
          {analysis.lineByLine.map((item: LineExplanation, idx) => (
            <div key={idx} className="flex gap-3 bg-slate-800/50 p-3 rounded-md hover:bg-slate-800 transition-colors border border-slate-700/50">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-mono text-slate-300 border border-slate-600">
                {item.lineNumber}
              </div>
              <p className="text-sm text-slate-300 pt-1">{item.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Dictionary */}
      {analysis.dictionary && analysis.dictionary.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-white flex items-center gap-2">
            <BookOpen size={18} className="text-yellow-500" />
            Słownik Pojęć
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {analysis.dictionary.map((term: DictionaryTerm, idx) => (
              <div key={idx} className="bg-slate-800/80 p-3 rounded border-l-4 border-yellow-500 shadow-sm">
                <span className="font-mono text-yellow-400 font-bold bg-slate-900 px-1 rounded mr-2">
                  {term.term}
                </span>
                <span className="text-sm text-slate-300">
                  {term.definition}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      {analysis.tips && analysis.tips.length > 0 && (
        <div className="bg-emerald-900/20 rounded-lg border border-emerald-800/50 p-4">
           <div className="flex items-center gap-2 mb-3 text-emerald-400">
            <Lightbulb size={18} />
            <h3 className="font-semibold">Wskazówki Mentora</h3>
          </div>
          <ul className="space-y-2">
            {analysis.tips.map((tip, idx) => (
              <li key={idx} className="flex gap-2 text-sm text-emerald-100/80">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;
