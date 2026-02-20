import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, User, CheckCircle, XCircle, Plus } from 'lucide-react';

const Appointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ doctorId: '', date: '', time: '', symptoms: '', notes: '' });

    const fetchData = async () => {
        try {
            const [appointmentsRes, doctorsRes] = await Promise.all([
                api.get('/appointments'),
                user.role === 'patient' ? api.get('/appointments/doctors') : Promise.resolve({ data: [] })
            ]);
            setAppointments(appointmentsRes.data);
            if (user.role === 'patient') setDoctors(doctorsRes.data);
        } catch (err) { console.error('Failed to fetch data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const appointmentDate = new Date(`${formData.date}T${formData.time}`);
            await api.post('/appointments', { doctorId: formData.doctorId, date: appointmentDate, symptoms: formData.symptoms, notes: formData.notes });
            fetchData();
            setShowModal(false);
            setFormData({ doctorId: '', date: '', time: '', symptoms: '', notes: '' });
        } catch (err) { console.error('Failed to book appointment'); }
    };

    const handleStatusUpdate = async (id, status) => {
        try { await api.put(`/appointments/${id}`, { status }); fetchData(); }
        catch (err) { console.error('Failed to update status'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this appointment?')) return;
        try { await api.delete(`/appointments/${id}`); fetchData(); }
        catch (err) { console.error('Failed to delete appointment'); }
    };

    const statusStyles = {
        approved: 'bg-green-500/15 text-green-400 border-green-500/20',
        rejected: 'bg-red-500/15 text-red-400 border-red-500/20',
        completed: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
        pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20'
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
                    <p className="text-slate-400 mt-1">{user.role === 'doctor' ? 'Manage your patient visits' : 'Schedule and view your appointments'}</p>
                </div>
                {user.role === 'patient' && (
                    <button onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30">
                        <Plus size={20} /> Book Appointment
                    </button>
                )}
            </header>

            {/* Content */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => <div key={i} className="h-40 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : appointments.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <Calendar size={48} className="mx-auto mb-4 text-slate-500" />
                    <p>No appointments found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {appointments.map((app, index) => (
                        <div key={app._id}
                            className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 hover:-translate-y-1 hover:border-indigo-500/30 transition-all glow-card"
                            style={{ animationDelay: `${index * 0.08}s`, animation: 'revealUp 0.6s ease both' }}>
                            {/* Card header */}
                            <div className="flex justify-between items-center mb-4">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusStyles[app.status] || statusStyles.pending}`}>
                                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                </span>
                                <div className="flex items-center gap-3 text-slate-400 text-sm">
                                    <div className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        <span>{new Date(app.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock size={14} />
                                        <span>{new Date(app.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <button onClick={() => handleDelete(app._id)} className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-white/5 transition-all" title="Delete">
                                        <XCircle size={16} />
                                    </button>
                                </div>
                            </div>
                            {/* User info */}
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-indigo-500/10 rounded-xl">
                                    <User size={18} className="text-indigo-400" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">{user.role === 'doctor' ? app.patient?.name : `Dr. ${app.doctor?.name}`}</h4>
                                    <p className="text-xs text-slate-400">{user.role === 'doctor' ? app.patient?.email : app.doctor?.email}</p>
                                </div>
                            </div>
                            {app.symptoms && (
                                <div className="bg-white/5 p-3 rounded-xl mt-2">
                                    <p className="text-xs text-slate-400 font-semibold mb-1">Symptoms</p>
                                    <p className="text-sm text-slate-300">{app.symptoms}</p>
                                </div>
                            )}
                            {/* Doctor actions */}
                            {user.role === 'doctor' && app.status === 'pending' && (
                                <div className="flex gap-2 mt-4">
                                    <button onClick={() => handleStatusUpdate(app._id, 'approved')}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl hover:bg-green-500/20 transition-all text-sm font-semibold">
                                        <CheckCircle size={16} /> Approve
                                    </button>
                                    <button onClick={() => handleStatusUpdate(app._id, 'rejected')}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl hover:bg-red-500/20 transition-all text-sm font-semibold">
                                        <XCircle size={16} /> Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Book New Appointment</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Select Doctor</label>
                                <select value={formData.doctorId} onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })} required
                                    className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                    <option value="">Choose a doctor...</option>
                                    {doctors.map(doc => <option key={doc._id} value={doc._id}>Dr. {doc.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Date</label>
                                    <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Time</label>
                                    <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} required
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Symptoms</label>
                                <textarea value={formData.symptoms} onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                                    placeholder="Briefly describe what you're experiencing..." rows={3}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-colors">Confirm Booking</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
