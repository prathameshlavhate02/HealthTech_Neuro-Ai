import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';
import { 
  HeartPulse, 
  CalendarDays, 
  FileText, 
  ShieldAlert,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  User,
  ExternalLink,
  Save,
  Loader
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar
} from 'recharts';

export const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Doctor state for patient histories
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedPatientName, setSelectedPatientName] = useState('');
  const [patientHistory, setPatientHistory] = useState(null);
  const [historyNotes, setHistoryNotes] = useState('');
  const [updatingHistory, setUpdatingHistory] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const apptsRes = await api.getAppointments();
      if (apptsRes.success) {
        setAppointments(apptsRes.appointments);
      }
      
      const reportsRes = await api.getMyReports();
      if (reportsRes.success) {
        setReports(reportsRes.reports);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard records.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (apptId, status) => {
    try {
      const res = await api.updateAppointmentStatus(apptId, status);
      if (res.success) {
        // Refresh local items
        setAppointments(prev => 
          prev.map(item => item._id === apptId ? { ...item, status } : item)
        );
      }
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  const handleViewPatientHistory = async (patientId, patientName) => {
    setSelectedPatientId(patientId);
    setSelectedPatientName(patientName);
    setPatientHistory(null);
    setHistoryNotes('');
    try {
      const res = await api.getPatientHistory(patientId);
      if (res.success) {
        setPatientHistory(res.history);
        setHistoryNotes(res.history.notes || '');
      }
    } catch (err) {
      alert('Failed to retrieve medical records: ' + err.message);
    }
  };

  const handleSavePatientNotes = async () => {
    if (!selectedPatientId) return;
    setUpdatingHistory(true);
    try {
      const res = await api.updatePatientHistory(selectedPatientId, { notes: historyNotes });
      if (res.success) {
        setPatientHistory(res.history);
        alert('Patient history clinical notes updated!');
      }
    } catch (err) {
      alert('Failed to save history: ' + err.message);
    } finally {
      setUpdatingHistory(false);
    }
  };

  // Prepare Recharts data for Patient (Symptom Checker probability timeline)
  const getPatientChartData = () => {
    return reports.slice(0, 7).reverse().map(rep => ({
      date: new Date(rep.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      probability: rep.diagnoses[0]?.probability || 0,
      disease: rep.diagnoses[0]?.disease || 'Undetermined'
    }));
  };

  // Prepare Recharts data for Doctor (Consultations count by status)
  const getDoctorChartData = () => {
    const statuses = { pending: 0, accepted: 0, completed: 0, rejected: 0 };
    appointments.forEach(appt => {
      if (statuses[appt.status] !== undefined) {
        statuses[appt.status]++;
      }
    });
    return Object.entries(statuses).map(([name, value]) => ({
      name: name.toUpperCase(),
      count: value
    }));
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#030712]">
        <Loader className="h-8 w-8 animate-spin text-health-500" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <Sidebar />
      
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Welcome Section */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Here is your MediScan AI healthcare dashboard overview.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/40 px-4 py-2 backdrop-blur-md text-xs font-semibold text-slate-300">
            Current Mode: <span className="text-cyan-400 font-bold">{user?.role === 'doctor' ? 'Clinical Portal' : 'Patient Portal'}</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-950/20 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {user?.role === 'patient' ? (
          /* ========================================================
                            PATIENT DASHBOARD
             ======================================================== */
          <div className="grid gap-6">
            {/* Quick Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Symptom Checks</span>
                  <HeartPulse className="h-5 w-5 text-cyan-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">{reports.length}</span>
                  <span className="block text-[10px] text-slate-500 mt-1">Total diagnostic checkups</span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Appointments</span>
                  <CalendarDays className="h-5 w-5 text-health-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">
                    {appointments.filter(a => ['pending', 'accepted'].includes(a.status)).length}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">Active consultations</span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Latest Diagnosis</span>
                  <Activity className="h-5 w-5 text-purple-400" />
                </div>
                <div className="mt-4">
                  <span className="text-sm font-bold text-white block truncate">
                    {reports[0]?.diagnoses[0]?.disease || 'None Logged'}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">
                    {reports[0] ? `Match probability: ${reports[0].diagnoses[0]?.probability}%` : 'Check symptoms first'}
                  </span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Severity Alert</span>
                  <ShieldAlert className="h-5 w-5 text-red-400" />
                </div>
                <div className="mt-4">
                  <span className={`text-sm font-black px-2.5 py-0.5 rounded-full inline-block ${
                    reports[0]?.isEmergency 
                      ? 'bg-red-950/40 border border-red-500/30 text-red-400 pulse-glow-red' 
                      : 'bg-green-950/40 border border-green-500/30 text-green-400'
                  }`}>
                    {reports[0]?.isEmergency ? 'EMERGENCY ALERT' : 'NORMAL'}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">Based on latest report</span>
                </div>
              </div>
            </div>

            {/* Charts and History */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Chart */}
              <div className="glass-panel lg:col-span-2 rounded-2xl border border-white/10 p-6">
                <h3 className="text-lg font-bold text-white mb-4">Symptom Match Probability Trend</h3>
                {reports.length > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={getPatientChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} 
                        />
                        <Legend />
                        <Line 
                          name="Confidence Probability" 
                          type="monotone" 
                          dataKey="probability" 
                          stroke="#0284c7" 
                          strokeWidth={2} 
                          dot={{ fill: '#38bdf8', r: 4 }} 
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-64 items-center justify-center text-xs text-slate-500">
                    No diagnostic history available. Complete your first symptom check.
                  </div>
                )}
              </div>

              {/* Side upcoming list */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6">
                <h3 className="text-lg font-bold text-white mb-4">Consultation Schedule</h3>
                <div className="flex flex-col gap-3 max-h-[17rem] overflow-y-auto pr-1">
                  {appointments.length > 0 ? (
                    appointments.map((appt) => (
                      <div key={appt._id} className="rounded-xl bg-slate-950/60 p-3 border border-white/5 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{appt.doctorName}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            appt.status === 'accepted' ? 'bg-green-950/40 text-green-400 border border-green-500/20' :
                            appt.status === 'rejected' ? 'bg-red-950/40 text-red-400 border border-red-500/20' :
                            appt.status === 'completed' ? 'bg-blue-950/40 text-blue-400 border border-blue-500/20' :
                            'bg-yellow-950/40 text-yellow-400 border border-yellow-500/20'
                          }`}>
                            {appt.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-health-400" />
                            {appt.date} ({appt.slot.split(' ')[0]})
                          </span>
                          <span className="font-semibold text-slate-300 capitalize">{appt.type}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-xs text-slate-500">
                      No consultations scheduled yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================
                            DOCTOR DASHBOARD
             ======================================================== */
          <div className="grid gap-6">
            {/* Quick Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Consultations</span>
                  <CalendarDays className="h-5 w-5 text-purple-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">{appointments.length}</span>
                  <span className="block text-[10px] text-slate-500 mt-1">Total bookings requested</span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Pending Review</span>
                  <Clock className="h-5 w-5 text-yellow-400 animate-pulse" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">
                    {appointments.filter(a => a.status === 'pending').length}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">Awaiting decision</span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Accepted</span>
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">
                    {appointments.filter(a => a.status === 'accepted').length}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">Upcoming appointments</span>
                </div>
              </div>

              <div className="glass-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Completed</span>
                  <FileText className="h-5 w-5 text-health-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-black text-white">
                    {appointments.filter(a => a.status === 'completed').length}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1">Consultation history</span>
                </div>
              </div>
            </div>

            {/* Split Chart and Consultation Action Queues */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Recharts Chart */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6 lg:col-span-1">
                <h3 className="text-lg font-bold text-white mb-4">Bookings distribution</h3>
                {appointments.length > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getDoctorChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', color: '#fff' }} />
                        <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-64 items-center justify-center text-xs text-slate-500">
                    No booking data available.
                  </div>
                )}
              </div>

              {/* Consultation List Queue */}
              <div className="glass-panel rounded-2xl border border-white/10 p-6 lg:col-span-2">
                <h3 className="text-lg font-bold text-white mb-4">Patient Consultation Requests</h3>
                <div className="flex flex-col gap-4 max-h-[17rem] overflow-y-auto pr-1">
                  {appointments.length > 0 ? (
                    appointments.map((appt) => (
                      <div key={appt._id} className="rounded-xl bg-slate-950/60 p-4 border border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{appt.patientName}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              appt.status === 'accepted' ? 'bg-green-950/40 text-green-400 border border-green-500/20' :
                              appt.status === 'rejected' ? 'bg-red-950/40 text-red-400 border border-red-500/20' :
                              appt.status === 'completed' ? 'bg-blue-950/40 text-blue-400 border border-blue-500/20' :
                              'bg-yellow-950/40 text-yellow-400 border border-yellow-500/20'
                            }`}>
                              {appt.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">
                            Requested Slot: <span className="text-slate-300 font-semibold">{appt.date} | {appt.slot}</span>
                          </p>
                          {appt.notes && (
                            <p className="text-[11px] text-slate-500 italic">Notes: "{appt.notes}"</p>
                          )}
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleViewPatientHistory(appt.patient, appt.patientName)}
                            className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 transition-all"
                          >
                            <User className="h-3 w-3" />
                            <span>Clinical Hist</span>
                          </button>

                          {appt.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(appt._id, 'accepted')}
                                className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-500 transition-all"
                              >
                                <CheckCircle className="h-3 w-3" />
                                <span>Accept</span>
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(appt._id, 'rejected')}
                                className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 transition-all"
                              >
                                <XCircle className="h-3 w-3" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                          
                          {appt.status === 'accepted' && (
                            <button
                              onClick={() => handleStatusUpdate(appt._id, 'completed')}
                              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition-all"
                            >
                              <CheckCircle className="h-3 w-3" />
                              <span>Complete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-xs text-slate-500">
                      No incoming consultations queued.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Patient Clinical History editor (populates on check history click) */}
            {selectedPatientId && (
              <div className="glass-panel rounded-2xl border border-health-500/30 bg-slate-950/70 p-6 mt-6 shadow-glass relative">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-health-400" />
                    <h3 className="text-lg font-bold text-white">
                      Clinical Chart: {selectedPatientName}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedPatientId(null)}
                    className="text-xs text-slate-500 hover:text-white"
                  >
                    Close Chart
                  </button>
                </div>

                {patientHistory ? (
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4 text-left">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Identified Chronic Conditions
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {patientHistory.conditions && patientHistory.conditions.length > 0 ? (
                            patientHistory.conditions.map((c, i) => (
                              <span key={i} className="rounded bg-health-950/60 border border-health-500/20 px-2 py-1 text-xs text-health-300">
                                {c}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500 italic">None logged in active diagnostic checker.</span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Allergies</h4>
                          <p className="mt-1 text-xs text-slate-300">
                            {patientHistory.allergies?.join(', ') || 'No known allergies.'}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Prescriptions</h4>
                          <p className="mt-1 text-xs text-slate-300">
                            {patientHistory.medications?.join(', ') || 'None active.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 text-left">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Consultation Clinical Notes / Treatment Advice
                      </label>
                      <textarea
                        value={historyNotes}
                        onChange={(e) => setHistoryNotes(e.target.value)}
                        className="glass-input w-full flex-1 min-h-[8rem] rounded-xl p-3 text-xs"
                        placeholder="Write clinical diagnoses, symptoms verification, prescription guidelines, or consultation advice here..."
                      />
                      <button
                        onClick={handleSavePatientNotes}
                        disabled={updatingHistory}
                        className="flex self-end items-center gap-1.5 rounded-lg bg-gradient-to-r from-health-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white hover:from-health-500 hover:to-cyan-500 transition-all shadow-glow-blue"
                      >
                        {updatingHistory ? (
                          <Loader className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        <span>Save Notes & Update Timeline</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex py-10 items-center justify-center text-xs text-slate-500">
                    Retrieving clinical timeline chart...
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
export default Dashboard;
