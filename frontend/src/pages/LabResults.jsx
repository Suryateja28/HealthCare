import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { FlaskConical, Plus, Trash2, Calendar, ChartLine, Activity, Clipboard, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const LabResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        testName: '', value: '', unit: 'mg/dL', referenceRange: '', category: 'General',
        date: new Date().toISOString().split('T')[0], notes: ''
    });
    const [selectedTest, setSelectedTest] = useState('');

    useEffect(() => { fetchResults(); }, []);

    const fetchResults = async () => {
        try {
            const res = await api.get('lab-results');
            setResults(res.data);
            if (res.data.length > 0 && !selectedTest) setSelectedTest(res.data[0].testName);
        } catch (err) { console.error('Failed to fetch lab results'); }
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('lab-results', formData);
            fetchResults();
            setShowModal(false);
            setFormData({ testName: '', value: '', unit: 'mg/dL', referenceRange: '', category: 'General', date: new Date().toISOString().split('T')[0], notes: '' });
        } catch (err) { console.error('Save failed'); }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this result?')) {
            try { await api.delete(`lab-results/${id}`); fetchResults(); }
            catch (err) { console.error('Delete failed'); }
        }
    };

    const uniqueTests = [...new Set(results.map(r => r.testName))];
    const chartData = results.filter(r => r.testName === selectedTest)
        .map(r => ({ date: new Date(r.date).toLocaleDateString([], { month: 'short', day: 'numeric' }), value: r.value })).reverse();

    const getTrendIcon = (testName) => {
        const sorted = results.filter(r => r.testName === testName).sort((a, b) => new Date(b.date) - new Date(a.date));
        if (sorted.length < 2) return <Minus size={16} className="text-slate-500" />;
        return sorted[0].value > sorted[1].value
            ? <ArrowUpRight size={16} className="text-red-400" />
            : <ArrowDownRight size={16} className="text-green-400" />;
    };

    const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors";

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <FlaskConical className="text-indigo-400" /> Smart Health Lab
                    </h1>
                    <p className="text-slate-400 mt-1">Track and analyze your clinical markers over time</p>
                </div>
                <button onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30">
                    <Plus size={20} /> Log New Lab
                </button>
            </header>

            {loading ? (
                <div className="grid grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : results.length === 0 ? (
                <div className="text-center py-20 bg-slate-800/60 border border-white/10 rounded-3xl">
                    <div className="p-6 bg-indigo-500/20 rounded-full inline-block mb-4">
                        <Clipboard size={48} className="text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No Lab Results Found</h3>
                    <p className="text-slate-400 mb-6">Start logging your blood work to see trends.</p>
                    <button onClick={() => setShowModal(true)}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all">
                        Log Your First Result
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Sidebar: Active Markers */}
                    <div className="space-y-6">
                        <section className="bg-slate-800/60 rounded-3xl border border-white/10 overflow-hidden glow-card">
                            <div className="p-5 border-b border-white/10 bg-white/5">
                                <h3 className="font-bold flex items-center gap-2">
                                    <Activity size={18} className="text-indigo-400" /> Active Markers
                                </h3>
                            </div>
                            <div className="divide-y divide-white/5">
                                {uniqueTests.map(test => (
                                    <button key={test} onClick={() => setSelectedTest(test)}
                                        className={`w-full p-4 flex items-center justify-between transition-all text-left ${selectedTest === test ? 'bg-indigo-600/20 border-l-4 border-indigo-500' : 'hover:bg-white/5 border-l-4 border-transparent'}`}>
                                        <div>
                                            <p className="font-bold text-sm">{test}</p>
                                            <p className="text-xs text-slate-500">{results.find(r => r.testName === test)?.unit}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono font-bold text-lg">{results.find(r => r.testName === test)?.value}</span>
                                            {getTrendIcon(test)}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Main: Chart + Table */}
                    <div className="lg:col-span-2 space-y-6">
                        {selectedTest && (
                            <section className="bg-slate-800/60 p-8 rounded-3xl border border-white/10 glow-card">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <ChartLine className="text-indigo-400" size={20} /> {selectedTest} Trends
                                </h3>
                                <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                            <XAxis dataKey="date" stroke="#666" />
                                            <YAxis stroke="#666" />
                                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
                                            <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} dot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#1e293b' }} activeDot={{ r: 8 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </section>
                        )}

                        <section className="bg-slate-800/60 rounded-3xl border border-white/10 overflow-hidden">
                            <div className="p-5 border-b border-white/10 bg-white/5 flex justify-between items-center">
                                <h3 className="font-bold">Recent Lab Logs</h3>
                                <span className="text-xs text-slate-500 uppercase tracking-wider">{results.length} Results</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/5 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-4">Test</th>
                                            <th className="p-4">Date</th>
                                            <th className="p-4">Value</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {results.map((r, i) => (
                                            <tr key={r._id} className="hover:bg-white/5 transition-colors"
                                                style={{ animationDelay: `${i * 0.05}s`, animation: 'revealUp 0.5s ease both' }}>
                                                <td className="p-4">
                                                    <p className="text-sm font-bold">{r.testName}</p>
                                                    <p className="text-xs text-slate-500">{r.category}</p>
                                                </td>
                                                <td className="p-4 text-sm text-slate-400">{new Date(r.date).toLocaleDateString()}</td>
                                                <td className="p-4">
                                                    <span className="font-mono font-bold">{r.value}</span>
                                                    <span className="text-xs text-slate-500 ml-1">{r.unit}</span>
                                                </td>
                                                <td className="p-4">
                                                    <span className="px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded-full text-xs text-green-400">Normal</span>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button onClick={() => handleDelete(r._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Log Lab Result</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Test Name</label>
                                <input list="tests" required value={formData.testName} onChange={(e) => setFormData({ ...formData, testName: e.target.value })} placeholder="e.g. Blood Glucose" className={inputCls} />
                                <datalist id="tests">
                                    <option value="Blood Glucose" /><option value="LDL Cholesterol" /><option value="Hemoglobin A1c" /><option value="Vitamin D" /><option value="TSH" />
                                </datalist>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Value</label>
                                    <input type="number" step="0.1" required value={formData.value} onChange={(e) => setFormData({ ...formData, value: e.target.value })} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Unit</label>
                                    <input required value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className={inputCls} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Date</label>
                                    <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5">Category</label>
                                    <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                        <option>General</option><option>Diabetes</option><option>Lipids</option><option>Hematology</option><option>Thyroid</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Reference Range (Optional)</label>
                                <input value={formData.referenceRange} onChange={(e) => setFormData({ ...formData, referenceRange: e.target.value })} placeholder="e.g. 70-99" className={inputCls} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-colors">Save Result</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LabResults;
