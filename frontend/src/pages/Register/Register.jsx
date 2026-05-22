import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Activity, Mail, Lock, User, ShieldAlert, CheckCircle, Smartphone } from 'lucide-react';

export const Register = () => {
  const [role, setRole] = useState('patient'); // patient or doctor
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // Patient fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');

  // Doctor fields
  const [specialization, setSpecialization] = useState('General Physician');
  const [experience, setExperience] = useState('');
  const [hospital, setHospital] = useState('');
  const [fees, setFees] = useState('');

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, registerDoctor } = useAuth();
  const navigate = useNavigate();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name || !email || !password) {
      setFormError('Please fill out all required fields.');
      return;
    }

    setLoading(true);

    try {
      if (role === 'patient') {
        const payload = {
          name,
          email,
          password,
          phone,
          age: age ? parseInt(age) : undefined,
          gender
        };
        await register(payload);
      } else {
        const payload = {
          name,
          email,
          password,
          phone,
          specialization,
          experience: parseInt(experience),
          hospital,
          fees: parseInt(fees),
          availability: ['Monday 9:00 AM - 1:00 PM', 'Wednesday 2:00 PM - 6:00 PM', 'Friday 9:00 AM - 1:00 PM'] // default Availability
        };
        await registerDoctor(payload);
      }

      setFormSuccess('Registration complete! Directing to Dashboard...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1200);
    } catch (err) {
      setFormError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-health-950 border border-health-500/30 text-health-400">
            <Activity className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white">Create your account</h2>
          <p className="mt-2 text-sm text-slate-400">
            Or{' '}
            <Link to="/login" className="font-semibold text-health-400 hover:text-health-300">
              log in to existing account
            </Link>
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-panel mt-8 rounded-2xl border border-white/10 p-8 shadow-glass">
          {/* Tab Selector */}
          <div className="flex rounded-xl bg-slate-950 p-1 border border-white/5 mb-6">
            <button
              type="button"
              onClick={() => setRole('patient')}
              className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
                role === 'patient'
                  ? 'bg-gradient-to-r from-health-600 to-cyan-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Patient Sign Up
            </button>
            <button
              type="button"
              onClick={() => setRole('doctor')}
              className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
                role === 'doctor'
                  ? 'bg-gradient-to-r from-health-600 to-cyan-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Medical Doctor Sign Up
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleRegisterSubmit}>
            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-950/20 p-3 text-sm text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-950/20 p-3 text-sm text-green-400">
                <CheckCircle className="h-4 w-4 shrink-0 animate-bounce" />
                <span>{formSuccess}</span>
              </div>
            )}

            {/* Core credentials */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Full Name *</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="glass-input w-full rounded-xl py-2.5 pl-9 text-xs"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">Email Address *</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-input w-full rounded-xl py-2.5 pl-9 text-xs"
                    placeholder="john@example.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Password *</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input w-full rounded-xl py-2.5 pl-9 text-xs"
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">Phone Number</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Smartphone className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="glass-input w-full rounded-xl py-2.5 pl-9 text-xs"
                    placeholder="555-0100"
                  />
                </div>
              </div>
            </div>

            {/* Patient Custom Fields */}
            {role === 'patient' && (
              <div className="grid gap-4 sm:grid-cols-2 border-t border-white/5 pt-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                    placeholder="e.g. 28"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {/* Doctor Custom Fields */}
            {role === 'doctor' && (
              <div className="space-y-4 border-t border-white/5 pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Specialization *</label>
                    <select
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                    >
                      <option value="General Physician">General Physician</option>
                      <option value="Pulmonologist">Pulmonologist</option>
                      <option value="Neurologist">Neurologist</option>
                      <option value="Cardiologist">Cardiologist</option>
                      <option value="Gastroenterologist">Gastroenterologist</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Experience (Years) *</label>
                    <input
                      type="number"
                      required
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                      placeholder="e.g. 10"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Primary Hospital *</label>
                    <input
                      type="text"
                      required
                      value={hospital}
                      onChange={(e) => setHospital(e.target.value)}
                      className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                      placeholder="City Clinic"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Consultation Fees ($) *</label>
                    <input
                      type="number"
                      required
                      value={fees}
                      onChange={(e) => setFees(e.target.value)}
                      className="glass-input mt-1 w-full rounded-xl py-2.5 px-3 text-xs"
                      placeholder="e.g. 120"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 py-3.5 text-sm font-semibold text-white hover:from-health-500 hover:to-cyan-500 hover:shadow-glow-blue disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default Register;
