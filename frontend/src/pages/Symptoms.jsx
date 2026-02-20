import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Trash2, Calendar, Thermometer, AlertTriangle, Info, Smile, Frown, Meh } from 'lucide-react';

const Symptoms = () => {
    const [symptoms, setSymptoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        symptomName: '', severity: 5, notes: '', triggers: [],
        date: new Date().toISOString().split('T')[0]
    });

    const commonTriggers = ['Lack of Sleep', 'Stress', 'Dehydration', 'Caffeine', 'Alcohol', 'Poor Diet', 'Weather Change', 'Allergens'];

    const fetchSymptoms = async () => {
        try { const res = await api.get('/symptoms'); setSymptoms(res.data); }
        catch (err) { console.error('Failed to fetch symptoms'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchSymptoms(); }, []);

    const toggleTrigger = (trigger) => {
        const updated = formData.triggers.includes(trigger)
            ? formData.triggers.filter(t => t !== trigger)
            : [...formData.triggers, trigger];
        setFormData({ ...formData, triggers: updated });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/symptoms', formData);
            fetchSymptoms();
            setShowModal(false);
            setFormData({ symptomName: '', severity: 5, notes: '', triggers: [], date: new Date().toISOString().split('T')[0] });
        } catch (err) { console.error('Failed to add symptom'); }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this log?')) {
            try { await api.delete(`/symptoms/${id}`); fetchSymptoms(); }
            catch (err) { console.error('Delete failed'); }
        }
    };

    const getSeverityColor = (s) => s <= 3 ? 'text-green-400' : s <= 7 ? 'text-yellow-400' : 'text-red-400';
    const getSeverityIcon = (s) => s <= 3 ? <Smile size={24} className="text-green-400" /> : s <= 7 ? <Meh size={24} className="text-yellow-400" /> : <Frown size={24} className="text-red-400" />;

    const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors";

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Symptom Tracker</h1>
                    <p className="text-slate-400 mt-1">Log your daily wellbeing and identify triggers</p>
                </div>
                <button onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30">
                    <Plus size={20} /> Log Symptom
                </button>
            </header>

            {/* Content */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-44 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : symptoms.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <Thermometer size={48} className="mx-auto mb-4 text-slate-500" />
                    <p>No symptoms logged yet. Keep track of how you feel!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {symptoms.map((log, i) => (
                        <div key={log._id}
                            className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 hover:-translate-y-1 hover:border-indigo-500/30 transition-all glow-card"
                            style={{ animationDelay: `${i * 0.06}s`, animation: 'revealUp 0.6s ease both' }}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-white/5 rounded-xl">{getSeverityIcon(log.severity)}</div>
                                <button onClick={() => handleDelete(log._id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xl font-bold">{log.symptomName}</h3>
                                <span className={`font-bold ${getSeverityColor(log.severity)}`}>Level {log.severity}/10</span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-400 mb-2">
                                <div className="flex items-center gap-1"><Calendar size={14} /> {new Date(log.date).toLocaleDateString()}</div>
                            </div>
                            {log.triggers && log.triggers.length > 0 && (
                                <div className="flex items-start gap-2 mt-3">
                                    <AlertTriangle size={14} className="text-orange-400 mt-0.5 shrink-0" />
                                    <div className="flex flex-wrap gap-1">
                                        {log.triggers.map((t, idx) => (
                                            <span key={idx} className="bg-orange-500/15 text-orange-400 px-2 py-0.5 rounded-full text-xs border border-orange-500/20">{t}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {log.notes && (
                                <p className="text-xs text-slate-400 mt-3 flex items-start gap-1">
                                    <Info size={12} className="mt-0.5 shrink-0" /> {log.notes}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Log New Symptom</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">What are you feeling?</label>
                                <input type="text" value={formData.symptomName} onChange={(e) => setFormData({ ...formData, symptomName: e.target.value })} required placeholder="e.g. Headache, Fatigue, Nausea" className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Severity: {formData.severity}/10</label>
                                <input type="range" min="1" max="10" value={formData.severity} onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                                <div className="flex justify-between text-xs text-slate-500 mt-1">
                                    <span>Mild</span><span>Moderate</span><span>Severe</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Triggers (Optional)</label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {commonTriggers.map(trigger => (
                                        <button key={trigger} type="button" onClick={() => toggleTrigger(trigger)}
                                            className={`px-3 py-1 rounded-full text-sm transition-all border ${formData.triggers.includes(trigger) ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}>
                                            {trigger}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Date</label>
                                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Notes</label>
                                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Any additional details..." rows={3} className={inputCls + ' resize-none'} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-colors">Save Log</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Symptoms;
