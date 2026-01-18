import React from 'react';
import { UrlRiskReport } from '../types';
import { AlertTriangle, CheckCircle, ShieldAlert, Info } from 'lucide-react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface Props {
  report: UrlRiskReport;
}

const ResultsDisplay: React.FC<Props> = ({ report }) => {
  const getRiskColor = (score: number) => {
    if (score < 30) return '#10b981'; // Emerald 500
    if (score < 60) return '#f59e0b'; // Amber 500
    return '#ef4444'; // Red 500
  };

  const getRiskLabel = (score: number) => {
    if (score < 30) return 'Low Risk';
    if (score < 60) return 'Medium Risk';
    return 'High Risk';
  };

  const color = getRiskColor(report.risk_score);
  const data = [{ name: 'Risk', value: report.risk_score, fill: color }];

  return (
    <div className="mt-8 animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            
            {/* Gauge Chart */}
            <div className="relative w-48 h-48 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart 
                  cx="50%" 
                  cy="50%" 
                  innerRadius="80%" 
                  outerRadius="100%" 
                  barSize={10} 
                  data={data} 
                  startAngle={90} 
                  endAngle={-270}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar
                    background
                    dataKey="value"
                    cornerRadius={30} // Use cornerRadius instead of angleAxisId for the bar
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-slate-800">{report.risk_score}</span>
                <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Score</span>
              </div>
            </div>

            {/* Main Info */}
            <div className="flex-1 w-full">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-slate-800">{getRiskLabel(report.risk_score)}</h2>
                {report.risk_score >= 60 && <ShieldAlert className="w-6 h-6 text-red-500" />}
                {report.risk_score < 30 && <CheckCircle className="w-6 h-6 text-emerald-500" />}
              </div>
              
              <div className="grid gap-2 mb-4">
                 <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm">
                  <span className="font-semibold text-slate-500 w-24">Analysis Target:</span>
                  <code className="bg-slate-100 px-2 py-1 rounded text-slate-700 break-all">{report.url}</code>
                </div>
                {report.host && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm">
                    <span className="font-semibold text-slate-500 w-24">Detected Host:</span>
                    <code className="bg-slate-100 px-2 py-1 rounded text-slate-700 font-mono">{report.host}</code>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm">
                  <span className="font-semibold text-slate-500 w-24">Normalized:</span>
                  <span className="text-slate-600 break-all">{report.normalized_url}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-slate-400" />
              Detailed Findings
            </h3>
            
            {report.flags.length === 0 ? (
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-start gap-3">
                 <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                 <div>
                   <p className="font-medium">No flagged signals</p>
                   <p className="text-sm mt-1 opacity-90">No obvious risk patterns were detected based on current configuration.</p>
                 </div>
              </div>
            ) : (
              <ul className="space-y-3">
                {report.flags.map((flag, idx) => (
                  <li key={idx} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                    <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700 text-sm font-medium leading-relaxed">{flag}</span>
                  </li>
                ))}
              </ul>
            )}
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">
              <strong>Disclaimer:</strong> This tool performs heuristic analysis only. A low score does not guarantee safety. Always verify URLs through official channels if unsure.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;