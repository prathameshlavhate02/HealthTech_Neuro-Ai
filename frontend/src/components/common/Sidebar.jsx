import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  HeartPulse, 
  FileText, 
  CalendarDays, 
  History, 
  Sparkles,
  ClipboardList,
  Activity,
  Users
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role;

  const patientLinks = [
    { to: '/dashboard', label: 'Overview', icon: ClipboardList },
    { to: '/checker', label: 'AI Symptom Checker', icon: HeartPulse },
    { to: '/reports', label: 'My Reports', icon: FileText },
    { to: '/appointments', label: 'Book Consultation', icon: CalendarDays },
  ];

  const doctorLinks = [
    { to: '/dashboard', label: 'Consultations', icon: CalendarDays },
    { to: '/reports', label: 'Patient Reports', icon: FileText },
  ];

  const links = role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <aside className="w-full shrink-0 border-b border-white/10 bg-slate-900/30 p-4 md:w-64 md:border-b-0 md:border-r md:p-6">
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {role === 'doctor' ? 'Clinical Management' : 'Health Center'}
          </h3>
          <div className="mt-4 flex flex-row flex-wrap gap-2 md:flex-col md:gap-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-health-600/30 to-cyan-600/30 text-white border border-health-500/40 shadow-glow-blue'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {role === 'patient' && (
          <div className="rounded-xl border border-health-500/20 bg-health-950/20 p-4 shadow-glass hidden md:block">
            <div className="flex items-center gap-2 text-health-400">
              <Sparkles className="h-4 w-4" />
              <h4 className="text-xs font-bold uppercase tracking-wider">AI Tips</h4>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Check your symptoms weekly and log active diagnoses to keep your personal clinical timeline updated.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
