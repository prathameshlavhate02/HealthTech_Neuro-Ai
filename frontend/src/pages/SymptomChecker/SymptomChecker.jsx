import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import api from '../../services/api';
import { 
  HeartPulse, 
  Activity, 
  ShieldAlert, 
  Clock, 
  AlertTriangle,
  UserCheck,
  CheckCircle,
  FileDown,
  CalendarDays,
  ChevronRight,
  RefreshCw,
  Loader
} from 'lucide-react';

export const SymptomChecker = () => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [bodyPart, setBodyPart] = useState('General');
  const [age, setAge] = useState('30');
  const [gender, setGender] = useState('Male');
  const [duration, setDuration] = useState('2');
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const availableSymptoms = [
    { id: 'fever', label: 'Fever / High Temperature' },
    { id: 'cough', label: 'Dry Cough' },
    { id: 'shortness_of_breath', label: 'Shortness of Breath' },
    { id: 'chest_pain', label: 'Chest Tightness / Pain' },
    { id: 'fatigue', label: 'Fatigue / Body Weakness' },
    { id: 'headache', label: 'Severe Headache' },
    { id: 'sore_throat', label: 'Sore Throat' },
    { id: 'runny_nose', label: 'Runny Nose / Congestion' },
    { id: 'loss_of_taste_smell', label: 'Loss of Taste or Smell' },
    { id: 'nausea', label: 'Nausea / Feeling Sick' },
    { id: 'vomiting', label: 'Vomiting' },
    { id: 'diarrhea', label: 'Diarrhea' },
    { id: 'abdominal_pain', label: 'Abdominal Pain / Cramps' },
    { id: 'joint_pain', label: 'Joint / Muscle Aches' },
    { id: 'rash', label: 'Skin Rashes / Itching' },
    { id: 'dizziness', label: 'Dizziness / Lightheadedness' },
    { id: 'anxiety', label: 'Anxiety / Panic Attacks' },
    { id: 'insomnia', label: 'Insomnia / Sleep Loss' }
  ];

  const handleSymptomToggle = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleRunAnalysis = async (e) => {
    e.preventDefault();
    setError('');
    
    if (selectedSymptoms.length === 0) {
      setError('Please select at least one symptom.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.checkSymptoms({
        symptoms: selectedSymptoms,
        body_part: bodyPart,
        age: parseInt(age),
        gender,
        duration: parseInt(duration)
      });
      if (res.success) {
        setReport(res.report);
      } else {
        setError(res.message || 'Diagnosis failed');
      }
    } catch (err) {
      setError(err.message || 'Error processing symptoms');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedSymptoms([]);
    setBodyPart('General');
    setAge('30');
    setGender('Male');
    setDuration('2');
    setReport(null);
    setError('');
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <Sidebar />
      
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <HeartPulse className="h-8 w-8 text-health-400" />
                AI Symptom Checker
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Describe your discomfort to generate clinical matches.
              </p>
            </div>
            {report && (
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Check Again</span>
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-950/20 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {!report ? (
            /* ========================================================
                              DIAGNOSTIC FORM
               ======================================================== */
            <form onSubmit={handleRunAnalysis} className="space-y-6">
              {/* Demographics */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Patient Parameters</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Focus Region</label>
                    <select
                      value={bodyPart}
                      onChange={(e) => setBodyPart(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl py-2.5 px-3 text-xs"
                    >
                      <option value="General">General / Full Body</option>
                      <option value="Chest">Chest / Respiratory</option>
                      <option value="Head">Head / Neurology</option>
                      <option value="Abdomen">Abdomen / Gastric</option>
                      <option value="Joints">Joints / Limbs</option>
                      <option value="Skin">Skin / External</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl py-2.5 px-3 text-xs"
                      placeholder="e.g. 28"
                      min="1"
                      max="120"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl py-2.5 px-3 text-xs"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Duration (Days)</label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl py-2.5 px-3 text-xs"
                      placeholder="e.g. 3"
                      min="0"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Symptoms Checklist */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Select Symptoms</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {availableSymptoms.map((sym) => {
                    const isChecked = selectedSymptoms.includes(sym.id);
                    return (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => handleSymptomToggle(sym.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          isChecked
                            ? 'bg-health-950/40 border-health-500/60 text-white shadow-glow-blue'
                            : 'bg-slate-950/20 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
                        }`}
                      >
                        <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                          isChecked 
                            ? 'bg-health-500 border-health-500 text-white' 
                            : 'border-white/20'
                        }`}>
                          {isChecked && <CheckCircle className="h-3 w-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs font-medium">{sym.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 py-4 text-base font-bold text-white hover:from-health-500 hover:to-cyan-500 shadow-glow-blue disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>Processing Diagnoses via Rule Engine...</span>
                  </>
                ) : (
                  <>
                    <Activity className="h-5 w-5 animate-pulse" />
                    <span>Run AI Diagnostics</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ========================================================
                              DIAGNOSTIC REPORT
               ======================================================== */
            <div className="space-y-6">
              {/* Emergency Alert Banner */}
              {report.isEmergency && (
                <div className="rounded-2xl border border-red-500/30 bg-red-950/30 p-5 flex gap-4 items-start pulse-glow-red">
                  <ShieldAlert className="h-6 w-6 text-red-400 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-red-300 uppercase tracking-wide">Emergency Warning Triggered</h3>
                    <p className="text-xs text-red-200 mt-1 leading-relaxed">
                      Your symptoms suggest an acute high-risk condition. Please proceed directly to the nearest emergency clinic or call emergency dispatchers. Do not perform physical strain.
                    </p>
                  </div>
                </div>
              )}

              {/* Top Condition Result Card */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-health-500/5 blur-3xl -z-10"></div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4 mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Primary Match Condition</span>
                    <h2 className="text-2xl font-black text-white mt-1">
                      {report.diagnoses[0]?.disease}
                    </h2>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Match Confidence</span>
                    <span className="text-xl font-black text-cyan-400 mt-1">
                      {report.diagnoses[0]?.probability}%
                    </span>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Computed Severity</h4>
                    <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                      report.maxSeverity === 'Critical' || report.maxSeverity === 'High'
                        ? 'bg-red-950/40 border border-red-500/20 text-red-400'
                        : report.maxSeverity === 'Medium'
                        ? 'bg-yellow-950/40 border border-yellow-500/20 text-yellow-400'
                        : 'bg-green-950/40 border border-green-500/20 text-green-400'
                    }`}>
                      {report.maxSeverity}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recommended Expert</h4>
                    <p className="mt-2 text-xs font-semibold text-white">
                      {report.diagnoses[0]?.specialist}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Patient Details</h4>
                    <p className="mt-2 text-xs font-medium text-slate-300">
                      {report.age} Years | {report.gender}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-6">
                  <div className="h-2.5 w-full rounded-full bg-slate-800 border border-white/5">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-health-500 to-cyan-500" 
                      style={{ width: `${report.diagnoses[0]?.probability}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Actions & Precautions and Doctor CTA */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* Precautions Box */}
                <div className="glass-panel rounded-2xl border border-white/10 p-6 text-left">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Suggested Actions</h3>
                  <div className="flex flex-col gap-3">
                    {report.diagnoses[0]?.precautions.map((prec, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-xs text-slate-300">
                        <CheckCircle className="h-4 w-4 text-health-400 shrink-0 mt-0.5" />
                        <span>{prec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Consultation Booking CTA Box */}
                <div className="glass-panel rounded-2xl border border-health-500/20 bg-health-950/10 p-6 flex flex-col justify-between text-left">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-health-400 mb-2">Book Expert Consultation</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Our system recommends consults with a <span className="font-bold text-white">{report.diagnoses[0]?.specialist}</span> based on your symptoms mapping. View local specialists and book a live video/in-person slot.
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      onClick={() => navigate('/appointments', { state: { filterSpecialist: report.diagnoses[0]?.specialist } })}
                      className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white hover:from-health-500 hover:to-cyan-500 transition-all shadow-glow-blue"
                    >
                      <CalendarDays className="h-4 w-4" />
                      <span>Find {report.diagnoses[0]?.specialist}</span>
                    </button>
                    
                    <a
                      href={api.getPDFDownloadUrl(report._id)}
                      download
                      className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all"
                    >
                      <FileDown className="h-4 w-4" />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Other matches */}
              {report.diagnoses.length > 1 && (
                <div className="glass-panel rounded-2xl border border-white/10 p-6 text-left">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Differential Conditions Considered</h3>
                  <div className="space-y-4">
                    {report.diagnoses.slice(1).map((diag, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-950/40 p-4 border border-white/5">
                        <div>
                          <h4 className="text-xs font-bold text-white">{diag.disease}</h4>
                          <p className="text-[10px] text-slate-400 mt-1">Recommended Specialist: {diag.specialist}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            diag.severity === 'Critical' || diag.severity === 'High' ? 'bg-red-950/20 text-red-400' : 'bg-slate-900 text-slate-400'
                          }`}>
                            {diag.severity}
                          </span>
                          <span className="text-xs font-bold text-cyan-400">{diag.probability}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default SymptomChecker;
