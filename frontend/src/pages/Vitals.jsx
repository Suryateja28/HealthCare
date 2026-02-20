import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Trash2, Activity, TrendingUp, Calendar, Heart, Droplet, Weight } from 'lucide-react';

const Vitals = () => {
    const [vitals, setVitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        type: 'Blood Pressure', value: '', unit: 'mmHg', notes: '',
        date: new Date().toISOString().split('T')[0]
    });

    const fetchVitals = async () => {
        try { const res = await api.get('/vitals'); setVitals(res.data); }
        catch (err) { console.error('Failed to fetch vitals'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchVitals(); }, []);

    const typeUnits = { 'Blood Pressure': 'mmHg', 'Blood Sugar': 'mg/dL', 'Weight': 'kg', 'Heart Rate': 'bpm' };

    const handleTypeChange = (type) => setFormData({ ...formData, type, unit: typeUnits[type] });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/vitals', formData);
            fetchVitals();
            setShowModal(false);
            setFormData({ type: 'Blood Pressure', value: '', unit: 'mmHg', notes: '', date: new Date().toISOString().split('T')[0] });
        } catch (err) { console.error('Failed to add vitals'); }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this reading?')) {
            try { await api.delete(`/vitals/${id}`); fetchVitals(); }
            catch (err) { console.error('Delete failed'); }
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'Blood Pressure': return <Activity className="text-red-500" size={20} />;
            case 'Blood Sugar': return <Droplet className="text-blue-500" size={20} />;
            case 'Weight': return <Weight className="text-green-500" size={20} />;
            case 'Heart Rate': return <Heart className="text-red-600" size={20} />;
            default: return <Activity size={20} />;
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Health Vitals</h1>
                    <p className="text-slate-400 mt-1">Track your vitals and monitor trends</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30"
                >
                    <Plus size={20} /> Add Reading
                </button>
            </header>

            {/* Content */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-48 rounded-3xl bg-white/5 animate-skeleton-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vitals.length === 0 ? (
                        <div className="col-span-3 text-center py-20 text-slate-400">
                            <TrendingUp size={48} className="mx-auto mb-4 text-slate-500" />
                            <p>No vitals recorded yet. Start by adding your first reading!</p>
                        </div>
                    ) : vitals.map((item, index) => (
                        <div
                            key={item._id}
                            className="bg-slate-800/60 border border-white/10 rounded-3xl p-5 hover:-translate-y-2 hover:border-indigo-500/40 hover:shadow-xl transition-all glow-card"
                            style={{ animationDelay: `${index * 0.1}s`, animation: 'revealUp 0.6s ease both' }}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2.5 bg-white/5 rounded-xl">{getIcon(item.type)}</div>
                                <button
                                    onClick={() => handleDelete(item._id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <h3 className="font-bold text-white text-lg mb-3">{item.type}</h3>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-slate-300">
                                    <TrendingUp size={14} className="text-slate-400" />
                                    <span className="text-xl font-bold">{item.value} <span className="text-sm text-slate-400 font-normal">{item.unit}</span></span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <Calendar size={14} />
                                    <span>{new Date(item.date).toLocaleDateString()}</span>
                                </div>
                            </div>
                            {item.notes && (
                                <p className="mt-3 text-sm text-slate-400 bg-white/5 p-3 rounded-xl">{item.notes}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Add Health Reading</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Vitals Type</label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => handleTypeChange(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                >
                                    <option>Blood Pressure</option>
                                    <option>Blood Sugar</option>
                                    <option>Weight</option>
                                    <option>Heart Rate</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Value</label>
                                    <input
                                        type="text" value={formData.value}
                                        onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        required placeholder={formData.type === 'Blood Pressure' ? '120/80' : 'Value'}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Unit</label>
                                    <input
                                        type="text" value={formData.unit} readOnly
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-white/10 rounded-xl text-slate-400 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Date</label>
                                <input
                                    type="date" value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="Any notes about the reading..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-colors">
                                    Save Reading
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Vitals;
