import React, { useState, useEffect } from 'react';
import { Play, Code2, Eraser, Sparkles, BookOpen, GraduationCap, Bug, Trophy, CheckCircle, Circle, MessageSquarePlus } from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import AnalysisPanel from './components/AnalysisPanel';
import { analyzeCodeWithGemini, verifyTaskWithGemini, troubleshootWithGemini, askAiAboutCode } from './services/geminiService';
import { CodeAnalysis, AppState, EXAMPLES, AppMode, LESSONS, VerificationResult } from './types';

function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.PLAYGROUND);
  
  // State for all modes
  const [code, setCode] = useState<string>(EXAMPLES.HELLO_WORLD);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysis, setAnalysis] = useState<CodeAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Course Mode State
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);

  // Debug Mode State
  const [debugInput, setDebugInput] = useState<string>("");

  // Creative Mode State
  const [creativeInput, setCreativeInput] = useState<string>("");

  // Load progress from local storage
  useEffect(() => {
    const saved = localStorage.getItem('pythonMentorProgress');
    if (saved) {
      setCompletedLessons(JSON.parse(saved));
    }
  }, []);

  const saveProgress = (lessons: string[]) => {
    setCompletedLessons(lessons);
    localStorage.setItem('pythonMentorProgress', JSON.stringify(lessons));
  };

  const switchMode = (mode: AppMode) => {
    setCurrentMode(mode);
    setAppState(AppState.IDLE);
    setAnalysis(null);
    setVerificationResult(null);
    setErrorMsg(null);

    if (mode === AppMode.PLAYGROUND) {
      setCode(EXAMPLES.HELLO_WORLD);
      setActiveLessonId(null);
    } else if (mode === AppMode.COURSE) {
      // Select first incomplete lesson or the first one
      const nextLesson = LESSONS.find(l => !completedLessons.includes(l.id)) || LESSONS[0];
      loadLesson(nextLesson.id);
    } else if (mode === AppMode.DEBUG) {
      setCode("# Wklej swój kod tutaj\n\n");
      setDebugInput("Tutaj opisz błąd (np. SyntaxError: invalid syntax)");
    } else if (mode === AppMode.CREATIVE) {
      setCode("# Napisz swój własny kod tutaj\n\nprint('Mój projekt')");
      setCreativeInput("");
    }
  };

  const loadLesson = (id: string) => {
    const lesson = LESSONS.find(l => l.id === id);
    if (lesson) {
      setActiveLessonId(id);
      setCode(lesson.initialCode);
      setAnalysis(null);
      setVerificationResult(null);
      setAppState(AppState.IDLE);
    }
  };

  const handleRun = async (forceStandardAnalysis = false) => {
    if (!code.trim()) return;

    setAppState(AppState.ANALYZING);
    setErrorMsg(null);
    setAnalysis(null);
    setVerificationResult(null);

    try {
      if (currentMode === AppMode.COURSE && activeLessonId) {
        // Verification Logic
        const lesson = LESSONS.find(l => l.id === activeLessonId);
        if (lesson) {
          const result = await verifyTaskWithGemini(code, lesson.task);
          setVerificationResult(result);
          if (result.correct) {
            if (!completedLessons.includes(activeLessonId)) {
              saveProgress([...completedLessons, activeLessonId]);
            }
          }
        }
      } else if (currentMode === AppMode.DEBUG) {
        // Troubleshooting Logic
        const result = await troubleshootWithGemini(code, debugInput);
        setAnalysis(result);
      } else if (currentMode === AppMode.CREATIVE) {
        // Creative Logic: Either Ask AI or just Run Analysis
        if (creativeInput.trim() && !forceStandardAnalysis) {
          const result = await askAiAboutCode(code, creativeInput);
          setAnalysis(result);
        } else {
           // Standard analysis if forcing run or no input
           const result = await analyzeCodeWithGemini(code);
           setAnalysis(result);
        }
      } else {
        // Standard Analysis (Playground)
        const result = await analyzeCodeWithGemini(code);
        setAnalysis(result);
      }
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Wystąpił nieoczekiwany błąd.");
      setAppState(AppState.ERROR);
    }
  };

  const progressPercentage = Math.round((completedLessons.length / LESSONS.length) * 100);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col font-sans selection:bg-blue-500/30">
      
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-[#0f172a] px-6 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/50">
            <Code2 size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
              PythonMentor
            </h1>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="hidden md:flex bg-slate-800/50 p-1 rounded-lg border border-slate-700">
          <button 
            onClick={() => switchMode(AppMode.PLAYGROUND)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${currentMode === AppMode.PLAYGROUND ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Plac Zabaw
          </button>
          <button 
             onClick={() => switchMode(AppMode.COURSE)}
             className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${currentMode === AppMode.COURSE ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Kurs
            {completedLessons.length > 0 && <span className="text-xs bg-black/20 px-1.5 py-0.5 rounded-full">{progressPercentage}%</span>}
          </button>
          <button 
             onClick={() => switchMode(AppMode.CREATIVE)}
             className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${currentMode === AppMode.CREATIVE ? 'bg-pink-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Własny Projekt
          </button>
          <button 
             onClick={() => switchMode(AppMode.DEBUG)}
             className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${currentMode === AppMode.DEBUG ? 'bg-orange-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Napraw Błąd
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 text-sm text-slate-400 bg-slate-800/50 py-1.5 px-3 rounded-full border border-slate-700">
          <Sparkles size={14} className="text-yellow-500" />
          <span>Gemini AI</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden p-4 gap-4 max-w-7xl mx-auto w-full">
        
        {/* Left Column: Sidebar (Only in Course Mode) */}
        {currentMode === AppMode.COURSE && (
          <div className="w-full md:w-64 bg-slate-900 rounded-xl border border-slate-800 flex flex-col overflow-hidden shrink-0">
            <div className="p-4 border-b border-slate-800">
              <h2 className="font-bold flex items-center gap-2 text-slate-200">
                <GraduationCap size={20} className="text-purple-400" />
                Plan Nauki
              </h2>
              <div className="mt-3 w-full bg-slate-800 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercentage}%`}}
                ></div>
              </div>
              <p className="text-xs text-right mt-1 text-slate-500">{progressPercentage}% ukończono</p>
            </div>
            <div className="overflow-y-auto flex-1 p-2 space-y-1">
              {LESSONS.map((lesson) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const isActive = activeLessonId === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => loadLesson(lesson.id)}
                    className={`w-full text-left px-3 py-3 rounded-lg flex items-start gap-3 transition-colors ${isActive ? 'bg-slate-800 border border-slate-700' : 'hover:bg-slate-800/50 border border-transparent'}`}
                  >
                    <div className={`mt-0.5 ${isCompleted ? 'text-green-500' : 'text-slate-600'}`}>
                      {isCompleted ? <CheckCircle size={16} /> : <Circle size={16} />}
                    </div>
                    <div>
                      <div className={`text-sm font-medium ${isActive ? 'text-white' : 'text-slate-300'}`}>{lesson.title}</div>
                      {isActive && <div className="text-xs text-purple-400 mt-1">Teraz rozwiązujesz</div>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Middle Column: Editor */}
        <div className="flex-1 flex flex-col min-h-[400px] md:h-auto gap-4">
          
          {/* Top Bar for Context (Task or Controls) */}
          <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-800 flex flex-col gap-3">
             
             {/* Dynamic Content based on Mode */}
             {currentMode === AppMode.COURSE && activeLessonId && (
               <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-md mb-2">
                 <h3 className="text-purple-300 font-bold text-sm uppercase tracking-wide mb-1">Zadanie:</h3>
                 <p className="text-slate-200 mb-2">{LESSONS.find(l => l.id === activeLessonId)?.task}</p>
                 <p className="text-xs text-slate-400">{LESSONS.find(l => l.id === activeLessonId)?.description}</p>
               </div>
             )}

             {currentMode === AppMode.DEBUG && (
               <div className="flex flex-col gap-2">
                 <label className="text-xs font-semibold text-orange-400 flex items-center gap-2">
                   <Bug size={14} /> Treść Błędu
                 </label>
                 <input 
                    type="text" 
                    value={debugInput}
                    onChange={(e) => setDebugInput(e.target.value)}
                    placeholder="Wklej tutaj komunikat błędu (np. SyntaxError...)"
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
                 />
               </div>
             )}

             {currentMode === AppMode.CREATIVE && (
               <div className="flex flex-col gap-2">
                 <label className="text-xs font-semibold text-pink-400 flex items-center gap-2">
                   <MessageSquarePlus size={14} /> Zadaj pytanie o kod
                 </label>
                 <input 
                    type="text" 
                    value={creativeInput}
                    onChange={(e) => setCreativeInput(e.target.value)}
                    placeholder="Np. Jak przerobić to na pętlę while? Dlaczego to nie działa?"
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded px-3 py-2 focus:ring-2 focus:ring-pink-500 outline-none"
                 />
               </div>
             )}

             {currentMode === AppMode.PLAYGROUND && (
               <div className="flex gap-2">
                  <select 
                    onChange={(e) => {
                      const val = e.target.value as keyof typeof EXAMPLES;
                      setCode(EXAMPLES[val]);
                      setAnalysis(null);
                    }}
                    className="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer hover:bg-slate-800 transition-colors w-full md:w-auto"
                  >
                    <optgroup label="Podstawy Pythona">
                      <option value="HELLO_WORLD">Przykład: Witaj Świecie</option>
                      <option value="VARIABLES">Przykład: Zmienne</option>
                      <option value="LOOPS">Przykład: Pętle</option>
                      <option value="CONDITIONS">Przykład: Warunki</option>
                    </optgroup>
                    <optgroup label="Biblioteki Standardowe">
                      <option value="LIBS_MATH">Biblioteka: math (Matematyka)</option>
                      <option value="LIBS_RANDOM">Biblioteka: random (Losowość)</option>
                      <option value="LIBS_DATETIME">Biblioteka: datetime (Czas)</option>
                    </optgroup>
                    <optgroup label="Wstęp do Analizy Danych">
                      <option value="DATA_STATS">1. Statystyki (Suma, Średnia)</option>
                      <option value="DATA_FILTER">2. Filtrowanie Danych</option>
                      <option value="DATA_MAX_MIN">3. Max i Min</option>
                      <option value="DATA_CLEANING">4. Czyszczenie Danych</option>
                      <option value="DATA_FREQ">5. Analiza Częstości (Histogram)</option>
                      <option value="DATA_SORT">6. Sortowanie</option>
                      <option value="DATA_TRANSFORM">7. Transformacja (List Comp.)</option>
                      <option value="DATA_MERGE">8. Łączenie (Zip)</option>
                      <option value="DATA_SEARCH">9. Wyszukiwanie</option>
                      <option value="DATA_CHART">10. Wykres Tekstowy</option>
                    </optgroup>
                  </select>
               </div>
             )}

             {/* Action Buttons */}
             <div className="flex justify-end gap-2 mt-auto">
                <button 
                  onClick={() => { setCode(''); setAnalysis(null); setVerificationResult(null); }}
                  className="p-2 text-slate-400 hover:text-white hover:bg-red-500/20 rounded-md transition-colors"
                  title="Wyczyść"
                >
                  <Eraser size={20} />
                </button>
                
                {/* Run Button for Creative Mode - Allows running without asking a question */}
                {currentMode === AppMode.CREATIVE && (
                   <button 
                    onClick={() => handleRun(true)} // Force standard analysis
                    disabled={appState === AppState.ANALYZING}
                    className={`flex items-center gap-2 px-5 py-2 rounded-md font-semibold text-white shadow-lg transition-all
                      ${appState === AppState.ANALYZING 
                        ? 'bg-slate-600 cursor-wait' 
                        : 'bg-blue-600 hover:bg-blue-500 hover:scale-105'
                      }`}
                  >
                    Uruchom
                    <Play size={18} fill="currentColor" />
                  </button>
                )}

                <button 
                  onClick={() => handleRun(false)}
                  disabled={appState === AppState.ANALYZING}
                  className={`flex items-center gap-2 px-5 py-2 rounded-md font-semibold text-white shadow-lg transition-all
                    ${appState === AppState.ANALYZING 
                      ? 'bg-slate-600 cursor-wait' 
                      : currentMode === AppMode.COURSE 
                        ? 'bg-purple-600 hover:bg-purple-500 hover:scale-105' 
                        : currentMode === AppMode.DEBUG
                          ? 'bg-orange-600 hover:bg-orange-500 hover:scale-105'
                          : currentMode === AppMode.CREATIVE
                            ? 'bg-pink-600 hover:bg-pink-500 hover:scale-105'
                            : 'bg-green-600 hover:bg-green-500 hover:scale-105'
                    }`}
                >
                  {appState === AppState.ANALYZING ? 'Pracuję...' : 
                   currentMode === AppMode.COURSE ? 'Sprawdź Zadanie' : 
                   currentMode === AppMode.DEBUG ? 'Zdiagnozuj' : 
                   currentMode === AppMode.CREATIVE ? 'Zapytaj AI' : 'Uruchom i Wyjaśnij'}
                   {/* Don't show play icon for creative "Zapytaj" button as we have the Run button now */}
                   {currentMode !== AppMode.CREATIVE && <Play size={18} fill="currentColor" />}
                   {currentMode === AppMode.CREATIVE && <MessageSquarePlus size={18} />}
                </button>
             </div>
          </div>

          {/* Editor Area */}
          <div className="flex-1 min-h-0 shadow-2xl rounded-lg">
            <CodeEditor code={code} setCode={setCode} disabled={appState === AppState.ANALYZING} />
          </div>
        </div>

        {/* Right Column: AI Feedback */}
        <div className="flex-1 bg-slate-800/30 rounded-xl border border-slate-700/50 flex flex-col min-h-[400px] md:h-auto overflow-hidden shadow-xl backdrop-blur-sm">
          
          {/* Header */}
          <div className="px-5 py-3 border-b border-slate-700/50 bg-slate-800/50 flex items-center justify-between">
            <h2 className="font-semibold text-slate-200 flex items-center gap-2">
              <BookOpen size={18} className="text-blue-400" />
              {currentMode === AppMode.DEBUG ? 'Centrum Napraw' : 
               currentMode === AppMode.CREATIVE ? 'Odpowiedź Mentora' : 'Twój Mentor'}
            </h2>
            {(analysis || verificationResult) && (
               <span className={`text-xs font-mono px-2 py-1 rounded ${verificationResult ? (verificationResult.correct ? 'bg-green-400/20 text-green-400' : 'bg-orange-400/20 text-orange-400') : 'bg-blue-400/10 text-blue-400'}`}>
                 {verificationResult ? (verificationResult.correct ? 'Zaliczone!' : 'Do poprawy') : 'Analiza gotowa'}
               </span>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 p-5 overflow-hidden relative">
            {errorMsg ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                 <div className="bg-red-500/10 p-4 rounded-full mb-4">
                   <Code2 size={40} className="text-red-500" />
                 </div>
                 <h3 className="text-lg font-bold text-red-400 mb-2">Ups, wystąpił problem</h3>
                 <p className="text-slate-400 max-w-xs">{errorMsg}</p>
                 <button 
                  onClick={() => handleRun(false)}
                  className="mt-6 text-sm text-blue-400 hover:text-blue-300 hover:underline"
                 >
                   Spróbuj ponownie
                 </button>
              </div>
            ) : (
              <AnalysisPanel 
                analysis={analysis} 
                verification={verificationResult}
                isLoading={appState === AppState.ANALYZING} 
                mode={currentMode}
              />
            )}
          </div>
        </div>

      </main>
      
      {/* Mobile Mode Switcher (Bottom Fixed) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 p-2 flex justify-around z-50">
        <button onClick={() => switchMode(AppMode.PLAYGROUND)} className={`flex flex-col items-center p-2 rounded ${currentMode === AppMode.PLAYGROUND ? 'text-blue-400' : 'text-slate-500'}`}>
          <Code2 size={20} />
          <span className="text-xs mt-1">Kod</span>
        </button>
        <button onClick={() => switchMode(AppMode.COURSE)} className={`flex flex-col items-center p-2 rounded ${currentMode === AppMode.COURSE ? 'text-purple-400' : 'text-slate-500'}`}>
          <GraduationCap size={20} />
          <span className="text-xs mt-1">Kurs</span>
        </button>
        <button onClick={() => switchMode(AppMode.CREATIVE)} className={`flex flex-col items-center p-2 rounded ${currentMode === AppMode.CREATIVE ? 'text-pink-400' : 'text-slate-500'}`}>
          <MessageSquarePlus size={20} />
          <span className="text-xs mt-1">Pytaj</span>
        </button>
        <button onClick={() => switchMode(AppMode.DEBUG)} className={`flex flex-col items-center p-2 rounded ${currentMode === AppMode.DEBUG ? 'text-orange-400' : 'text-slate-500'}`}>
          <Bug size={20} />
          <span className="text-xs mt-1">Debug</span>
        </button>
      </div>

    </div>
  );
}

export default App;