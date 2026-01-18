import React, { useState } from 'react';
import { AppState } from '../types';
import { Settings2, List, Scale, Gauge } from 'lucide-react';

interface Props {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const ConfigurationPanel: React.FC<Props> = ({ appState, setAppState }) => {
  const [activeTab, setActiveTab] = useState<'lists' | 'scoring' | 'advanced'>('lists');

  const handleWeightChange = (key: keyof typeof appState.weights, val: number) => {
    setAppState(prev => ({
      ...prev,
      weights: {
        ...prev.weights,
        [key]: val
      }
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2">
        <Settings2 className="w-5 h-5 text-slate-500" />
        <h3 className="font-semibold text-slate-700">Analysis Configuration</h3>
      </div>

      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('lists')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'lists' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
        >
          <List className="w-4 h-4" /> Domain Lists
        </button>
        <button
          onClick={() => setActiveTab('scoring')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'scoring' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
        >
          <Scale className="w-4 h-4" /> Scoring Weights
        </button>
        <button
          onClick={() => setActiveTab('advanced')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'advanced' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
        >
          <Gauge className="w-4 h-4" /> Advanced
        </button>
      </div>

      <div className="p-6">
        {activeTab === 'lists' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Official Domains (Whitelist/Reference)
              </label>
              <p className="text-xs text-slate-500 mb-2">One per line. Used to detect typosquatting and enforce category rules.</p>
              <textarea
                className="w-full h-48 p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                value={appState.officialDomainsText}
                onChange={(e) => setAppState(prev => ({ ...prev, officialDomainsText: e.target.value }))}
                placeholder="example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Suspicious URL Keywords
              </label>
              <p className="text-xs text-slate-500 mb-2">One per line. Words found in the path or query that trigger warnings.</p>
              <textarea
                className="w-full h-48 p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                value={appState.suspiciousWordsText}
                onChange={(e) => setAppState(prev => ({ ...prev, suspiciousWordsText: e.target.value }))}
                placeholder="login..."
              />
            </div>
          </div>
        )}

        {activeTab === 'scoring' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {Object.entries(appState.weights).map(([key, val]) => (
              <div key={key} className="mb-2">
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium text-slate-700 capitalize">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{val} pts</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) => handleWeightChange(key as keyof typeof appState.weights, parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'advanced' && (
          <div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Typosquatting Sensitivity (Levenshtein Distance)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={appState.typosquatDistance}
                  onChange={(e) => setAppState(prev => ({ ...prev, typosquatDistance: parseInt(e.target.value) }))}
                  className="w-full max-w-xs h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="font-mono text-sm font-bold bg-slate-100 px-3 py-1 rounded">{appState.typosquatDistance}</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">
                Max edit distance to consider a domain a "copy" of an official one. Higher values find more matches but may increase false positives.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfigurationPanel;