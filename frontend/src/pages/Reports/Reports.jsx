import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import api from '../../services/api';
import { 
  FileText, 
  FileDown, 
  Calendar,
  AlertTriangle,
  ChevronRight,
  ShieldAlert,
  Search,
  Activity,
  Loader
} from 'lucide-react';

export const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Selection details
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMyReports();
      if (res.success) {
        setReports(res.reports);
        if (res.reports.length > 0) {
          setSelectedReport(res.reports[0]);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch medical reports list.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <Sidebar />
      
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <FileText className="h-8 w-8 text-health-400" />
              Medical Reports Archive
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Access your clinical assessments, diagnostic history, and PDF summaries.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-950/20 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex py-20 items-center justify-center">
              <Loader className="h-8 w-8 animate-spin text-health-500" />
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Reports list column */}
              <div className="glass-panel rounded-2xl border border-white/10 p-5 flex flex-col gap-3 h-[30rem] overflow-y-auto lg:col-span-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Checkup History</h3>
                
                {reports.map((rep) => {
                  const isSelected = selectedReport?._id === rep._id;
                  return (
                    <button
                      key={rep._id}
                      onClick={() => setSelectedReport(rep)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all flex justify-between items-center ${
                        isSelected
                          ? 'bg-health-950/40 border-health-500/50 text-white shadow-glow-blue'
                          : 'bg-slate-950/20 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
                      }`}
                    >
                      <div>
                        <h4 className="text-xs font-bold text-white block truncate max-w-[130px]">
                          {rep.diagnoses[0]?.disease || 'Diagnosis'}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mt-1">
                          <Calendar className="h-2.5 w-2.5" />
                          {new Date(rep.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                    </button>
                  ))}

                {reports.length === 0 && (
                  <div className="text-center py-20 text-xs text-slate-500">
                    No diagnostic reports found.
                  </div>
                )}
              </div>

              {/* Selected report detail column */}
              <div className="lg:col-span-2">
                {selectedReport ? (
                  <div className="glass-panel rounded-2xl border border-white/10 p-6 flex flex-col justify-between text-left h-[30rem] overflow-y-auto">
                    <div>
                      {/* Title row */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4 mb-4">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Report Assessment</span>
                          <h2 className="text-xl font-black text-white mt-0.5">
                            {selectedReport.diagnoses[0]?.disease}
                          </h2>
                          <p className="text-[10px] text-slate-400 mt-1">
                            Diagnosed: {new Date(selectedReport.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <a
                          href={api.getPDFDownloadUrl(selectedReport._id)}
                          download
                          className="flex self-start items-center gap-1.5 rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white hover:from-health-500 hover:to-cyan-500 transition-all shadow-glow-blue"
                        >
                          <FileDown className="h-4 w-4" />
                          <span>Download PDF</span>
                        </a>
                      </div>

                      {/* Info grid */}
                      <div className="grid gap-4 sm:grid-cols-3 bg-slate-950/40 p-4 border border-white/5 rounded-xl mb-6 text-xs">
                        <div>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Severity Risk</span>
                          <span className={`mt-1 inline-block px-2 py-0.5 rounded font-bold ${
                            selectedReport.maxSeverity === 'Critical' || selectedReport.maxSeverity === 'High' ? 'text-red-400 bg-red-950/20' : 'text-green-400 bg-green-950/20'
                          }`}>{selectedReport.maxSeverity}</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Confidence Match</span>
                          <span className="text-cyan-400 font-bold mt-1 block">{selectedReport.diagnoses[0]?.probability}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Focus Specialization</span>
                          <span className="text-white font-semibold mt-1 block">{selectedReport.diagnoses[0]?.specialist}</span>
                        </div>
                      </div>

                      {/* Inputs logged */}
                      <div className="mb-6 space-y-2">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Report Inputs</h4>
                        <div className="text-xs text-slate-300 space-y-1 bg-slate-950/20 p-3 rounded-xl border border-white/5">
                          <p>Focus Body Region: <span className="font-semibold text-white">{selectedReport.bodyPart}</span></p>
                          <p>Symptoms Logged: <span className="font-semibold text-white">{selectedReport.symptoms.join(', ')}</span></p>
                          <p>Symptoms Duration: <span className="font-semibold text-white">{selectedReport.duration} Days</span></p>
                        </div>
                      </div>

                      {/* Action items */}
                      <div className="space-y-2 text-xs">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Precautions & Guidelines</h4>
                        <div className="flex flex-col gap-2">
                          {selectedReport.diagnoses[0]?.precautions.map((prec, idx) => (
                            <div key={idx} className="flex gap-2 items-start text-slate-300">
                              <span className="h-4 w-4 shrink-0 rounded bg-health-950 border border-health-500/30 flex items-center justify-center text-[9px] text-health-400 font-bold font-sans">
                                {idx + 1}
                              </span>
                              <span>{prec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel rounded-2xl border border-white/10 p-6 flex items-center justify-center text-xs text-slate-500 h-[30rem]">
                    No report selected.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default Reports;
