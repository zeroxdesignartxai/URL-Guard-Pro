import React, { useState, useEffect } from 'react';
import { CATEGORY_PRESETS, DEFAULT_WEIGHTS } from './constants';
import { AppState, UrlRiskReport } from './types';
import { analyzeUrl } from './services/analysisService';
import ConfigurationPanel from './components/ConfigurationPanel';
import ResultsDisplay from './components/ResultsDisplay';
import { ShieldCheck, ChevronDown, ChevronUp, Search, RefreshCw } from 'lucide-react';

function App() {
  // Initial State
  const initialCategory = "Government (.gov)";
  const [appState, setAppState] = useState<AppState>({
    url: '',
    category: initialCategory,
    officialDomainsText: CATEGORY_PRESETS[initialCategory].official_domains.join('\n'),
    suspiciousWordsText: CATEGORY_PRESETS[initialCategory].suspicious_words.join('\n'),
    weights: { ...DEFAULT_WEIGHTS },
    typosquatDistance: 2,
  });

  const [report, setReport] = useState<UrlRiskReport | null>(null);
  const [showConfig, setShowConfig] = useState(false);

  // Handle Category Change
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCat = e.target.value;
    const preset = CATEGORY_PRESETS[newCat];
    
    setAppState(prev => ({
      ...prev,
      category: newCat,
      officialDomainsText: preset.official_domains.join('\n'),
      suspiciousWordsText: preset.suspicious_words.join('\n')
    }));
  };

  const handleAnalyze = () => {
    const officialDomains = appState.officialDomainsText.split('\n').filter(line => line.trim() !== '');
    const suspiciousWords = appState.suspiciousWordsText.split('\n').filter(line => line.trim() !== '');

    const result = analyzeUrl(
      appState.url,
      officialDomains,
      suspiciousWords,
      appState.weights,
      appState.typosquatDistance
    );

    setReport(result);
  };

  // Allow "Enter" key to trigger analysis
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAnalyze();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
              URL Guard Pro
            </h1>
          </div>
          <a href="#" onClick={() => window.location.reload()} className="text-sm text-slate-500 hover:text-blue-600 flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Reset
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-800 mb-3">
            Is that link safe?
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-lg">
            Paste a URL below to evaluate it for phishing signs, typosquatting, and suspicious patterns against trusted domain lists.
          </p>
        </div>

        {/* Main Input Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 ml-1">
                Target URL
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. https://irs-gov-refund.com/login"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-700 placeholder:text-slate-400"
                  value={appState.url}
                  onChange={(e) => setAppState(prev => ({ ...prev, url: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  autoFocus
                />
              </div>
            </div>

            <div className="w-full md:w-64">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 ml-1">
                Category Context
              </label>
              <div className="relative">
                <select
                  className="w-full appearance-none pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-700 cursor-pointer"
                  value={appState.category}
                  onChange={handleCategoryChange}
                >
                  {Object.keys(CATEGORY_PRESETS).map(key => (
                    <option key={key} value={key}>{key}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="text-sm font-medium text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
            >
              {showConfig ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {showConfig ? 'Hide Configuration' : 'Customize Rules & Lists'}
            </button>

            <button
              onClick={handleAnalyze}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-lg font-semibold shadow-md shadow-blue-200 transition-all transform active:scale-95 flex items-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              Analyze Risk
            </button>
          </div>
        </div>

        {/* Configuration Panel (Collapsible) */}
        {showConfig && (
          <div className="animate-in slide-in-from-top-4 fade-in duration-300">
            <ConfigurationPanel appState={appState} setAppState={setAppState} />
          </div>
        )}

        {/* Results */}
        {report && <ResultsDisplay report={report} />}
      </main>
    </div>
  );
}

export default App;