import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  HeartPulse, 
  ShieldAlert, 
  CalendarDays, 
  FileCheck, 
  ArrowRight,
  Activity,
  UserCheck,
  CheckCircle,
  Cpu
} from 'lucide-react';

export const Home = () => {
  const { token } = useAuth();

  const features = [
    {
      icon: HeartPulse,
      title: 'AI Symptom Checker',
      desc: 'Input your symptoms and receive a probability-weighted assessment powered by our diagnostic rule engine.',
      color: 'text-cyan-400 border-cyan-500/20 bg-cyan-950/10'
    },
    {
      icon: ShieldAlert,
      title: 'Emergency Warnings',
      desc: 'Automatic detection of critical conditions like cardiovascular risks, raising instant alerts and actions.',
      color: 'text-red-400 border-red-500/20 bg-red-950/10'
    },
    {
      icon: CalendarDays,
      title: 'Doctor Directory & Booking',
      desc: 'Find certified medical specialists, check available slots, and schedule consultations in a single click.',
      color: 'text-health-400 border-health-500/20 bg-health-950/10'
    },
    {
      icon: FileCheck,
      title: 'Automated Health Reports',
      desc: 'Generate, track, and download comprehensive PDF medical summaries containing full clinical advice.',
      color: 'text-purple-400 border-purple-500/20 bg-purple-950/10'
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4 text-center sm:px-6 lg:px-8 lg:py-28">
        <div className="absolute inset-0 -z-10 flex items-center justify-center">
          <div className="h-[400px] w-[400px] rounded-full bg-health-500/10 blur-[80px] animate-pulse"></div>
          <div className="h-[300px] w-[300px] rounded-full bg-cyan-500/5 blur-[100px]"></div>
        </div>

        <div className="mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-health-500/30 bg-health-950/20 px-4 py-1.5 text-xs font-semibold text-health-300 backdrop-blur-md">
            <Cpu className="h-3.5 w-3.5" />
            <span>Next-Gen Medical Referral Assistant</span>
          </div>

          <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Smarter Health Diagnostics,{' '}
            <span className="block bg-gradient-to-r from-health-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Powered by AI.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            MediScan AI analyzes your active symptoms, delivers probability assessments, connects you with recommended medical specialists, and helps schedule direct consultations.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to={token ? '/checker' : '/register'}
              className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 px-6 py-3.5 text-base font-semibold text-white hover:from-health-500 hover:to-cyan-500 shadow-glow-blue transition-all"
            >
              <span>Get Started Now</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-white/10 bg-slate-900/60 px-6 py-3.5 text-base font-semibold text-slate-300 hover:bg-slate-800 transition-all"
            >
              Doctor Login
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Statistics */}
      <section className="border-y border-white/5 bg-slate-900/10 py-10 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <span className="block text-3xl font-extrabold text-white">98.4%</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Diagnostic Match</span>
            </div>
            <div className="text-center">
              <span className="block text-3xl font-extrabold text-white">2.4k+</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500 uppercase tracking-wider">Reports Logged</span>
            </div>
            <div className="text-center">
              <span className="block text-3xl font-extrabold text-white">150+</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500 uppercase tracking-wider">Consultations Complete</span>
            </div>
            <div className="text-center">
              <span className="block text-3xl font-extrabold text-white">&lt; 30s</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500 uppercase tracking-wider">Analysis Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Intelligent Care Features
          </h2>
          <p className="mt-4 text-slate-400">
            A comprehensive set of digital healthcare utilities for patients and clinics, integrated into a unified diagnostic portal.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className={`glass-panel glass-panel-hover flex flex-col rounded-2xl border p-6 text-left`}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${feat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-lg font-bold text-white">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Flow/Demo Infographics */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-slate-950/40">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                How It Works
              </h2>
              <p className="mt-4 text-slate-400 leading-relaxed">
                Our platform combines immediate local symptoms matching rules with an expert physician portal to close the loop between checking symptoms and receiving treatment.
              </p>

              <div className="mt-8 flex flex-col gap-6">
                {[
                  { step: '01', title: 'Check Symptoms', text: 'Describe your discomfort, body focus, age, and duration.' },
                  { step: '02', title: 'Get AI Diagnosis', text: 'Instantly view probable matches, emergency score, and safety advice.' },
                  { step: '03', title: 'Consult Doctors', text: 'Schedule consultation slots with recommended clinical experts.' },
                  { step: '04', title: 'Download Reports', text: 'Carry full medical reports containing active timeline details.' }
                ].map((s, idx) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-health-950 border border-health-500/30 text-sm font-bold text-health-400 font-sans">
                      {s.step}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{s.title}</h4>
                      <p className="mt-1 text-xs text-slate-400">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl border border-white/10 p-8 shadow-glass relative">
              <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-health-500/5 blur-3xl"></div>
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <Activity className="h-5 w-5 text-health-400 animate-pulse" />
                <span className="text-sm font-bold text-white">AI Diagnostic Engine Mock-UI</span>
              </div>
              <div className="mt-6 flex flex-col gap-4">
                <div className="rounded-xl bg-slate-900/60 p-4 border border-white/5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                    <span>POSSIBLE MATCH</span>
                    <span className="text-cyan-400">92.0% MATCH</span>
                  </div>
                  <h4 className="mt-2 text-md font-bold text-white">Influenza (Flu)</h4>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-health-500 to-cyan-500" style={{ width: '92%' }}></div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-900/60 p-4 border border-white/5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                    <span>EMERGENCY ALERT</span>
                    <span className="text-green-400">LOW SEVERITY</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">
                    No cardiovascular or surgery triggers detected. Follow standard home hydration rules.
                  </p>
                </div>

                <div className="rounded-xl bg-health-950/20 p-4 border border-health-500/20">
                  <h5 className="text-xs font-bold text-health-400">RECOMMENDED CLINICIAN</h5>
                  <p className="mt-1 text-xs font-semibold text-white">Dr. Sarah Connor (Pulmonologist)</p>
                  <p className="text-[10px] text-slate-400">Fees: $150 | Availability: Mon/Wed/Fri</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Home;
