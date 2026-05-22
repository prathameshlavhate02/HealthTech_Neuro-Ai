import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import api from '../../services/api';
import { 
  CalendarDays, 
  Search, 
  Star, 
  MapPin, 
  DollarSign, 
  Calendar,
  Clock, 
  Video, 
  UserCircle,
  Activity,
  CheckCircle,
  Loader
} from 'lucide-react';

export const Appointments = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Doctor listing states
  const [doctors, setDoctors] = useState([]);
  const [specializationFilter, setSpecializationFilter] = useState(
    location.state?.filterSpecialist || ''
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking states
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSlot, setBookingSlot] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingType, setBookingType] = useState('video');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, [specializationFilter]);

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getDoctors(specializationFilter);
      if (res.success) {
        setDoctors(res.doctors);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch doctor directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBookingModal = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingSlot(doctor.availability[0] || '');
    setBookingDate(new Date().toISOString().split('T')[0]);
    setBookingSuccess('');
    setError('');
  };

  const handleBookAppointmentSubmit = async (e) => {
    e.preventDefault();
    if (!bookingDate || !bookingSlot) {
      setError('Please choose a date and slot.');
      return;
    }

    setBookingLoading(true);
    setError('');
    try {
      const payload = {
        doctorId: selectedDoctor._id,
        date: bookingDate,
        slot: bookingSlot,
        notes: bookingNotes,
        type: bookingType
      };
      
      const res = await api.bookAppointment(payload);
      if (res.success) {
        setBookingSuccess('Appointment request submitted successfully!');
        setTimeout(() => {
          setSelectedDoctor(null);
          navigate('/dashboard');
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Booking request failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <Sidebar />
      
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <CalendarDays className="h-8 w-8 text-health-400" />
                Book Consultation
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Consult with verified medical experts.
              </p>
            </div>
            
            {/* Filter Search */}
            <div className="relative max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <select
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs appearance-none"
              >
                <option value="">All Specializations</option>
                <option value="Pulmonologist">Pulmonologist</option>
                <option value="General Physician">General Physician</option>
                <option value="Neurologist">Neurologist</option>
                <option value="Cardiologist">Cardiologist</option>
                <option value="Gastroenterologist">Gastroenterologist</option>
              </select>
            </div>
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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doc) => (
                <div key={doc._id} className="glass-panel glass-panel-hover rounded-2xl border border-white/10 p-5 flex flex-col justify-between text-left">
                  <div>
                    {/* Header */}
                    <div className="flex gap-3 items-start pb-4 border-b border-white/5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-health-950 border border-health-500/30 text-health-400 font-bold">
                        {doc.name ? doc.name[4] : <UserCircle />}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{doc.name || 'Clinical Doctor'}</h3>
                        <p className="text-[10px] text-health-400 font-bold uppercase mt-0.5">{doc.specialization}</p>
                      </div>
                    </div>

                    {/* Details list */}
                    <div className="py-4 space-y-2.5 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                        <span>Rating: {doc.ratings} • {doc.experience} Years Exp</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        <span className="truncate">{doc.hospital}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3.5 w-3.5 text-green-500" />
                        <span className="font-bold">${doc.fees} Consultation Fees</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenBookingModal(doc)}
                    className="mt-4 flex items-center justify-center gap-1.5 w-full rounded-xl bg-slate-900 border border-white/10 hover:border-health-500/50 hover:bg-health-950/20 py-2.5 text-xs font-bold text-white transition-all"
                  >
                    <Calendar className="h-3.5 w-3.5 text-health-400" />
                    <span>Book Slot</span>
                  </button>
                </div>
              ))}
              
              {doctors.length === 0 && (
                <div className="col-span-full py-16 text-center text-xs text-slate-500">
                  No specialists found. Try changing your filters.
                </div>
              )}
            </div>
          )}

          {/* Book Slot Modal */}
          {selectedDoctor && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="glass-panel w-full max-w-md rounded-2xl border border-health-500/30 p-6 shadow-glass text-left">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                  <div>
                    <h3 className="text-md font-bold text-white">Consultation Booking</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">With {selectedDoctor.name}</p>
                  </div>
                  <button
                    onClick={() => setSelectedDoctor(null)}
                    className="text-xs text-slate-500 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleBookAppointmentSubmit} className="space-y-4">
                  {bookingSuccess && (
                    <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-950/20 p-3 text-xs text-green-400">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>{bookingSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300">Appointment Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="glass-input mt-1.5 w-full rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300">Available Slots</label>
                      <select
                        value={bookingSlot}
                        onChange={(e) => setBookingSlot(e.target.value)}
                        className="glass-input mt-1.5 w-full rounded-xl py-2 px-3 text-xs"
                      >
                        {selectedDoctor.availability.map((slot, i) => (
                          <option key={i} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Consultation Format</label>
                    <div className="mt-2 flex gap-4">
                      <button
                        type="button"
                        onClick={() => setBookingType('video')}
                        className={`flex-1 flex justify-center items-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                          bookingType === 'video'
                            ? 'bg-health-950/40 border-health-500 text-white shadow-glow-blue'
                            : 'bg-slate-950/20 border-white/5 text-slate-400'
                        }`}
                      >
                        <Video className="h-4 w-4" />
                        <span>Video Consultation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingType('in-person')}
                        className={`flex-1 flex justify-center items-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                          bookingType === 'in-person'
                            ? 'bg-health-950/40 border-health-500 text-white shadow-glow-blue'
                            : 'bg-slate-950/20 border-white/5 text-slate-400'
                        }`}
                      >
                        <MapPin className="h-4 w-4" />
                        <span>In-Clinic visit</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Symptoms notes / Message</label>
                    <textarea
                      value={bookingNotes}
                      onChange={(e) => setBookingNotes(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl p-3 text-xs min-h-[4.5rem]"
                      placeholder="Briefly state symptoms history or questions for the doctor..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 py-3 text-xs font-bold text-white hover:from-health-500 hover:to-cyan-500 transition-all shadow-glow-blue"
                  >
                    {bookingLoading ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4" />
                    )}
                    <span>Request Booking Slot</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default Appointments;
