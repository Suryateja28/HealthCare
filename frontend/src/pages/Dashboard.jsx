import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Clock, Pill as PillIcon, Calendar, Flame, Trophy, Sparkles, Lightbulb, ArrowRight, Bell, BellOff, Sun, Moon, Coffee } from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();
    const [medications, setMedications] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({ streak: 0, healthScore: 0 });
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '', dosage: '', frequency: 'Daily', time: '', notes: '', notificationsEnabled: true
    });
    const [editingId, setEditingId] = useState(null);

    const fetchDashboardData = async () => {
        try {
            const [medRes, appRes, statsRes, insightRes] = await Promise.all([
                api.get('medications'),
                api.get('appointments'),
                api.get('medications/stats/streak'),
                api.get('insights')
            ]);
            setMedications(medRes.data);
            setAppointments(appRes.data);
            setStats(statsRes.data);
            setInsights(insightRes.data);
        } catch (err) {
            console.error('Failed to fetch dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchDashboardData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) await api.put(`medications/${editingId}`, formData);
            else await api.post('medications', formData);
            fetchDashboardData();
            handleCloseModal();
        } catch (err) { console.error('Operation failed'); }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this medication?')) {
            try { await api.delete(`medications/${id}`); fetchDashboardData(); }
            catch (err) { console.error('Delete failed'); }
        }
    };

    const handleTakeMedication = async (id) => {
        try { await api.post(`medications/${id}/take`); fetchDashboardData(); }
        catch (err) { alert(err.response?.data?.message || 'Action failed'); }
    };

    const handleEdit = (med) => {
        setFormData({ name: med.name, dosage: med.dosage, frequency: med.frequency, time: med.time || '', notes: med.notes || '', notificationsEnabled: med.notificationsEnabled ?? true });
        setEditingId(med._id);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setFormData({ name: '', dosage: '', frequency: 'Daily', time: '', notes: '', notificationsEnabled: true });
        setEditingId(null);
    };

    const handleMouseMove = (e) => {
        const { clientX, clientY, currentTarget } = e;
        const { left, top } = currentTarget.getBoundingClientRect();
        setMousePos({ x: clientX - left, y: clientY - top });
    };

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 12) return { text: 'Good Morning', icon: <Coffee className="text-orange-400" size={22} /> };
        if (hour < 18) return { text: 'Good Afternoon', icon: <Sun className="text-yellow-400" size={22} /> };
        return { text: 'Good Evening', icon: <Moon className="text-indigo-400" size={22} /> };
    }, []);

    const SkeletonView = () => (
        <div className="grid grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
                <div key={i} className={`${i === 0 ? 'col-span-3' : 'col-span-1'} h-48 rounded-3xl bg-white/5 animate-skeleton-pulse`} />
            ))}
            <div className="col-span-3 h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />
            <div className="col-span-1 h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />
        </div>
    );

    return (
        <div
            className="max-w-7xl mx-auto px-6 py-12"
            onMouseMove={handleMouseMove}
            style={{ '--mouse-x': `${mousePos.x}px`, '--mouse-y': `${mousePos.y}px` }}
        >
            {/* Header */}
            <header className="flex justify-between items-center mb-12 animate-reveal-up">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                        {greeting.icon}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {greeting.text}, <span className="text-indigo-400">{user?.name?.split(' ')[0] || 'User'}</span>
                        </h1>
                        <p className="text-slate-400 mt-1">Stay on track with your health schedule</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30"
                >
                    <Plus size={20} />
                    Add Medication
                </button>
            </header>

            {/* Bento Grid */}
            {loading ? <SkeletonView /> : (
                <div className="grid grid-cols-4 gap-6">

                    {/* Insights tile */}
                    {insights.length > 0 && (
                        <div className="col-span-3 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-6 hover:bg-indigo-600/20 transition-all group glow-card animate-reveal-up">
                            <Link to="/insights" className="no-underline text-inherit block">
                                <h3 className="flex items-center gap-2 text-indigo-400 font-semibold mb-3">
                                    <Sparkles size={18} /> Health Pulse
                                </h3>
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-indigo-500/20 rounded-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                                        <Lightbulb size={24} className="text-indigo-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xl font-bold text-white">{insights[0].title}</p>
                                        <p className="text-slate-400 mt-1 line-clamp-2 text-sm">{insights[0].message}</p>
                                    </div>
                                    <ArrowRight size={20} className="text-slate-400 mt-1 group-hover:translate-x-2 transition-transform flex-shrink-0" />
                                </div>
                            </Link>
                        </div>
                    )}

                    {/* Stats tile */}
                    <div className="col-span-1 bg-slate-800/60 border border-white/10 rounded-3xl p-6 glow-card animate-reveal-up">
                        <div className="flex flex-col gap-6 h-full justify-center">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-500/20 rounded-2xl">
                                    <Flame size={24} className="text-orange-400" />
                                </div>
                                <div>
                                    <p className="text-3xl font-bold">{stats.streak}</p>
                                    <p className="text-sm text-slate-400">Day Streak</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-yellow-500/20 rounded-2xl">
                                    <Trophy size={24} className="text-yellow-400" />
                                </div>
                                <div>
                                    <p className="text-3xl font-bold">{stats.healthScore}%</p>
                                    <p className="text-sm text-slate-400">Health Score</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Medications tile */}
                    <div className="col-span-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {medications.length === 0 ? (
                                <div className="col-span-3 text-center py-16 bg-white/[0.03] rounded-3xl border border-white/5">
                                    <PillIcon size={48} className="text-slate-500 mx-auto mb-4" />
                                    <p className="text-slate-400">No medications added yet.</p>
                                </div>
                            ) : medications.map((med, index) => (
                                <div
                                    key={med._id}
                                    className="bg-slate-800/60 border border-white/10 rounded-3xl p-5 hover:-translate-y-2 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10 transition-all glow-card"
                                    style={{ animationDelay: `${index * 0.1}s`, animation: 'revealUp 0.6s ease both' }}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
                                            <PillIcon size={22} />
                                        </div>
                                        <div className="flex gap-1">
                                            <button onClick={() => handleEdit(med)} className="p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-white/5 transition-all">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(med._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-white mb-3">{med.name}</h3>
                                    <div className="space-y-1.5 mb-4">
                                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                                            <Clock size={14} /><span>{med.dosage}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                                            <Calendar size={14} /><span>{med.frequency}</span>
                                        </div>
                                        {med.time && (
                                            <div className="flex items-center gap-2 text-slate-400 text-sm">
                                                <Clock size={14} /><span>{med.time}</span>
                                            </div>
                                        )}
                                    </div>
                                    {med.notes && (
                                        <p className="text-sm text-slate-400 bg-white/5 p-3 rounded-xl mb-4">{med.notes}</p>
                                    )}
                                    <div className="flex items-center gap-2 mt-auto">
                                        <button
                                            onClick={() => handleTakeMedication(med._id)}
                                            className="flex-1 py-2 bg-white/5 hover:bg-indigo-500/20 border border-white/10 hover:border-indigo-500/30 rounded-xl text-sm font-semibold transition-all"
                                        >
                                            Mark Taken
                                        </button>
                                        <div className={`p-2 rounded-xl border ${med.notificationsEnabled ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                                            {med.notificationsEnabled ? <Bell size={16} /> : <BellOff size={16} />}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Upcoming appointments tile */}
                    <div className="col-span-1 bg-slate-800/60 border border-white/10 rounded-3xl p-6 glow-card animate-reveal-up">
                        <h3 className="flex items-center gap-2 font-bold text-lg mb-4">
                            <Calendar size={20} className="text-indigo-400" /> Upcoming
                        </h3>
                        <div className="space-y-2">
                            {appointments.length === 0 ? (
                                <p className="text-slate-400 text-sm py-4">No upcoming appointments.</p>
                            ) : appointments.slice(0, 3).map(app => (
                                <div key={app._id} className="flex justify-between items-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                                    <div>
                                        <p className="font-semibold text-sm text-white">
                                            {localStorage.getItem('user_role') === 'doctor' ? app.patient?.name : `Dr. ${app.doctor?.name}`}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {new Date(app.date).toLocaleDateString()} · {new Date(app.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <div className={`w-2 h-2 rounded-full ${app.status === 'approved' ? 'bg-green-400' : app.status === 'pending' ? 'bg-yellow-400' : 'bg-red-400'}`} />
                                </div>
                            ))}
                            <Link
                                to="/appointments"
                                className="block text-center py-2 mt-2 text-sm text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-xl border border-indigo-500/20 transition-all font-semibold"
                            >
                                Manage All
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">{editingId ? 'Edit Medication' : 'Add Medication'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Medication Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="e.g. Paracetamol"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Dosage</label>
                                    <input
                                        type="text"
                                        value={formData.dosage}
                                        onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                                        required
                                        placeholder="e.g. 500mg"
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Frequency</label>
                                    <select
                                        value={formData.frequency}
                                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                    >
                                        <option>Daily</option>
                                        <option>Twice a day</option>
                                        <option>Three times a day</option>
                                        <option>Weekly</option>
                                        <option>As needed</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Time (Optional)</label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="Additional instructions..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                                />
                            </div>
                            <label className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/8 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.notificationsEnabled}
                                    onChange={(e) => setFormData({ ...formData, notificationsEnabled: e.target.checked })}
                                    className="w-5 h-5 rounded accent-indigo-500"
                                />
                                <div>
                                    <p className="font-semibold text-sm">Smart Reminders</p>
                                    <p className="text-xs text-slate-400">Get notified when it's time for this medication.</p>
                                </div>
                            </label>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={handleCloseModal} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-colors">
                                    {editingId ? 'Update' : 'Save'} Medication
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
